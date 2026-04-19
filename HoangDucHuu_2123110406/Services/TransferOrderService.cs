using HoangDucHuu_2123110406.Common;
using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Services;

public class TransferOrderService : ITransferOrderService
{
    private readonly AppDbContext _context;
    private readonly IAuditLogService _auditLogService;

    public TransferOrderService(AppDbContext context, IAuditLogService auditLogService)
    {
        _context = context;
        _auditLogService = auditLogService;
    }

    public async Task<PagedResult<TransferOrderResponse>> GetPagedAsync(PagedQuery query, TransferOrderStatus? status, CancellationToken cancellationToken = default)
    {
        var source = _context.TransferOrders.Include(x => x.Lines).AsNoTracking().AsQueryable();

        if (status.HasValue)
            source = source.Where(x => x.Status == status.Value);

        var totalCount = await source.CountAsync(cancellationToken);
        var items = await source
            .OrderByDescending(x => x.CreatedAt)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<TransferOrderResponse>(
            query.Page,
            query.PageSize,
            totalCount,
            items.Select(x => new TransferOrderResponse(
                x.Id,
                x.OrderNumber,
                x.FromWarehouseId,
                x.ToWarehouseId,
                x.Status,
                x.CreatedAt,
                x.Lines.Select(l => new TransferOrderLineResponse(l.Id, l.ProductId, l.Quantity)).ToList())).ToList());
    }

    public async Task<TransferOrder?> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        return await _context.TransferOrders
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
    }

    public async Task<ServiceResult> ValidateCreateAsync(TransferOrderCreateRequest input, CancellationToken cancellationToken = default)
    {
        var orderNumber = input.OrderNumber?.Trim();
        if (string.IsNullOrWhiteSpace(orderNumber))
            return ServiceResult.Failure("Invalid order number", "OrderNumber is required.");

        var duplicatedOrderNumber = await _context.TransferOrders
            .AsNoTracking()
            .AnyAsync(x => x.OrderNumber == orderNumber, cancellationToken);
        if (duplicatedOrderNumber)
            return ServiceResult.Failure("Duplicate order number", "OrderNumber already exists.");

        if (input.FromWarehouseId == input.ToWarehouseId)
            return ServiceResult.Failure("Invalid transfer", "From and To warehouse must be different.");

        var fromExists = await _context.Warehouses.AsNoTracking().AnyAsync(x => x.Id == input.FromWarehouseId, cancellationToken);
        var toExists = await _context.Warehouses.AsNoTracking().AnyAsync(x => x.Id == input.ToWarehouseId, cancellationToken);
        if (!fromExists || !toExists)
            return ServiceResult.Failure("Invalid warehouse", "From/To Warehouse does not exist.");

        var hasInvalidLine = input.Lines.Any(x => x.Quantity <= 0);
        if (hasInvalidLine)
            return ServiceResult.Failure("Invalid quantity", "Quantity must be greater than zero.");

        var duplicateProductLines = input.Lines
            .GroupBy(x => x.ProductId)
            .Any(g => g.Count() > 1);
        if (duplicateProductLines)
            return ServiceResult.Failure("Duplicate line", "Duplicated ProductId lines should be merged.");

        var productIds = input.Lines.Select(x => x.ProductId).Distinct().ToList();
        var productCount = await _context.Products.AsNoTracking().CountAsync(x => productIds.Contains(x.Id), cancellationToken);
        if (productCount != productIds.Count)
            return ServiceResult.Failure("Invalid product", "One or more ProductId does not exist.");

        return ServiceResult.Success();
    }

    public ServiceResult ValidateCanConfirm(TransferOrder order)
        => order.Status == TransferOrderStatus.Draft
            ? ServiceResult.Success()
            : ServiceResult.Failure("Invalid state", "Only Draft can be confirmed.");

    public ServiceResult ValidateCanShip(TransferOrder order)
        => order.Status == TransferOrderStatus.Confirmed
            ? ServiceResult.Success()
            : ServiceResult.Failure("Invalid state", "Only Confirmed can be shipped.");

    public ServiceResult ValidateCanComplete(TransferOrder order)
        => order.Status == TransferOrderStatus.InTransit
            ? ServiceResult.Success()
            : ServiceResult.Failure("Invalid state", "Only InTransit can be completed.");

    public async Task<TransferOrder> CreateAsync(TransferOrderCreateRequest input, CancellationToken cancellationToken = default)
    {
        var entity = new TransferOrder
        {
            OrderNumber = input.OrderNumber.Trim(),
            FromWarehouseId = input.FromWarehouseId,
            ToWarehouseId = input.ToWarehouseId,
            Status = TransferOrderStatus.Draft,
            Lines = input.Lines.Select(x => new TransferOrderLine
            {
                ProductId = x.ProductId,
                Quantity = x.Quantity
            }).ToList()
        };

        _context.TransferOrders.Add(entity);
        await _context.SaveChangesAsync(cancellationToken);

        return entity;
    }

    public async Task<TransferOrder> ConfirmAsync(TransferOrder order, string? userId, CancellationToken cancellationToken = default)
    {
        order.Status = TransferOrderStatus.Confirmed;
        await _context.SaveChangesAsync(cancellationToken);

        await _auditLogService.WriteAsync(new AuditLog
        {
            UserId = userId,
            Action = "ConfirmTransferOrder",
            EntityName = nameof(TransferOrder),
            EntityId = order.Id.ToString(),
            Details = order.OrderNumber
        }, cancellationToken);

        return order;
    }

    public async Task<ServiceResult<TransferOrder>> ShipAsync(TransferOrder order, CancellationToken cancellationToken = default)
    {
        var strategy = _context.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            await using var tx = await _context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                foreach (var line in order.Lines)
                {
                    var sourceItems = await _context.InventoryItems
                        .Include(x => x.Batch)
                        .Include(x => x.Location)
                        .Where(x => x.ProductId == line.ProductId && x.Location != null && x.Location.WarehouseId == order.FromWarehouseId)
                        .OrderBy(x => x.Batch != null && x.Batch.ExpiryDate.HasValue ? x.Batch.ExpiryDate : DateTime.MaxValue)
                        .ThenBy(x => x.Id)
                        .ToListAsync(cancellationToken);

                    var need = line.Quantity;
                    foreach (var item in sourceItems)
                    {
                        if (need <= 0) break;
                        if (item.Quantity <= 0) continue;

                        var moved = Math.Min(item.Quantity, need);
                        item.Quantity -= moved;
                        need -= moved;

                        _context.StockTransactions.Add(new StockTransaction
                        {
                            InventoryItemId = item.Id,
                            TransactionType = StockTransactionType.TransferOutbound,
                            QuantityChange = -moved,
                            Note = $"Transfer ship {order.OrderNumber}"
                        });
                    }

                    if (need > 0)
                    {
                        await tx.RollbackAsync(cancellationToken);
                        return ServiceResult<TransferOrder>.Failure("Insufficient inventory", $"ProductId={line.ProductId} missing {need}.");
                    }
                }

                order.Status = TransferOrderStatus.InTransit;
                await _context.SaveChangesAsync(cancellationToken);
                await tx.CommitAsync(cancellationToken);

                return ServiceResult<TransferOrder>.Success(order);
            }
            catch (DbUpdateConcurrencyException)
            {
                await tx.RollbackAsync(cancellationToken);
                return ServiceResult<TransferOrder>.Failure("Concurrency conflict", "The transfer order or inventory was modified by another process.");
            }
            catch
            {
                await tx.RollbackAsync(cancellationToken);
                throw;
            }
        });
    }

    public async Task<ServiceResult<TransferOrder>> CompleteAsync(TransferOrder order, CancellationToken cancellationToken = default)
    {
        var strategy = _context.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            await using var tx = await _context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                var destinationLocation = await _context.Locations
                    .Where(x => x.WarehouseId == order.ToWarehouseId && !x.IsBlocked)
                    .OrderBy(x => x.Id)
                    .FirstOrDefaultAsync(cancellationToken);

                if (destinationLocation is null)
                    return ServiceResult<TransferOrder>.Failure("Put-away failed", "No available location in destination warehouse.");

                foreach (var line in order.Lines)
                {
                    var inventoryItem = await _context.InventoryItems
                        .FirstOrDefaultAsync(x => x.ProductId == line.ProductId && x.LocationId == destinationLocation.Id && x.BatchId == null, cancellationToken);

                    if (inventoryItem is null)
                    {
                        inventoryItem = new InventoryItem
                        {
                            ProductId = line.ProductId,
                            LocationId = destinationLocation.Id,
                            BatchId = null,
                            Quantity = 0,
                            ReservedQuantity = 0
                        };
                        _context.InventoryItems.Add(inventoryItem);
                        await _context.SaveChangesAsync(cancellationToken);
                    }

                    inventoryItem.Quantity += line.Quantity;

                    _context.StockTransactions.Add(new StockTransaction
                    {
                        InventoryItemId = inventoryItem.Id,
                        TransactionType = StockTransactionType.TransferInbound,
                        QuantityChange = line.Quantity,
                        Note = $"Transfer complete {order.OrderNumber}"
                    });
                }

                order.Status = TransferOrderStatus.Completed;
                await _context.SaveChangesAsync(cancellationToken);
                await tx.CommitAsync(cancellationToken);

                return ServiceResult<TransferOrder>.Success(order);
            }
            catch (DbUpdateConcurrencyException)
            {
                await tx.RollbackAsync(cancellationToken);
                return ServiceResult<TransferOrder>.Failure("Concurrency conflict", "The transfer order or inventory was modified by another process.");
            }
            catch
            {
                await tx.RollbackAsync(cancellationToken);
                throw;
            }
        });
    }
}

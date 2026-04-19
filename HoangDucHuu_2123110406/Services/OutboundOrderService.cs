using HoangDucHuu_2123110406.Common;
using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Services;

public class OutboundOrderService : IOutboundOrderService
{
    private readonly AppDbContext _context;
    private readonly IAuditLogService _auditLogService;

    public OutboundOrderService(AppDbContext context, IAuditLogService auditLogService)
    {
        _context = context;
        _auditLogService = auditLogService;
    }

    public async Task<List<OutboundOrder>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.OutboundOrders
            .Include(x => x.Lines)
            .ThenInclude(x => x.Reservations)
            .AsNoTracking()
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<OutboundOrder?> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        return await _context.OutboundOrders
            .Include(x => x.Lines)
            .ThenInclude(x => x.Reservations)
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
    }

    public async Task<ServiceResult> ValidateCreateAsync(OutboundOrderCreateRequest input, CancellationToken cancellationToken = default)
    {
        var orderNumber = input.OrderNumber?.Trim();
        if (string.IsNullOrWhiteSpace(orderNumber))
            return ServiceResult.Failure("Invalid order number", "OrderNumber is required.");

        var duplicatedOrderNumber = await _context.OutboundOrders
            .AsNoTracking()
            .AnyAsync(x => x.OrderNumber == orderNumber, cancellationToken);
        if (duplicatedOrderNumber)
            return ServiceResult.Failure("Duplicate order number", "OrderNumber already exists.");

        var warehouseExists = await _context.Warehouses.AsNoTracking().AnyAsync(x => x.Id == input.WarehouseId, cancellationToken);
        if (!warehouseExists)
            return ServiceResult.Failure("Invalid warehouse", "WarehouseId does not exist.");

        if (input.PartnerId.HasValue)
        {
            var partnerExists = await _context.Partners.AsNoTracking().AnyAsync(x => x.Id == input.PartnerId.Value, cancellationToken);
            if (!partnerExists)
                return ServiceResult.Failure("Invalid partner", "PartnerId does not exist.");
        }

        var hasInvalidLine = input.Lines.Any(x => x.RequestedQty <= 0);
        if (hasInvalidLine)
            return ServiceResult.Failure("Invalid quantity", "RequestedQty must be greater than zero.");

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

    public ServiceResult ValidateCanConfirm(OutboundOrder order)
        => order.Status == OutboundOrderStatus.Draft
            ? ServiceResult.Success()
            : ServiceResult.Failure("Invalid state", "Only Draft can be confirmed.");

    public ServiceResult ValidateCanAllocate(OutboundOrder order)
        => order.Status == OutboundOrderStatus.Confirmed
            ? ServiceResult.Success()
            : ServiceResult.Failure("Invalid state", "Only Confirmed order can be allocated.");

    public ServiceResult ValidateCanShip(OutboundOrder order)
        => order.Status == OutboundOrderStatus.Allocated
            ? ServiceResult.Success()
            : ServiceResult.Failure("Invalid state", "Only Allocated order can be shipped.");

    public ServiceResult ValidateCanComplete(OutboundOrder order)
        => order.Status == OutboundOrderStatus.Shipped
            ? ServiceResult.Success()
            : ServiceResult.Failure("Invalid state", "Only Shipped can be completed.");

    public async Task<OutboundOrder> CreateAsync(OutboundOrderCreateRequest input, string createdBy, CancellationToken cancellationToken = default)
    {
        var entity = new OutboundOrder
        {
            OrderNumber = input.OrderNumber.Trim(),
            WarehouseId = input.WarehouseId,
            PartnerId = input.PartnerId,
            RequiredShipDate = input.RequiredShipDate,
            Status = OutboundOrderStatus.Draft,
            CreatedBy = createdBy,
            Lines = input.Lines.Select(l => new OutboundOrderLine
            {
                ProductId = l.ProductId,
                RequestedQty = l.RequestedQty,
                AllocatedQty = 0,
                PickedQty = 0,
                ShippedQty = 0
            }).ToList()
        };

        _context.OutboundOrders.Add(entity);
        await _context.SaveChangesAsync(cancellationToken);

        await _auditLogService.WriteAsync(new AuditLog
        {
            UserId = createdBy,
            Action = "CreateOutboundOrder",
            EntityName = nameof(OutboundOrder),
            EntityId = entity.Id.ToString(),
            Details = entity.OrderNumber
        }, cancellationToken);

        return entity;
    }

    public async Task<OutboundOrder> ConfirmAsync(OutboundOrder order, string? userId, CancellationToken cancellationToken = default)
    {
        order.Status = OutboundOrderStatus.Confirmed;
        await _context.SaveChangesAsync(cancellationToken);

        await _auditLogService.WriteAsync(new AuditLog
        {
            UserId = userId,
            Action = "ConfirmOutboundOrder",
            EntityName = nameof(OutboundOrder),
            EntityId = order.Id.ToString(),
            Details = order.OrderNumber
        }, cancellationToken);

        return order;
    }

    public async Task<ServiceResult<OutboundOrder>> AllocateAsync(OutboundOrder order, CancellationToken cancellationToken = default)
    {
        if (order.Lines.Any(x => x.AllocatedQty > 0))
            return ServiceResult<OutboundOrder>.Failure("Already allocated", "This outbound order was already allocated.");

        var strategy = _context.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            await using var tx = await _context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                order.Status = OutboundOrderStatus.Allocating;
                var isPartialAllocation = false;

                foreach (var line in order.Lines)
                {
                    var need = line.RequestedQty - line.AllocatedQty;
                    if (need <= 0)
                        continue;

                    var candidates = await _context.InventoryItems
                        .Include(x => x.Batch)
                        .Include(x => x.Location)
                        .Where(x => x.ProductId == line.ProductId && x.Location != null && x.Location.WarehouseId == order.WarehouseId)
                        .OrderBy(x => x.Batch != null && x.Batch.ExpiryDate.HasValue ? x.Batch.ExpiryDate : DateTime.MaxValue)
                        .ThenBy(x => x.Batch != null && x.Batch.ManufactureDate.HasValue ? x.Batch.ManufactureDate : DateTime.MaxValue)
                        .ThenBy(x => x.Id)
                        .ToListAsync(cancellationToken);

                    foreach (var item in candidates)
                    {
                        var available = item.Quantity - item.ReservedQuantity;
                        if (available <= 0) continue;

                        var allocate = Math.Min(available, need);
                        if (allocate <= 0) continue;

                        item.ReservedQuantity += allocate;
                        line.AllocatedQty += allocate;
                        need -= allocate;

                        _context.InventoryReservations.Add(new InventoryReservation
                        {
                            InventoryItemId = item.Id,
                            OutboundOrderLineId = line.Id,
                            Quantity = allocate,
                            Status = InventoryReservationStatus.Active
                        });

                        _context.StockTransactions.Add(new StockTransaction
                        {
                            InventoryItemId = item.Id,
                            TransactionType = StockTransactionType.Reserve,
                            QuantityChange = 0,
                            Note = $"Reserve {allocate} for {order.OrderNumber}"
                        });

                        if (need <= 0) break;
                    }

                    if (need > 0)
                    {
                        isPartialAllocation = true;
                        break;
                    }
                }

                if (isPartialAllocation)
                {
                    await tx.RollbackAsync(cancellationToken);
                    return ServiceResult<OutboundOrder>.Failure("Insufficient inventory", "One or more products do not have enough available inventory to allocate.");
                }

                order.Status = order.Lines.All(x => x.AllocatedQty >= x.RequestedQty)
                    ? OutboundOrderStatus.Allocated
                    : OutboundOrderStatus.PartiallyAllocated;

                await _context.SaveChangesAsync(cancellationToken);
                await tx.CommitAsync(cancellationToken);

                return ServiceResult<OutboundOrder>.Success(order);
            }
            catch (DbUpdateConcurrencyException)
            {
                await tx.RollbackAsync(cancellationToken);
                return ServiceResult<OutboundOrder>.Failure("Concurrency conflict", "The outbound order or inventory was modified by another process.");
            }
            catch
            {
                await tx.RollbackAsync(cancellationToken);
                throw;
            }
        });
    }

    public async Task<ServiceResult<OutboundOrder>> ShipAsync(OutboundOrder order, CancellationToken cancellationToken = default)
    {
        var strategy = _context.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            await using var tx = await _context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                foreach (var line in order.Lines)
                {
                    var activeReservations = line.Reservations.Where(x => x.Status == InventoryReservationStatus.Active).ToList();
                    if (!activeReservations.Any())
                    {
                        await tx.RollbackAsync(cancellationToken);
                        return ServiceResult<OutboundOrder>.Failure("No reservation", $"No active reservations for line {line.Id}.");
                    }

                    foreach (var reservation in activeReservations)
                    {
                        var inventory = await _context.InventoryItems.FirstAsync(x => x.Id == reservation.InventoryItemId, cancellationToken);
                        if (inventory.ReservedQuantity < reservation.Quantity || inventory.Quantity < reservation.Quantity)
                        {
                            await tx.RollbackAsync(cancellationToken);
                            return ServiceResult<OutboundOrder>.Failure("Inventory inconsistency", "Reserved/OnHand is smaller than shipping qty.");
                        }

                        inventory.ReservedQuantity -= reservation.Quantity;
                        inventory.Quantity -= reservation.Quantity;

                        reservation.Status = InventoryReservationStatus.Consumed;
                        line.PickedQty += reservation.Quantity;
                        line.ShippedQty += reservation.Quantity;

                        _context.StockTransactions.Add(new StockTransaction
                        {
                            InventoryItemId = inventory.Id,
                            TransactionType = StockTransactionType.Outbound,
                            QuantityChange = -reservation.Quantity,
                            Note = $"Ship {order.OrderNumber}"
                        });
                    }
                }

                order.Status = order.Lines.All(x => x.ShippedQty >= x.RequestedQty)
                    ? OutboundOrderStatus.Shipped
                    : OutboundOrderStatus.PartiallyShipped;

                await _context.SaveChangesAsync(cancellationToken);
                await tx.CommitAsync(cancellationToken);

                return ServiceResult<OutboundOrder>.Success(order);
            }
            catch (DbUpdateConcurrencyException)
            {
                await tx.RollbackAsync(cancellationToken);
                return ServiceResult<OutboundOrder>.Failure("Concurrency conflict", "The outbound order or inventory was modified by another process.");
            }
            catch
            {
                await tx.RollbackAsync(cancellationToken);
                throw;
            }
        });
    }

    public async Task<ServiceResult<OutboundOrder>> CompleteAsync(OutboundOrder order, CancellationToken cancellationToken = default)
    {
        var allShipped = order.Lines.All(x => x.ShippedQty >= x.RequestedQty);
        if (!allShipped)
            return ServiceResult<OutboundOrder>.Failure("Cannot complete", "Cannot complete when not fully shipped.");

        order.Status = OutboundOrderStatus.Completed;
        await _context.SaveChangesAsync(cancellationToken);
        return ServiceResult<OutboundOrder>.Success(order);
    }
}

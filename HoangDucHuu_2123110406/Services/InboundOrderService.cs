using HoangDucHuu_2123110406.Common;
using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Services;

public class InboundOrderService : IInboundOrderService
{
    private readonly AppDbContext _context;
    private readonly IAuditLogService _auditLogService;

    public InboundOrderService(AppDbContext context, IAuditLogService auditLogService)
    {
        _context = context;
        _auditLogService = auditLogService;
    }

    public async Task<List<InboundOrder>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        return await _context.InboundOrders
            .Include(x => x.Lines)
            .AsNoTracking()
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<InboundOrder?> GetByIdAsync(long id, CancellationToken cancellationToken = default)
    {
        return await _context.InboundOrders
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
    }

    public async Task<ServiceResult> ValidateCreateAsync(InboundOrderCreateRequest input, CancellationToken cancellationToken = default)
    {
        var orderNumber = input.OrderNumber?.Trim();
        if (string.IsNullOrWhiteSpace(orderNumber))
            return ServiceResult.Failure("Invalid order number", "OrderNumber is required.");

        var duplicatedOrderNumber = await _context.InboundOrders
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

        var hasInvalidLine = input.Lines.Any(x => x.OrderedQty <= 0);
        if (hasInvalidLine)
            return ServiceResult.Failure("Invalid quantity", "OrderedQty must be greater than zero.");

        var duplicateProductBatch = input.Lines
            .GroupBy(x => new { x.ProductId, x.BatchId, x.Condition })
            .Any(g => g.Count() > 1);
        if (duplicateProductBatch)
            return ServiceResult.Failure("Duplicate line", "Duplicated ProductId/BatchId/Condition lines should be merged.");

        var productIds = input.Lines.Select(x => x.ProductId).Distinct().ToList();
        var productCount = await _context.Products.AsNoTracking().CountAsync(x => productIds.Contains(x.Id), cancellationToken);
        if (productCount != productIds.Count)
            return ServiceResult.Failure("Invalid product", "One or more ProductId does not exist.");

        var batchIds = input.Lines.Where(x => x.BatchId.HasValue).Select(x => x.BatchId!.Value).Distinct().ToList();
        if (batchIds.Count > 0)
        {
            var validBatches = await _context.Batches.AsNoTracking()
                .Where(x => batchIds.Contains(x.Id))
                .Select(x => new { x.Id, x.ProductId })
                .ToListAsync(cancellationToken);

            if (validBatches.Count != batchIds.Count)
                return ServiceResult.Failure("Invalid batch", "One or more BatchId does not exist.");

            var mismatch = input.Lines.Any(l => l.BatchId.HasValue && !validBatches.Any(b => b.Id == l.BatchId.Value && b.ProductId == l.ProductId));
            if (mismatch)
                return ServiceResult.Failure("Invalid batch mapping", "BatchId must belong to the same ProductId in each line.");
        }

        return ServiceResult.Success();
    }

    public ServiceResult ValidateCanConfirm(InboundOrder order)
        => order.Status == InboundOrderStatus.Draft
            ? ServiceResult.Success()
            : ServiceResult.Failure("Invalid state", "Only Draft can be confirmed.");

    public ServiceResult ValidateCanReceive(InboundOrder order)
        => order.Status is InboundOrderStatus.Confirmed or InboundOrderStatus.Receiving
            ? ServiceResult.Success()
            : ServiceResult.Failure("Invalid state", "Only Confirmed/Receiving order can be received.");

    public ServiceResult ValidateCanComplete(InboundOrder order)
        => order.Status == InboundOrderStatus.Putaway
            ? ServiceResult.Success()
            : ServiceResult.Failure("Invalid state", "Only Putaway can be completed.");

    public async Task<InboundOrder> CreateAsync(InboundOrderCreateRequest input, string createdBy, CancellationToken cancellationToken = default)
    {
        var entity = new InboundOrder
        {
            OrderNumber = input.OrderNumber.Trim(),
            WarehouseId = input.WarehouseId,
            PartnerId = input.PartnerId,
            ExpectedDate = input.ExpectedDate,
            Status = InboundOrderStatus.Draft,
            CreatedBy = createdBy,
            Lines = input.Lines.Select(l => new InboundOrderLine
            {
                ProductId = l.ProductId,
                OrderedQty = l.OrderedQty,
                ReceivedQty = 0,
                BatchId = l.BatchId,
                Condition = l.Condition
            }).ToList()
        };

        _context.InboundOrders.Add(entity);
        await _context.SaveChangesAsync(cancellationToken);

        await _auditLogService.WriteAsync(new AuditLog
        {
            UserId = createdBy,
            Action = "CreateInboundOrder",
            EntityName = nameof(InboundOrder),
            EntityId = entity.Id.ToString(),
            Details = entity.OrderNumber
        }, cancellationToken);

        return entity;
    }

    public async Task<InboundOrder> ConfirmAsync(InboundOrder order, string? userId, CancellationToken cancellationToken = default)
    {
        order.Status = InboundOrderStatus.Confirmed;
        await _context.SaveChangesAsync(cancellationToken);

        await _auditLogService.WriteAsync(new AuditLog
        {
            UserId = userId,
            Action = "ConfirmInboundOrder",
            EntityName = nameof(InboundOrder),
            EntityId = order.Id.ToString(),
            Details = order.OrderNumber
        }, cancellationToken);

        return order;
    }

    public async Task<ServiceResult<InboundOrder>> ReceiveAsync(InboundOrder order, CancellationToken cancellationToken = default)
    {
        if (!order.Lines.Any())
            return ServiceResult<InboundOrder>.Failure("Invalid document", "Inbound order has no lines.");

        var strategy = _context.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            await using var tx = await _context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                var anyLocation = await _context.Locations
                    .Where(x => x.WarehouseId == order.WarehouseId && !x.IsBlocked)
                    .OrderBy(x => x.Id)
                    .FirstOrDefaultAsync(cancellationToken);

                if (anyLocation is null)
                    return ServiceResult<InboundOrder>.Failure("Put-away failed", "No available location for put-away.");

                order.Status = InboundOrderStatus.Receiving;
                var hasReceivedAnyLine = false;

                foreach (var line in order.Lines)
                {
                    var receivedDelta = line.OrderedQty - line.ReceivedQty;
                    if (receivedDelta < 0)
                        return ServiceResult<InboundOrder>.Failure("Invalid quantity", $"Line {line.Id} received quantity exceeds ordered quantity.");

                    if (receivedDelta == 0)
                        continue;

                    hasReceivedAnyLine = true;

                    var inventoryItem = await _context.InventoryItems
                        .FirstOrDefaultAsync(x => x.ProductId == line.ProductId && x.LocationId == anyLocation.Id && x.BatchId == line.BatchId, cancellationToken);

                    if (inventoryItem is null)
                    {
                        inventoryItem = new InventoryItem
                        {
                            ProductId = line.ProductId,
                            LocationId = anyLocation.Id,
                            BatchId = line.BatchId,
                            Quantity = 0,
                            ReservedQuantity = 0
                        };
                        _context.InventoryItems.Add(inventoryItem);
                    }

                    inventoryItem.Quantity += receivedDelta;
                    line.ReceivedQty += receivedDelta;

                    _context.StockTransactions.Add(new StockTransaction
                    {
                        InventoryItem = inventoryItem,
                        TransactionType = StockTransactionType.Inbound,
                        QuantityChange = receivedDelta,
                        Note = $"Inbound receive {order.OrderNumber}"
                    });
                }

                order.Status = !hasReceivedAnyLine
                    ? InboundOrderStatus.Putaway
                    : order.Lines.All(x => x.ReceivedQty >= x.OrderedQty)
                        ? InboundOrderStatus.Putaway
                        : InboundOrderStatus.PartiallyReceived;

                await _context.SaveChangesAsync(cancellationToken);
                await tx.CommitAsync(cancellationToken);

                return ServiceResult<InboundOrder>.Success(order);
            }
            catch
            {
                await tx.RollbackAsync(cancellationToken);
                throw;
            }
        });
    }

    public async Task<ServiceResult<InboundOrder>> CompleteAsync(InboundOrder order, CancellationToken cancellationToken = default)
    {
        var allReceived = order.Lines.All(x => x.ReceivedQty >= x.OrderedQty);
        if (!allReceived)
            return ServiceResult<InboundOrder>.Failure("Cannot complete", "Cannot complete when not fully received.");

        order.Status = InboundOrderStatus.Completed;
        await _context.SaveChangesAsync(cancellationToken);
        return ServiceResult<InboundOrder>.Success(order);
    }
}

using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Services;

public class InventoryValidationService : IInventoryValidationService
{
    private readonly AppDbContext _context;

    public InventoryValidationService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateInventoryItemCreateAsync(InventoryItemCreateRequest input, CancellationToken cancellationToken = default)
    {
        if (input.ReservedQuantity > input.Quantity)
            return (false, "Invalid quantity", "ReservedQuantity cannot be greater than Quantity.");

        var product = await _context.Products.AsNoTracking().FirstOrDefaultAsync(x => x.Id == input.ProductId, cancellationToken);
        if (product is null)
            return (false, "Invalid reference", "ProductId does not exist.");

        var location = await _context.Locations.AsNoTracking().FirstOrDefaultAsync(x => x.Id == input.LocationId, cancellationToken);
        if (location is null)
            return (false, "Invalid reference", "LocationId does not exist.");

        var batch = input.BatchId.HasValue
            ? await _context.Batches.AsNoTracking().FirstOrDefaultAsync(x => x.Id == input.BatchId.Value, cancellationToken)
            : null;

        if (batch is not null && batch.ProductId != input.ProductId)
            return (false, "Invalid batch", "BatchId must belong to the same ProductId.");

        var duplicate = await _context.InventoryItems.AsNoTracking()
            .AnyAsync(x => x.ProductId == input.ProductId && x.LocationId == input.LocationId && x.BatchId == input.BatchId, cancellationToken);

        if (duplicate)
            return (false, "Duplicate inventory item", "Inventory item already exists for Product-Location-Batch.");

        return (true, null, null);
    }
}

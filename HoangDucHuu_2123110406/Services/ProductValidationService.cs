using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Services;

public class ProductValidationService : IProductValidationService
{
    private readonly AppDbContext _context;

    public ProductValidationService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateProductCreateAsync(ProductCreateRequest input, CancellationToken cancellationToken = default)
    {
        var duplicate = await _context.Products.AsNoTracking().AnyAsync(x => x.SkuCode == input.SkuCode.Trim(), cancellationToken);
        if (duplicate)
            return (false, "Duplicate sku", "SkuCode already exists.");

        return (true, null, null);
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateProductUpdateAsync(int id, ProductUpdateRequest input, CancellationToken cancellationToken = default)
    {
        var existing = await _context.Products.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (existing is null)
            return (false, "Not found", "Product does not exist.");

        var duplicate = await _context.Products.AsNoTracking().AnyAsync(x => x.Id != id && x.SkuCode == input.SkuCode.Trim(), cancellationToken);
        if (duplicate)
            return (false, "Duplicate sku", "SkuCode already exists.");

        return (true, null, null);
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateProductDeleteAsync(int id, CancellationToken cancellationToken = default)
    {
        var inUse = await _context.Batches.AnyAsync(x => x.ProductId == id, cancellationToken)
            || await _context.InventoryItems.AnyAsync(x => x.ProductId == id, cancellationToken)
            || await _context.InboundOrderLines.AnyAsync(x => x.ProductId == id, cancellationToken)
            || await _context.OutboundOrderLines.AnyAsync(x => x.ProductId == id, cancellationToken)
            || await _context.TransferOrderLines.AnyAsync(x => x.ProductId == id, cancellationToken);

        if (inUse)
            return (false, "Product in use", "Cannot delete a product that has related inventory or documents.");

        return (true, null, null);
    }
}

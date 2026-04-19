using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Services;

public class MasterEntityValidationService : IMasterEntityValidationService
{
    private readonly AppDbContext _context;

    public MasterEntityValidationService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateWarehouseCreateAsync(WarehouseCreateRequest input, CancellationToken cancellationToken = default)
    {
        var normalizedCode = input.Code.Trim();
        var duplicate = await _context.Warehouses.AsNoTracking().AnyAsync(x => x.Code == normalizedCode, cancellationToken);
        if (duplicate)
            return (false, "Duplicate warehouse", "Warehouse code already exists.");

        return (true, null, null);
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateWarehouseUpdateAsync(int id, WarehouseUpdateRequest input, CancellationToken cancellationToken = default)
    {
        var existing = await _context.Warehouses.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (existing is null)
            return (false, "Not found", "Warehouse does not exist.");

        var normalizedCode = input.Code.Trim();
        var duplicate = await _context.Warehouses.AsNoTracking().AnyAsync(x => x.Id != id && x.Code == normalizedCode, cancellationToken);
        if (duplicate)
            return (false, "Duplicate warehouse", "Warehouse code already exists.");

        return (true, null, null);
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateLocationCreateAsync(LocationCreateRequest input, CancellationToken cancellationToken = default)
    {
        return await ValidateLocationInternalAsync(null, input.WarehouseId, input.BinCode, cancellationToken);
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateLocationUpdateAsync(int id, LocationUpdateRequest input, CancellationToken cancellationToken = default)
    {
        var existing = await _context.Locations.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (existing is null)
            return (false, "Not found", "Location does not exist.");

        return await ValidateLocationInternalAsync(id, input.WarehouseId, input.BinCode, cancellationToken);
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateBatchCreateAsync(BatchCreateRequest input, CancellationToken cancellationToken = default)
    {
        return await ValidateBatchInternalAsync(null, input, cancellationToken);
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateBatchUpdateAsync(int id, BatchUpdateRequest input, CancellationToken cancellationToken = default)
    {
        var existing = await _context.Batches.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (existing is null)
            return (false, "Not found", "Batch does not exist.");

        return await ValidateBatchInternalAsync(id, input, cancellationToken);
    }

    private async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateLocationInternalAsync(int? id, int warehouseId, string binCode, CancellationToken cancellationToken)
    {
        var warehouseExists = await _context.Warehouses.AsNoTracking().AnyAsync(x => x.Id == warehouseId, cancellationToken);
        if (!warehouseExists)
            return (false, "Invalid warehouse", "WarehouseId does not exist.");

        var normalizedBinCode = binCode.Trim();
        var duplicate = await _context.Locations.AsNoTracking()
            .AnyAsync(x => x.WarehouseId == warehouseId && x.BinCode == normalizedBinCode && (!id.HasValue || x.Id != id.Value), cancellationToken);

        if (duplicate)
            return (false, "Duplicate location", "BinCode already exists in this warehouse.");

        return (true, null, null);
    }

    private async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateBatchInternalAsync(int? id, BatchCreateRequest input, CancellationToken cancellationToken)
    {
        return await ValidateBatchInternalAsync(id, input.ProductId, input.BatchNumber, input.ManufactureDate, input.ExpiryDate, cancellationToken);
    }

    private async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateBatchInternalAsync(int? id, BatchUpdateRequest input, CancellationToken cancellationToken)
    {
        return await ValidateBatchInternalAsync(id, input.ProductId, input.BatchNumber, input.ManufactureDate, input.ExpiryDate, cancellationToken);
    }

    private async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateBatchInternalAsync(
        int? id,
        int productId,
        string batchNumber,
        DateTime? manufactureDate,
        DateTime? expiryDate,
        CancellationToken cancellationToken)
    {
        var productExists = await _context.Products.AsNoTracking().AnyAsync(x => x.Id == productId, cancellationToken);
        if (!productExists)
            return (false, "Invalid product", "ProductId does not exist.");

        if (manufactureDate.HasValue && expiryDate.HasValue && manufactureDate > expiryDate)
            return (false, "Invalid date range", "ExpiryDate must be greater than or equal to ManufactureDate.");

        var normalizedBatchNumber = batchNumber.Trim();
        var duplicate = await _context.Batches.AsNoTracking()
            .AnyAsync(x => x.ProductId == productId && x.BatchNumber == normalizedBatchNumber && (!id.HasValue || x.Id != id.Value), cancellationToken);

        if (duplicate)
            return (false, "Duplicate batch", "BatchNumber must be unique per product.");

        return (true, null, null);
    }
}

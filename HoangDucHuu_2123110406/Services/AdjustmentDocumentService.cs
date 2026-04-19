using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Services;

public class AdjustmentDocumentService : IAdjustmentDocumentService
{
    private readonly AppDbContext _context;

    public AdjustmentDocumentService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateCreateAsync(AdjustmentDocumentCreateRequest input, CancellationToken cancellationToken = default)
    {
        var warehouseExists = await _context.Warehouses.AsNoTracking().AnyAsync(x => x.Id == input.WarehouseId, cancellationToken);
        if (!warehouseExists)
            return (false, "Invalid warehouse", "WarehouseId does not exist.");

        if (input.ReasonCodeId.HasValue)
        {
            var reasonExists = await _context.ReasonCodes.AsNoTracking().AnyAsync(x => x.Id == input.ReasonCodeId.Value, cancellationToken);
            if (!reasonExists)
                return (false, "Invalid reason code", "ReasonCodeId does not exist.");
        }

        var inventoryIds = input.Lines.Select(x => x.InventoryItemId).Distinct().ToList();
        var inventoryCount = await _context.InventoryItems.AsNoTracking().CountAsync(x => inventoryIds.Contains(x.Id), cancellationToken);
        if (inventoryCount != inventoryIds.Count)
            return (false, "Invalid inventory", "One or more InventoryItemId does not exist.");

        return (true, null, null);
    }

    public Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateCanApproveAsync(AdjustmentDocument doc)
        => Task.FromResult(doc.Status == AdjustmentStatus.Draft
            ? (true, null, null)
            : (false, "Invalid state", "Only Draft can be approved."));

    public Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateCanCompleteAsync(AdjustmentDocument doc)
        => Task.FromResult(doc.Status == AdjustmentStatus.Approved
            ? (true, null, null)
            : (false, "Invalid state", "Only Approved can be completed."));
}

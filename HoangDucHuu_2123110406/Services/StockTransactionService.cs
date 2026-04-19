using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Services;

public class StockTransactionService : IStockTransactionService
{
    private readonly AppDbContext _context;

    public StockTransactionService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateCreateAsync(StockTransaction input, CancellationToken cancellationToken = default)
    {
        var inventoryExists = await _context.InventoryItems.AsNoTracking().AnyAsync(x => x.Id == input.InventoryItemId, cancellationToken);
        if (!inventoryExists)
            return (false, "Invalid inventory", "InventoryItemId does not exist.");

        return (true, null, null);
    }
}

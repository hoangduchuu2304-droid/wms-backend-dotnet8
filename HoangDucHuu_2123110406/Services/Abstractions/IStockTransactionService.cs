using HoangDucHuu_2123110406.Models;

namespace HoangDucHuu_2123110406.Services.Abstractions;

public interface IStockTransactionService
{
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateCreateAsync(StockTransaction input, CancellationToken cancellationToken = default);
}

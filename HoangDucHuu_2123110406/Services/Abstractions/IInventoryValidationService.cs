using HoangDucHuu_2123110406.DTOs;

namespace HoangDucHuu_2123110406.Services.Abstractions;

public interface IInventoryValidationService
{
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateInventoryItemCreateAsync(InventoryItemCreateRequest input, CancellationToken cancellationToken = default);
}

using HoangDucHuu_2123110406.DTOs;

namespace HoangDucHuu_2123110406.Services.Abstractions;

public interface IMasterEntityValidationService
{
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateWarehouseCreateAsync(WarehouseCreateRequest input, CancellationToken cancellationToken = default);
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateWarehouseUpdateAsync(int id, WarehouseUpdateRequest input, CancellationToken cancellationToken = default);
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateLocationCreateAsync(LocationCreateRequest input, CancellationToken cancellationToken = default);
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateLocationUpdateAsync(int id, LocationUpdateRequest input, CancellationToken cancellationToken = default);
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateBatchCreateAsync(BatchCreateRequest input, CancellationToken cancellationToken = default);
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateBatchUpdateAsync(int id, BatchUpdateRequest input, CancellationToken cancellationToken = default);
}

using HoangDucHuu_2123110406.DTOs;

namespace HoangDucHuu_2123110406.Services.Abstractions;

public interface IProductValidationService
{
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateProductCreateAsync(ProductCreateRequest input, CancellationToken cancellationToken = default);
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateProductUpdateAsync(int id, ProductUpdateRequest input, CancellationToken cancellationToken = default);
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateProductDeleteAsync(int id, CancellationToken cancellationToken = default);
}

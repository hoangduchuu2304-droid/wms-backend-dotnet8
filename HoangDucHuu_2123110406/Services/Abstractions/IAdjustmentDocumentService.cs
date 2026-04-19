using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;

namespace HoangDucHuu_2123110406.Services.Abstractions;

public interface IAdjustmentDocumentService
{
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateCreateAsync(AdjustmentDocumentCreateRequest input, CancellationToken cancellationToken = default);
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateCanApproveAsync(AdjustmentDocument doc);
    Task<(bool IsValid, string? ErrorTitle, string? ErrorDetail)> ValidateCanCompleteAsync(AdjustmentDocument doc);
}

using HoangDucHuu_2123110406.Common;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;

namespace HoangDucHuu_2123110406.Services.Abstractions;

public interface ITransferOrderService
{
    Task<ServiceResult> ValidateCreateAsync(TransferOrderCreateRequest input, CancellationToken cancellationToken = default);
    ServiceResult ValidateCanConfirm(TransferOrder order);
    ServiceResult ValidateCanShip(TransferOrder order);
    ServiceResult ValidateCanComplete(TransferOrder order);
    Task<TransferOrder> CreateAsync(TransferOrderCreateRequest input, CancellationToken cancellationToken = default);
    Task<TransferOrder> ConfirmAsync(TransferOrder order, string? userId, CancellationToken cancellationToken = default);
    Task<ServiceResult<TransferOrder>> ShipAsync(TransferOrder order, CancellationToken cancellationToken = default);
    Task<ServiceResult<TransferOrder>> CompleteAsync(TransferOrder order, CancellationToken cancellationToken = default);
    Task<PagedResult<TransferOrderResponse>> GetPagedAsync(PagedQuery query, TransferOrderStatus? status, CancellationToken cancellationToken = default);
    Task<TransferOrder?> GetByIdAsync(long id, CancellationToken cancellationToken = default);
}

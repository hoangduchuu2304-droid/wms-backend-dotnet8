using HoangDucHuu_2123110406.Common;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;

namespace HoangDucHuu_2123110406.Services.Abstractions;

public interface IInboundOrderService
{
    Task<ServiceResult> ValidateCreateAsync(InboundOrderCreateRequest input, CancellationToken cancellationToken = default);
    ServiceResult ValidateCanConfirm(InboundOrder order);
    ServiceResult ValidateCanReceive(InboundOrder order);
    ServiceResult ValidateCanComplete(InboundOrder order);
    Task<InboundOrder> CreateAsync(InboundOrderCreateRequest input, string createdBy, CancellationToken cancellationToken = default);
    Task<InboundOrder> ConfirmAsync(InboundOrder order, string? userId, CancellationToken cancellationToken = default);
    Task<ServiceResult<InboundOrder>> ReceiveAsync(InboundOrder order, CancellationToken cancellationToken = default);
    Task<ServiceResult<InboundOrder>> CompleteAsync(InboundOrder order, CancellationToken cancellationToken = default);
    Task<List<InboundOrder>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<InboundOrder?> GetByIdAsync(long id, CancellationToken cancellationToken = default);
}

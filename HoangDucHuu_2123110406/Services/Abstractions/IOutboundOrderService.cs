using HoangDucHuu_2123110406.Common;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;

namespace HoangDucHuu_2123110406.Services.Abstractions;

public interface IOutboundOrderService
{
    Task<ServiceResult> ValidateCreateAsync(OutboundOrderCreateRequest input, CancellationToken cancellationToken = default);
    ServiceResult ValidateCanConfirm(OutboundOrder order);
    ServiceResult ValidateCanAllocate(OutboundOrder order);
    ServiceResult ValidateCanShip(OutboundOrder order);
    ServiceResult ValidateCanComplete(OutboundOrder order);
    Task<OutboundOrder> CreateAsync(OutboundOrderCreateRequest input, string createdBy, CancellationToken cancellationToken = default);
    Task<OutboundOrder> ConfirmAsync(OutboundOrder order, string? userId, CancellationToken cancellationToken = default);
    Task<ServiceResult<OutboundOrder>> AllocateAsync(OutboundOrder order, CancellationToken cancellationToken = default);
    Task<ServiceResult<OutboundOrder>> ShipAsync(OutboundOrder order, CancellationToken cancellationToken = default);
    Task<ServiceResult<OutboundOrder>> CompleteAsync(OutboundOrder order, CancellationToken cancellationToken = default);
    Task<List<OutboundOrder>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<OutboundOrder?> GetByIdAsync(long id, CancellationToken cancellationToken = default);
}

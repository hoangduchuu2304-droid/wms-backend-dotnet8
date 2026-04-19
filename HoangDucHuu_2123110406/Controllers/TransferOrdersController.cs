using HoangDucHuu_2123110406.Constants;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Mappings;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HoangDucHuu_2123110406.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class TransferOrdersController : ControllerBase
{
    private readonly ITransferOrderService _transferService;
    private readonly IAuditLogService _auditLogService;

    public TransferOrdersController(ITransferOrderService transferService, IAuditLogService auditLogService)
    {
        _transferService = transferService;
        _auditLogService = auditLogService;
    }

    [HttpGet]
    [Authorize(Roles = ApplicationRoles.OperatorOrAbove)]
    public async Task<ActionResult<PagedResult<TransferOrderResponse>>> GetAll([FromQuery] PagedQuery query, [FromQuery] TransferOrderStatus? status, CancellationToken cancellationToken)
    {
        var result = await _transferService.GetPagedAsync(query, status, cancellationToken);
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = ApplicationRoles.OperatorOrAbove)]
    public async Task<ActionResult<TransferOrderResponse>> Create(TransferOrderCreateRequest input, CancellationToken cancellationToken)
    {
        var validation = await _transferService.ValidateCreateAsync(input, cancellationToken);
        if (!validation.IsSuccess)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = await _transferService.CreateAsync(input, cancellationToken);

        await _auditLogService.WriteAsync(new AuditLog
        {
            UserId = User.Identity?.Name,
            Action = "CreateTransferOrder",
            EntityName = nameof(TransferOrder),
            EntityId = entity.Id.ToString(),
            Details = entity.OrderNumber
        }, cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity.ToResponse());
    }

    [HttpGet("{id:long}")]
    [Authorize(Roles = ApplicationRoles.OperatorOrAbove)]
    public async Task<ActionResult<TransferOrderResponse>> GetById(long id, CancellationToken cancellationToken)
    {
        var order = await _transferService.GetByIdAsync(id, cancellationToken);
        return order is null ? NotFound() : Ok(order.ToResponse());
    }

    [HttpPost("{id:long}/confirm")]
    [Authorize(Roles = ApplicationRoles.SupervisorOrAbove)]
    public async Task<ActionResult<TransferOrderResponse>> Confirm(long id, CancellationToken cancellationToken)
    {
        var order = await _transferService.GetByIdAsync(id, cancellationToken);
        if (order is null)
            return NotFound();

        var canConfirm = _transferService.ValidateCanConfirm(order);
        if (!canConfirm.IsSuccess)
            return Problem(statusCode: 409, title: canConfirm.ErrorTitle, detail: canConfirm.ErrorDetail);

        var updated = await _transferService.ConfirmAsync(order, User.Identity?.Name, cancellationToken);
        return Ok(updated.ToResponse());
    }

    [HttpPost("{id:long}/ship")]
    [Authorize(Roles = ApplicationRoles.SupervisorOrAbove)]
    public async Task<ActionResult<TransferOrderResponse>> Ship(long id, CancellationToken cancellationToken)
    {
        var order = await _transferService.GetByIdAsync(id, cancellationToken);
        if (order is null)
            return NotFound();

        var canShip = _transferService.ValidateCanShip(order);
        if (!canShip.IsSuccess)
            return Problem(statusCode: 409, title: canShip.ErrorTitle, detail: canShip.ErrorDetail);

        var result = await _transferService.ShipAsync(order, cancellationToken);
        if (!result.IsSuccess || result.Data is null)
            return Problem(statusCode: 409, title: result.ErrorTitle, detail: result.ErrorDetail);

        return Ok(result.Data.ToResponse());
    }

    [HttpPost("{id:long}/complete")]
    [Authorize(Roles = ApplicationRoles.SupervisorOrAbove)]
    public async Task<ActionResult<TransferOrderResponse>> Complete(long id, CancellationToken cancellationToken)
    {
        var order = await _transferService.GetByIdAsync(id, cancellationToken);
        if (order is null)
            return NotFound();

        var canComplete = _transferService.ValidateCanComplete(order);
        if (!canComplete.IsSuccess)
            return Problem(statusCode: 409, title: canComplete.ErrorTitle, detail: canComplete.ErrorDetail);

        var result = await _transferService.CompleteAsync(order, cancellationToken);
        if (!result.IsSuccess || result.Data is null)
            return Problem(statusCode: 409, title: result.ErrorTitle, detail: result.ErrorDetail);

        return Ok(result.Data.ToResponse());
    }
}

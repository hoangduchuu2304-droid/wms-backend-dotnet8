using HoangDucHuu_2123110406.Constants;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Mappings;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HoangDucHuu_2123110406.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class InboundOrdersController : ControllerBase
{
    private readonly IInboundOrderService _inboundService;

    public InboundOrdersController(IInboundOrderService inboundService)
    {
        _inboundService = inboundService;
    }

    [HttpGet]
    [Authorize(Roles = ApplicationRoles.OperatorOrAbove)]
    public async Task<ActionResult<IEnumerable<InboundOrderResponse>>> GetAll(CancellationToken cancellationToken)
    {
        var data = await _inboundService.GetAllAsync(cancellationToken);
        return Ok(data.Select(x => x.ToResponse()));
    }

    [HttpPost]
    [Authorize(Roles = ApplicationRoles.OperatorOrAbove)]
    public async Task<ActionResult<InboundOrderResponse>> Create(InboundOrderCreateRequest input, CancellationToken cancellationToken)
    {
        var validation = await _inboundService.ValidateCreateAsync(input, cancellationToken);
        if (!validation.IsSuccess)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = await _inboundService.CreateAsync(input, User.Identity?.Name ?? "system", cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity.ToResponse());
    }

    [HttpGet("{id:long}")]
    [Authorize(Roles = ApplicationRoles.OperatorOrAbove)]
    public async Task<ActionResult<InboundOrderResponse>> GetById(long id, CancellationToken cancellationToken)
    {
        var order = await _inboundService.GetByIdAsync(id, cancellationToken);
        return order is null ? NotFound() : Ok(order.ToResponse());
    }

    [HttpPost("{id:long}/confirm")]
    [Authorize(Roles = ApplicationRoles.SupervisorOrAbove)]
    public async Task<ActionResult<InboundOrderResponse>> Confirm(long id, CancellationToken cancellationToken)
    {
        var order = await _inboundService.GetByIdAsync(id, cancellationToken);
        if (order is null)
            return NotFound();

        var canConfirm = _inboundService.ValidateCanConfirm(order);
        if (!canConfirm.IsSuccess)
            return Problem(statusCode: 409, title: canConfirm.ErrorTitle, detail: canConfirm.ErrorDetail);

        var updated = await _inboundService.ConfirmAsync(order, User.Identity?.Name, cancellationToken);
        return Ok(updated.ToResponse());
    }

    [HttpPost("{id:long}/receive")]
    [Authorize(Roles = ApplicationRoles.SupervisorOrAbove)]
    public async Task<ActionResult<InboundOrderResponse>> Receive(long id, CancellationToken cancellationToken)
    {
        var order = await _inboundService.GetByIdAsync(id, cancellationToken);
        if (order is null)
            return NotFound();

        var canReceive = _inboundService.ValidateCanReceive(order);
        if (!canReceive.IsSuccess)
            return Problem(statusCode: 409, title: canReceive.ErrorTitle, detail: canReceive.ErrorDetail);

        var result = await _inboundService.ReceiveAsync(order, cancellationToken);
        if (!result.IsSuccess || result.Data is null)
            return Problem(statusCode: 409, title: result.ErrorTitle, detail: result.ErrorDetail);

        return Ok(result.Data.ToResponse());
    }

    [HttpPost("{id:long}/complete")]
    [Authorize(Roles = ApplicationRoles.SupervisorOrAbove)]
    public async Task<ActionResult<InboundOrderResponse>> Complete(long id, CancellationToken cancellationToken)
    {
        var order = await _inboundService.GetByIdAsync(id, cancellationToken);
        if (order is null)
            return NotFound();

        var canComplete = _inboundService.ValidateCanComplete(order);
        if (!canComplete.IsSuccess)
            return Problem(statusCode: 409, title: canComplete.ErrorTitle, detail: canComplete.ErrorDetail);

        var result = await _inboundService.CompleteAsync(order, cancellationToken);
        if (!result.IsSuccess || result.Data is null)
            return Problem(statusCode: 409, title: result.ErrorTitle, detail: result.ErrorDetail);

        return Ok(result.Data.ToResponse());
    }
}

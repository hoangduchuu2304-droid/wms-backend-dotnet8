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
public class OutboundOrdersController : ControllerBase
{
    private readonly IOutboundOrderService _outboundService;

    public OutboundOrdersController(IOutboundOrderService outboundService)
    {
        _outboundService = outboundService;
    }

    [HttpGet]
    [Authorize(Roles = ApplicationRoles.OperatorOrAbove)]
    public async Task<ActionResult<IEnumerable<OutboundOrderResponse>>> GetAll(CancellationToken cancellationToken)
    {
        var data = await _outboundService.GetAllAsync(cancellationToken);
        return Ok(data.Select(x => x.ToResponse()));
    }

    [HttpPost]
    [Authorize(Roles = ApplicationRoles.OperatorOrAbove)]
    public async Task<ActionResult<OutboundOrderResponse>> Create(OutboundOrderCreateRequest input, CancellationToken cancellationToken)
    {
        var validation = await _outboundService.ValidateCreateAsync(input, cancellationToken);
        if (!validation.IsSuccess)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = await _outboundService.CreateAsync(input, User.Identity?.Name ?? "system", cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, entity.ToResponse());
    }

    [HttpGet("{id:long}")]
    [Authorize(Roles = ApplicationRoles.OperatorOrAbove)]
    public async Task<ActionResult<OutboundOrderResponse>> GetById(long id, CancellationToken cancellationToken)
    {
        var order = await _outboundService.GetByIdAsync(id, cancellationToken);
        return order is null ? NotFound() : Ok(order.ToResponse());
    }

    [HttpPost("{id:long}/confirm")]
    [Authorize(Roles = ApplicationRoles.OperatorOrAbove)]
    public async Task<ActionResult<OutboundOrderResponse>> Confirm(long id, CancellationToken cancellationToken)
    {
        var order = await _outboundService.GetByIdAsync(id, cancellationToken);
        if (order is null)
            return NotFound();

        var canConfirm = _outboundService.ValidateCanConfirm(order);
        if (!canConfirm.IsSuccess)
            return Problem(statusCode: 409, title: canConfirm.ErrorTitle, detail: canConfirm.ErrorDetail);

        var updated = await _outboundService.ConfirmAsync(order, User.Identity?.Name, cancellationToken);
        return Ok(updated.ToResponse());
    }

    [HttpPost("{id:long}/allocate")]
    [Authorize(Roles = ApplicationRoles.OperatorOrAbove)]
    public async Task<ActionResult<OutboundOrderResponse>> Allocate(long id, CancellationToken cancellationToken)
    {
        var order = await _outboundService.GetByIdAsync(id, cancellationToken);
        if (order is null)
            return NotFound();

        var canAllocate = _outboundService.ValidateCanAllocate(order);
        if (!canAllocate.IsSuccess)
            return Problem(statusCode: 409, title: canAllocate.ErrorTitle, detail: canAllocate.ErrorDetail);

        var result = await _outboundService.AllocateAsync(order, cancellationToken);
        if (!result.IsSuccess || result.Data is null)
            return Problem(statusCode: 409, title: result.ErrorTitle, detail: result.ErrorDetail);

        return Ok(result.Data.ToResponse());
    }

    [HttpPost("{id:long}/ship")]
    [Authorize(Roles = ApplicationRoles.SupervisorOrAbove)]
    public async Task<ActionResult<OutboundOrderResponse>> Ship(long id, CancellationToken cancellationToken)
    {
        var order = await _outboundService.GetByIdAsync(id, cancellationToken);
        if (order is null)
            return NotFound();

        var canShip = _outboundService.ValidateCanShip(order);
        if (!canShip.IsSuccess)
            return Problem(statusCode: 409, title: canShip.ErrorTitle, detail: canShip.ErrorDetail);

        var result = await _outboundService.ShipAsync(order, cancellationToken);
        if (!result.IsSuccess || result.Data is null)
            return Problem(statusCode: 409, title: result.ErrorTitle, detail: result.ErrorDetail);

        return Ok(result.Data.ToResponse());
    }

    [HttpPost("{id:long}/complete")]
    [Authorize(Roles = ApplicationRoles.SupervisorOrAbove)]
    public async Task<ActionResult<OutboundOrderResponse>> Complete(long id, CancellationToken cancellationToken)
    {
        var order = await _outboundService.GetByIdAsync(id, cancellationToken);
        if (order is null)
            return NotFound();

        var canComplete = _outboundService.ValidateCanComplete(order);
        if (!canComplete.IsSuccess)
            return Problem(statusCode: 409, title: canComplete.ErrorTitle, detail: canComplete.ErrorDetail);

        var result = await _outboundService.CompleteAsync(order, cancellationToken);
        if (!result.IsSuccess || result.Data is null)
            return Problem(statusCode: 409, title: result.ErrorTitle, detail: result.ErrorDetail);

        return Ok(result.Data.ToResponse());
    }
}

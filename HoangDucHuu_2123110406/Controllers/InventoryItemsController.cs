using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class InventoryItemsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IInventoryValidationService _validationService;

    public InventoryItemsController(AppDbContext context, IInventoryValidationService validationService)
    {
        _context = context;
        _validationService = validationService;
    }

    [HttpGet]
    [Authorize(Roles = "Operator,Supervisor,Admin")]
    public async Task<ActionResult<PagedResult<InventoryItemResponse>>> GetAll([FromQuery] PagedQuery query, [FromQuery] int? warehouseId, [FromQuery] int? productId)
    {
        var source = _context.InventoryItems.AsNoTracking().AsQueryable();

        if (warehouseId.HasValue)
            source = source.Where(x => x.Location!.WarehouseId == warehouseId.Value);

        if (productId.HasValue)
            source = source.Where(x => x.ProductId == productId.Value);

        var totalCount = await source.CountAsync();
        var items = await source
            .OrderBy(x => x.Id)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(x => new InventoryItemResponse(x.Id, x.ProductId, x.LocationId, x.BatchId, x.Quantity, x.ReservedQuantity))
            .ToListAsync();

        return Ok(new PagedResult<InventoryItemResponse>(query.Page, query.PageSize, totalCount, items));
    }

    [HttpGet("{id:int}")]
    [Authorize(Roles = "Operator,Supervisor,Admin")]
    public async Task<ActionResult<InventoryItemResponse>> GetById(int id)
    {
        var item = await _context.InventoryItems
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id);

        return item is null
            ? NotFound()
            : Ok(new InventoryItemResponse(item.Id, item.ProductId, item.LocationId, item.BatchId, item.Quantity, item.ReservedQuantity));
    }

    [HttpPost]
    [Authorize(Roles = "Supervisor,Admin")]
    public async Task<ActionResult<InventoryItemResponse>> Create(InventoryItemCreateRequest input)
    {
        var validation = await _validationService.ValidateInventoryItemCreateAsync(input);
        if (!validation.IsValid)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = new InventoryItem
        {
            ProductId = input.ProductId,
            LocationId = input.LocationId,
            BatchId = input.BatchId,
            Quantity = input.Quantity,
            ReservedQuantity = input.ReservedQuantity
        };

        _context.InventoryItems.Add(entity);
        await _context.SaveChangesAsync();

        var result = new InventoryItemResponse(entity.Id, entity.ProductId, entity.LocationId, entity.BatchId, entity.Quantity, entity.ReservedQuantity);
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, result);
    }
}

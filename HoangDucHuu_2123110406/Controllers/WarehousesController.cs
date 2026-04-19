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
[Authorize(Roles = "Supervisor,Admin")]
public class WarehousesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IMasterEntityValidationService _masterValidation;

    public WarehousesController(AppDbContext context, IMasterEntityValidationService masterValidation)
    {
        _context = context;
        _masterValidation = masterValidation;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<WarehouseResponse>>> GetAll()
    {
        var warehouses = await _context.Warehouses
            .AsNoTracking()
            .OrderBy(x => x.Code)
            .Select(x => MapWarehouse(x))
            .ToListAsync();

        return Ok(warehouses);
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<WarehouseResponse>> GetById(int id)
    {
        var entity = await _context.Warehouses.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
        return entity is null ? NotFound() : Ok(MapWarehouse(entity));
    }

    [HttpPost]
    public async Task<ActionResult<WarehouseResponse>> Create(WarehouseCreateRequest input)
    {
        var validation = await _masterValidation.ValidateWarehouseCreateAsync(input);
        if (!validation.IsValid)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = new Warehouse
        {
            Code = input.Code.Trim(),
            Name = input.Name.Trim(),
            Address = string.IsNullOrWhiteSpace(input.Address) ? null : input.Address.Trim(),
            IsActive = input.IsActive
        };

        _context.Warehouses.Add(entity);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, MapWarehouse(entity));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<WarehouseResponse>> Update(int id, WarehouseUpdateRequest input)
    {
        var validation = await _masterValidation.ValidateWarehouseUpdateAsync(id, input);
        if (!validation.IsValid)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = await _context.Warehouses.FirstOrDefaultAsync(x => x.Id == id);
        if (entity is null)
            return NotFound();

        entity.Code = input.Code.Trim();
        entity.Name = input.Name.Trim();
        entity.Address = string.IsNullOrWhiteSpace(input.Address) ? null : input.Address.Trim();
        entity.IsActive = input.IsActive;

        await _context.SaveChangesAsync();
        return Ok(MapWarehouse(entity));
    }

    private static WarehouseResponse MapWarehouse(Warehouse warehouse)
        => new(warehouse.Id, warehouse.Code, warehouse.Name, warehouse.Address, warehouse.IsActive);
}

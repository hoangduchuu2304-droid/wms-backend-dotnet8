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
public class LocationsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IMasterEntityValidationService _masterValidation;

    public LocationsController(AppDbContext context, IMasterEntityValidationService masterValidation)
    {
        _context = context;
        _masterValidation = masterValidation;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<LocationResponse>>> GetAll()
    {
        var locations = await _context.Locations
            .AsNoTracking()
            .OrderBy(x => x.WarehouseId)
            .ThenBy(x => x.BinCode)
            .Select(x => MapLocation(x))
            .ToListAsync();

        return Ok(locations);
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<LocationResponse>> GetById(int id)
    {
        var entity = await _context.Locations.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
        return entity is null ? NotFound() : Ok(MapLocation(entity));
    }

    [HttpPost]
    public async Task<ActionResult<LocationResponse>> Create(LocationCreateRequest input)
    {
        var validation = await _masterValidation.ValidateLocationCreateAsync(input);
        if (!validation.IsValid)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = new Location
        {
            WarehouseId = input.WarehouseId,
            ZoneCode = input.ZoneCode.Trim(),
            AisleCode = input.AisleCode.Trim(),
            RackCode = input.RackCode.Trim(),
            LevelCode = input.LevelCode.Trim(),
            BinCode = input.BinCode.Trim(),
            IsBlocked = input.IsBlocked
        };

        _context.Locations.Add(entity);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, MapLocation(entity));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<LocationResponse>> Update(int id, LocationUpdateRequest input)
    {
        var validation = await _masterValidation.ValidateLocationUpdateAsync(id, input);
        if (!validation.IsValid)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = await _context.Locations.FirstOrDefaultAsync(x => x.Id == id);
        if (entity is null)
            return NotFound();

        entity.WarehouseId = input.WarehouseId;
        entity.ZoneCode = input.ZoneCode.Trim();
        entity.AisleCode = input.AisleCode.Trim();
        entity.RackCode = input.RackCode.Trim();
        entity.LevelCode = input.LevelCode.Trim();
        entity.BinCode = input.BinCode.Trim();
        entity.IsBlocked = input.IsBlocked;

        await _context.SaveChangesAsync();
        return Ok(MapLocation(entity));
    }

    private static LocationResponse MapLocation(Location location)
        => new(
            location.Id,
            location.WarehouseId,
            location.ZoneCode,
            location.AisleCode,
            location.RackCode,
            location.LevelCode,
            location.BinCode,
            location.IsBlocked);
}

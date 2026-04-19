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
public class BatchesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IMasterEntityValidationService _masterValidation;

    public BatchesController(AppDbContext context, IMasterEntityValidationService masterValidation)
    {
        _context = context;
        _masterValidation = masterValidation;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<BatchResponse>>> GetAll()
    {
        var batches = await _context.Batches
            .AsNoTracking()
            .OrderBy(x => x.ProductId)
            .ThenBy(x => x.BatchNumber)
            .Select(x => MapBatch(x))
            .ToListAsync();

        return Ok(batches);
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<BatchResponse>> GetById(int id)
    {
        var entity = await _context.Batches.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
        return entity is null ? NotFound() : Ok(MapBatch(entity));
    }

    [HttpPost]
    public async Task<ActionResult<BatchResponse>> Create(BatchCreateRequest input)
    {
        var validation = await _masterValidation.ValidateBatchCreateAsync(input);
        if (!validation.IsValid)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = new Batch
        {
            ProductId = input.ProductId,
            BatchNumber = input.BatchNumber.Trim(),
            ManufactureDate = input.ManufactureDate,
            ExpiryDate = input.ExpiryDate
        };

        _context.Batches.Add(entity);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, MapBatch(entity));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<BatchResponse>> Update(int id, BatchUpdateRequest input)
    {
        var validation = await _masterValidation.ValidateBatchUpdateAsync(id, input);
        if (!validation.IsValid)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = await _context.Batches.FirstOrDefaultAsync(x => x.Id == id);
        if (entity is null)
            return NotFound();

        entity.ProductId = input.ProductId;
        entity.BatchNumber = input.BatchNumber.Trim();
        entity.ManufactureDate = input.ManufactureDate;
        entity.ExpiryDate = input.ExpiryDate;

        await _context.SaveChangesAsync();
        return Ok(MapBatch(entity));
    }

    private static BatchResponse MapBatch(Batch batch)
        => new(batch.Id, batch.ProductId, batch.BatchNumber, batch.ManufactureDate, batch.ExpiryDate);
}

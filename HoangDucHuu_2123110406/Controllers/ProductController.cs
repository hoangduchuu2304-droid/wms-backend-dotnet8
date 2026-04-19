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
public class ProductController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IProductValidationService _validationService;

    public ProductController(AppDbContext context, IProductValidationService validationService)
    {
        _context = context;
        _validationService = validationService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<ProductResponse>>> GetAll()
    {
        var products = await _context.Products
            .AsNoTracking()
            .OrderBy(x => x.SkuCode)
            .Select(x => MapProduct(x))
            .ToListAsync();

        return Ok(products);
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<ProductResponse>> GetById(int id)
    {
        var product = await _context.Products
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id);

        if (product is null)
            return NotFound();

        return Ok(MapProduct(product));
    }

    [HttpPost]
    public async Task<ActionResult<ProductResponse>> Create(ProductCreateRequest input)
    {
        var validation = await _validationService.ValidateProductCreateAsync(input);
        if (!validation.IsValid)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = new Product
        {
            SkuCode = input.SkuCode.Trim(),
            Name = input.Name.Trim(),
            UnitOfMeasure = string.IsNullOrWhiteSpace(input.UnitOfMeasure) ? "PCS" : input.UnitOfMeasure.Trim(),
            IsActive = input.IsActive
        };

        _context.Products.Add(entity);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, MapProduct(entity));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ProductResponse>> Update(int id, ProductUpdateRequest input)
    {
        var validation = await _validationService.ValidateProductUpdateAsync(id, input);
        if (!validation.IsValid)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = await _context.Products.FirstOrDefaultAsync(x => x.Id == id);
        if (entity is null)
            return NotFound();

        var normalizedSkuCode = input.SkuCode.Trim();
        var hasMovement = await _context.InventoryItems.AnyAsync(x => x.ProductId == id)
            || await _context.Batches.AnyAsync(x => x.ProductId == id)
            || await _context.InboundOrderLines.AnyAsync(x => x.ProductId == id)
            || await _context.OutboundOrderLines.AnyAsync(x => x.ProductId == id)
            || await _context.TransferOrderLines.AnyAsync(x => x.ProductId == id);

        if (hasMovement && !string.Equals(entity.SkuCode, normalizedSkuCode, StringComparison.OrdinalIgnoreCase))
            return Problem(statusCode: 409, title: "Locked product", detail: "SkuCode cannot be changed after inventory movement exists.");

        entity.SkuCode = normalizedSkuCode;
        entity.Name = input.Name.Trim();
        entity.UnitOfMeasure = string.IsNullOrWhiteSpace(input.UnitOfMeasure) ? "PCS" : input.UnitOfMeasure.Trim();
        entity.IsActive = input.IsActive;

        await _context.SaveChangesAsync();
        return Ok(MapProduct(entity));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var validation = await _validationService.ValidateProductDeleteAsync(id);
        if (!validation.IsValid)
            return Problem(statusCode: 409, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = await _context.Products.FirstOrDefaultAsync(x => x.Id == id);
        if (entity is null)
            return NotFound();

        _context.Products.Remove(entity);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    private static ProductResponse MapProduct(Product product)
        => new(
            product.Id,
            product.SkuCode,
            product.Name,
            product.UnitOfMeasure,
            product.IsActive);
}

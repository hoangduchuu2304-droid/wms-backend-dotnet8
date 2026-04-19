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
public class AdjustmentDocumentsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IAdjustmentDocumentService _adjustmentService;
    private readonly IAuditLogService _auditLogService;

    public AdjustmentDocumentsController(AppDbContext context, IAdjustmentDocumentService adjustmentService, IAuditLogService auditLogService)
    {
        _context = context;
        _adjustmentService = adjustmentService;
        _auditLogService = auditLogService;
    }

    [HttpGet]
    [Authorize(Roles = "Operator,Supervisor,Admin")]
    public async Task<ActionResult<PagedResult<AdjustmentDocumentResponse>>> GetAll([FromQuery] PagedQuery query, [FromQuery] AdjustmentStatus? status, [FromQuery] int? warehouseId)
    {
        var source = _context.AdjustmentDocuments.Include(x => x.Lines).AsNoTracking().AsQueryable();

        if (status.HasValue)
            source = source.Where(x => x.Status == status.Value);

        if (warehouseId.HasValue)
            source = source.Where(x => x.WarehouseId == warehouseId.Value);

        var totalCount = await source.CountAsync();
        var items = await source
            .OrderByDescending(x => x.CreatedAt)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync();

        return Ok(new PagedResult<AdjustmentDocumentResponse>(
            query.Page,
            query.PageSize,
            totalCount,
            items.Select(MapAdjustment).ToList()));
    }

    [HttpPost]
    [Authorize(Roles = "Operator,Supervisor,Admin")]
    public async Task<ActionResult<AdjustmentDocumentResponse>> Create(AdjustmentDocumentCreateRequest input)
    {
        var validation = await _adjustmentService.ValidateCreateAsync(input);
        if (!validation.IsValid)
            return Problem(statusCode: 400, title: validation.ErrorTitle, detail: validation.ErrorDetail);

        var entity = new AdjustmentDocument
        {
            DocumentNumber = input.DocumentNumber,
            WarehouseId = input.WarehouseId,
            ReasonCodeId = input.ReasonCodeId,
            Status = AdjustmentStatus.Draft,
            CreatedBy = User.Identity?.Name ?? "system",
            Lines = input.Lines.Select(x => new AdjustmentLine
            {
                InventoryItemId = x.InventoryItemId,
                QuantityDelta = x.QuantityDelta
            }).ToList()
        };

        _context.AdjustmentDocuments.Add(entity);
        await _context.SaveChangesAsync();

        await _auditLogService.WriteAsync(new AuditLog
        {
            UserId = User.Identity?.Name,
            Action = "CreateAdjustmentDocument",
            EntityName = nameof(AdjustmentDocument),
            EntityId = entity.Id.ToString(),
            Details = entity.DocumentNumber
        });

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, MapAdjustment(entity));
    }

    [HttpGet("{id:long}")]
    [Authorize(Roles = "Operator,Supervisor,Admin")]
    public async Task<ActionResult<AdjustmentDocumentResponse>> GetById(long id)
    {
        var doc = await _context.AdjustmentDocuments
            .Include(x => x.Lines)
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id);

        return doc is null ? NotFound() : Ok(MapAdjustment(doc));
    }

    [HttpPost("{id:long}/approve")]
    [Authorize(Roles = "Supervisor,Admin")]
    public async Task<ActionResult<AdjustmentDocumentResponse>> Approve(long id)
    {
        var doc = await _context.AdjustmentDocuments.Include(x => x.Lines).FirstOrDefaultAsync(x => x.Id == id);
        if (doc is null)
            return NotFound();

        var canApprove = await _adjustmentService.ValidateCanApproveAsync(doc);
        if (!canApprove.IsValid)
            return Problem(statusCode: 409, title: canApprove.ErrorTitle, detail: canApprove.ErrorDetail);

        doc.Status = AdjustmentStatus.Approved;
        doc.ApprovedAt = DateTime.UtcNow;
        doc.ApprovedBy = User.Identity?.Name;
        await _context.SaveChangesAsync();

        await _auditLogService.WriteAsync(new AuditLog
        {
            UserId = User.Identity?.Name,
            Action = "ApproveAdjustmentDocument",
            EntityName = nameof(AdjustmentDocument),
            EntityId = doc.Id.ToString(),
            Details = doc.DocumentNumber
        });

        return Ok(MapAdjustment(doc));
    }

    [HttpPost("{id:long}/complete")]
    [Authorize(Roles = "Supervisor,Admin")]
    public async Task<ActionResult<AdjustmentDocumentResponse>> Complete(long id)
    {
        var doc = await _context.AdjustmentDocuments
            .Include(x => x.Lines)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (doc is null)
            return NotFound();

        var canComplete = await _adjustmentService.ValidateCanCompleteAsync(doc);
        if (!canComplete.IsValid)
            return Problem(statusCode: 409, title: canComplete.ErrorTitle, detail: canComplete.ErrorDetail);

        var strategy = _context.Database.CreateExecutionStrategy();

        return await strategy.ExecuteAsync(async () =>
        {
            await using var tx = await _context.Database.BeginTransactionAsync();

            try
            {
                foreach (var line in doc.Lines)
                {
                    var inventory = await _context.InventoryItems.FirstOrDefaultAsync(x => x.Id == line.InventoryItemId);
                    if (inventory is null)
                    {
                        await tx.RollbackAsync();
                        return Problem(statusCode: 400, title: "Invalid inventory", detail: $"Inventory item {line.InventoryItemId} does not exist.");
                    }

                    if (line.QuantityDelta < 0 && inventory.Quantity + line.QuantityDelta < 0)
                    {
                        await tx.RollbackAsync();
                        return Problem(statusCode: 409, title: "Negative inventory", detail: "Adjustment causes negative inventory.");
                    }

                    inventory.Quantity += line.QuantityDelta;

                    _context.StockTransactions.Add(new StockTransaction
                    {
                        InventoryItemId = inventory.Id,
                        TransactionType = StockTransactionType.Adjust,
                        QuantityChange = line.QuantityDelta,
                        Note = $"Adjustment {doc.DocumentNumber}"
                    });
                }

                doc.Status = AdjustmentStatus.Completed;
                doc.CompletedAt = DateTime.UtcNow;
                doc.CompletedBy = User.Identity?.Name;
                await _context.SaveChangesAsync();
                await tx.CommitAsync();

                await _auditLogService.WriteAsync(new AuditLog
                {
                    UserId = User.Identity?.Name,
                    Action = "CompleteAdjustmentDocument",
                    EntityName = nameof(AdjustmentDocument),
                    EntityId = doc.Id.ToString(),
                    Details = doc.DocumentNumber
                });

                return Ok(MapAdjustment(doc));
            }
            catch (DbUpdateConcurrencyException)
            {
                await tx.RollbackAsync();
                return Problem(statusCode: 409, title: "Concurrency conflict", detail: "The adjustment document or inventory was modified by another process.");
            }
            catch
            {
                await tx.RollbackAsync();
                throw;
            }
        });
    }

    private static AdjustmentDocumentResponse MapAdjustment(AdjustmentDocument x)
        => new(
            x.Id,
            x.DocumentNumber,
            x.WarehouseId,
            x.ReasonCodeId,
            x.Status,
            x.CreatedAt,
            x.Lines.Select(l => new AdjustmentLineResponse(l.Id, l.InventoryItemId, l.QuantityDelta)).ToList());
}

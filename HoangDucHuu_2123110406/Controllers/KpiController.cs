using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Supervisor,Admin")]
public class KpiController : ControllerBase
{
    private readonly AppDbContext _context;

    public KpiController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("inventory")]
    public async Task<ActionResult<InventoryKpiResponse>> GetInventoryKpis(CancellationToken cancellationToken)
    {
        var totalOnHand = await _context.InventoryItems.SumAsync(x => x.Quantity, cancellationToken);
        var totalReserved = await _context.InventoryItems.SumAsync(x => x.ReservedQuantity, cancellationToken);
        var expiringBatchCount = await _context.Batches.CountAsync(x => x.ExpiryDate.HasValue && x.ExpiryDate <= DateTime.UtcNow.AddDays(30), cancellationToken);
        var agingInventoryCount = await _context.InventoryItems.CountAsync(x => x.Quantity > 0 && x.StockTransactions.Any(t => t.TransactionType == StockTransactionType.Inbound && t.TransactionTime <= DateTime.UtcNow.AddDays(-30)), cancellationToken);

        var inboundCompleted = await _context.InboundOrders.Where(x => x.Status == InboundOrderStatus.Completed).ToListAsync(cancellationToken);
        var outboundCompleted = await _context.OutboundOrders.Where(x => x.Status == OutboundOrderStatus.Completed).ToListAsync(cancellationToken);

        var completedOrders = inboundCompleted.Count + outboundCompleted.Count;
        var totalOrders = await _context.InboundOrders.CountAsync(cancellationToken) + await _context.OutboundOrders.CountAsync(cancellationToken);
        var orderCompletionRate = totalOrders == 0 ? 0 : Math.Round((decimal)completedOrders / totalOrders * 100, 2);

        var inboundLeadTimes = inboundCompleted.Select(x => (x.UpdatedAt ?? x.CreatedAt) - x.CreatedAt).Select(x => x.TotalHours);
        var outboundLeadTimes = outboundCompleted.Select(x => (x.UpdatedAt ?? x.CreatedAt) - x.CreatedAt).Select(x => x.TotalHours);
        var allLeadTimes = inboundLeadTimes.Concat(outboundLeadTimes).ToList();
        var averageLeadTimeHours = allLeadTimes.Count == 0 ? 0 : Math.Round(allLeadTimes.Average(), 2);

        return Ok(new InventoryKpiResponse(totalOnHand, totalReserved, expiringBatchCount, agingInventoryCount, orderCompletionRate, averageLeadTimeHours));
    }
}

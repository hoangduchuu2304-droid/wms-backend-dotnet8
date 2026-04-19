using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Supervisor,Admin")]
public class StockTransactionsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IStockTransactionService _stockTransactionService;

    public StockTransactionsController(AppDbContext context, IStockTransactionService stockTransactionService)
    {
        _context = context;
        _stockTransactionService = stockTransactionService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<StockTransaction>>> GetAll()
        => Ok(await _context.StockTransactions.AsNoTracking().OrderByDescending(x => x.TransactionTime).ToListAsync());

    [HttpGet("{id:long}")]
    public async Task<ActionResult<StockTransaction>> GetById(long id)
    {
        var entity = await _context.StockTransactions.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
        return entity is null ? NotFound() : Ok(entity);
    }
}

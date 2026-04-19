using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Services;

public class IdempotencyService : IIdempotencyService
{
    private readonly AppDbContext _context;

    public IdempotencyService(AppDbContext context)
    {
        _context = context;
    }

    public Task<RequestIdempotency?> GetAsync(string key, string requestPath, string method, CancellationToken cancellationToken = default)
        => _context.RequestIdempotencies.AsNoTracking()
            .FirstOrDefaultAsync(x => x.Key == key && x.Path == requestPath && x.Method == method, cancellationToken);

    public async Task AddAsync(RequestIdempotency record, CancellationToken cancellationToken = default)
    {
        _context.RequestIdempotencies.Add(record);
        await _context.SaveChangesAsync(cancellationToken);
    }
}

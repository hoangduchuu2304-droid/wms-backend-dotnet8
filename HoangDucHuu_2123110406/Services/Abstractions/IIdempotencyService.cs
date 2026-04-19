using HoangDucHuu_2123110406.Models;

namespace HoangDucHuu_2123110406.Services.Abstractions;

public interface IIdempotencyService
{
    Task<RequestIdempotency?> GetAsync(string key, string requestPath, string method, CancellationToken cancellationToken = default);
    Task AddAsync(RequestIdempotency record, CancellationToken cancellationToken = default);
}

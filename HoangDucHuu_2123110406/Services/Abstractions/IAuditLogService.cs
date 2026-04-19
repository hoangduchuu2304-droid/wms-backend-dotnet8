using HoangDucHuu_2123110406.Models;

namespace HoangDucHuu_2123110406.Services.Abstractions;

public interface IAuditLogService
{
    Task WriteAsync(AuditLog log, CancellationToken cancellationToken = default);
}

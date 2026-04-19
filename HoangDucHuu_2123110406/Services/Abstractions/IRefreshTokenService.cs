using HoangDucHuu_2123110406.Models;

namespace HoangDucHuu_2123110406.Services.Abstractions;

public interface IRefreshTokenService
{
    Task<RefreshToken> CreateAsync(AppUser user, string? ipAddress, CancellationToken cancellationToken = default);
    Task<RefreshToken?> GetActiveTokenAsync(string token, CancellationToken cancellationToken = default);
    Task RevokeAsync(RefreshToken refreshToken, string? replacedByToken, CancellationToken cancellationToken = default);
    Task<bool> RevokeByTokenAsync(string token, CancellationToken cancellationToken = default);
}

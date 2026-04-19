using System.Security.Cryptography;
using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Services;

public class RefreshTokenService : IRefreshTokenService
{
    private readonly AppDbContext _context;

    public RefreshTokenService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<RefreshToken> CreateAsync(AppUser user, string? ipAddress, CancellationToken cancellationToken = default)
    {
        var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

        var activeTokens = await _context.Set<RefreshToken>()
            .Where(x => x.AppUserId == user.Id && x.RevokedAt == null && x.ExpiresAt > DateTime.UtcNow)
            .ToListAsync(cancellationToken);

        foreach (var activeToken in activeTokens)
        {
            activeToken.RevokedAt = DateTime.UtcNow;
        }

        var refreshToken = new RefreshToken
        {
            AppUserId = user.Id,
            Token = token,
            ExpiresAt = DateTime.UtcNow.AddDays(7),
            CreatedByIp = ipAddress
        };

        _context.Set<RefreshToken>().Add(refreshToken);
        await _context.SaveChangesAsync(cancellationToken);
        return refreshToken;
    }

    public async Task<RefreshToken?> GetActiveTokenAsync(string token, CancellationToken cancellationToken = default)
    {
        return await _context.Set<RefreshToken>()
            .Include(x => x.AppUser)
            .FirstOrDefaultAsync(x => x.Token == token && x.RevokedAt == null && x.ExpiresAt > DateTime.UtcNow, cancellationToken);
    }

    public async Task RevokeAsync(RefreshToken refreshToken, string? replacedByToken, CancellationToken cancellationToken = default)
    {
        refreshToken.RevokedAt = DateTime.UtcNow;
        refreshToken.ReplacedByToken = replacedByToken;
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<bool> RevokeByTokenAsync(string token, CancellationToken cancellationToken = default)
    {
        var refreshToken = await _context.Set<RefreshToken>()
            .FirstOrDefaultAsync(x => x.Token == token && x.RevokedAt == null, cancellationToken);

        if (refreshToken is null)
            return false;

        refreshToken.RevokedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}

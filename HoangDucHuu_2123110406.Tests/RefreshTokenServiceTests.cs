using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Tests;

public class RefreshTokenServiceTests
{
    [Fact]
    public async Task CreateAsync_ShouldRevokePreviousActiveTokens()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        var user = new AppUser
        {
            Id = 100,
            Username = "tester",
            PasswordHash = "hashed",
            Role = "Operator",
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };
        context.AppUsers.Add(user);
        await context.SaveChangesAsync();

        var service = new RefreshTokenService(context);

        var first = await service.CreateAsync(user, "127.0.0.1");
        var second = await service.CreateAsync(user, "127.0.0.1");

        Assert.NotEqual(first.Token, second.Token);

        var activeTokens = await context.RefreshTokens.CountAsync(x => x.AppUserId == user.Id && x.RevokedAt == null);
        Assert.Equal(1, activeTokens);
    }

    [Fact]
    public async Task RevokeByTokenAsync_ShouldReturnFalse_WhenTokenDoesNotExist()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        var service = new RefreshTokenService(context);

        var result = await service.RevokeByTokenAsync("missing-token");

        Assert.False(result);
    }
}

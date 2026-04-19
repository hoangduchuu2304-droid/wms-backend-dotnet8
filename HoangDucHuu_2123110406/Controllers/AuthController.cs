using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace HoangDucHuu_2123110406.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly IConfiguration _configuration;
    private readonly AppDbContext _context;
    private readonly IPasswordHasher<AppUser> _passwordHasher;
    private readonly IRefreshTokenService _refreshTokenService;

    public AuthController(IConfiguration configuration, AppDbContext context, IPasswordHasher<AppUser> passwordHasher, IRefreshTokenService refreshTokenService)
    {
        _configuration = configuration;
        _context = context;
        _passwordHasher = passwordHasher;
        _refreshTokenService = refreshTokenService;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthLoginResponse>> Login(AuthLoginRequest request, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
            return Problem(statusCode: 400, title: "Invalid request", detail: "Username and password are required.");

        var normalizedUsername = request.Username.Trim().ToLowerInvariant();
        var user = await _context.AppUsers
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Username == normalizedUsername, cancellationToken);

        if (user is null || !user.IsActive)
            return Problem(statusCode: 401, title: "Authentication failed", detail: "Invalid username or password.");

        var passwordVerification = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (passwordVerification == PasswordVerificationResult.Failed)
            return Problem(statusCode: 401, title: "Authentication failed", detail: "Invalid username or password.");

        var expiresAt = DateTime.UtcNow.AddMinutes(GetAccessTokenMinutes());
        var accessToken = BuildAccessToken(user, expiresAt);
        var refreshToken = await _refreshTokenService.CreateAsync(user, HttpContext.Connection.RemoteIpAddress?.ToString(), cancellationToken);

        return Ok(new AuthLoginResponse(accessToken, refreshToken.Token, user.Role, expiresAt));
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthLoginResponse>> Refresh(RefreshTokenRequest request, CancellationToken cancellationToken)
    {
        var existingRefreshToken = await _refreshTokenService.GetActiveTokenAsync(request.RefreshToken, cancellationToken);
        if (existingRefreshToken?.AppUser is null || !existingRefreshToken.AppUser.IsActive)
            return Problem(statusCode: 401, title: "Refresh token invalid", detail: "Refresh token is invalid or expired.");

        var user = existingRefreshToken.AppUser;
        var expiresAt = DateTime.UtcNow.AddMinutes(GetAccessTokenMinutes());
        var accessToken = BuildAccessToken(user, expiresAt);
        var newRefreshToken = await _refreshTokenService.CreateAsync(user, HttpContext.Connection.RemoteIpAddress?.ToString(), cancellationToken);
        await _refreshTokenService.RevokeAsync(existingRefreshToken, newRefreshToken.Token, cancellationToken);

        return Ok(new AuthLoginResponse(accessToken, newRefreshToken.Token, user.Role, expiresAt));
    }

    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout(LogoutRequest request, CancellationToken cancellationToken)
    {
        var revoked = await _refreshTokenService.RevokeByTokenAsync(request.RefreshToken, cancellationToken);
        if (!revoked)
            return Problem(statusCode: 404, title: "Refresh token not found", detail: "Refresh token is invalid or already revoked.");

        return NoContent();
    }

    private int GetAccessTokenMinutes()
    {
        var jwtSection = _configuration.GetSection("Jwt");
        return int.TryParse(jwtSection["AccessTokenMinutes"], out var mins) ? mins : 120;
    }

    private string BuildAccessToken(AppUser user, DateTime expiresAt)
    {
        var jwtSection = _configuration.GetSection("Jwt");
        var issuer = jwtSection["Issuer"] ?? "HuuWms";
        var audience = jwtSection["Audience"] ?? "HuuWmsUsers";
        var key = jwtSection["Key"];
        if (string.IsNullOrWhiteSpace(key) || key.Length < 32)
            throw new InvalidOperationException("JWT key must be configured with at least 32 characters.");

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Username),
            new(ClaimTypes.Name, user.Username),
            new(ClaimTypes.Role, user.Role)
        };

        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: expiresAt,
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

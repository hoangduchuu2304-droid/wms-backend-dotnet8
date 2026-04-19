using HoangDucHuu_2123110406.Constants;
using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = ApplicationRoles.Admin)]
public class UsersController : ControllerBase
{
    private static readonly HashSet<string> AllowedRoles = new(ApplicationRoles.All, StringComparer.OrdinalIgnoreCase);

    private readonly AppDbContext _context;
    private readonly IPasswordHasher<AppUser> _passwordHasher;

    public UsersController(AppDbContext context, IPasswordHasher<AppUser> passwordHasher)
    {
        _context = context;
        _passwordHasher = passwordHasher;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<UserResponse>>> GetAll(CancellationToken cancellationToken)
    {
        var users = await _context.AppUsers
            .AsNoTracking()
            .OrderBy(x => x.Username)
            .Select(x => new UserResponse(x.Id, x.Username, x.Role, x.IsActive, x.CreatedAt))
            .ToListAsync(cancellationToken);

        return Ok(users);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<UserResponse>> GetById(int id, CancellationToken cancellationToken)
    {
        var user = await _context.AppUsers
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

        if (user is null)
            return NotFound();

        return Ok(new UserResponse(user.Id, user.Username, user.Role, user.IsActive, user.CreatedAt));
    }

    [HttpPost]
    public async Task<ActionResult<UserResponse>> Create(UserCreateRequest request, CancellationToken cancellationToken)
    {
        var normalizedUsername = request.Username.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(normalizedUsername))
            return Problem(statusCode: 400, title: "Invalid username", detail: "Username is required.");

        var normalizedRole = NormalizeRole(request.Role);
        if (normalizedRole is null)
            return Problem(statusCode: 400, title: "Invalid role", detail: "Role must be Admin, Supervisor, or Operator.");

        var exists = await _context.AppUsers.AsNoTracking().AnyAsync(x => x.Username == normalizedUsername, cancellationToken);
        if (exists)
            return Problem(statusCode: 409, title: "Duplicate user", detail: "Username already exists.");

        var user = new AppUser
        {
            Username = normalizedUsername,
            Role = normalizedRole,
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };
        user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

        _context.AppUsers.Add(user);
        await _context.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetById), new { id = user.Id }, new UserResponse(user.Id, user.Username, user.Role, user.IsActive, user.CreatedAt));
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<UserResponse>> Update(int id, UserUpdateRequest request, CancellationToken cancellationToken)
    {
        var user = await _context.AppUsers.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (user is null)
            return NotFound();

        var normalizedRole = NormalizeRole(request.Role);
        if (normalizedRole is null)
            return Problem(statusCode: 400, title: "Invalid role", detail: "Role must be Admin, Supervisor, or Operator.");

        user.Role = normalizedRole;
        user.IsActive = request.IsActive;
        await _context.SaveChangesAsync(cancellationToken);

        return Ok(new UserResponse(user.Id, user.Username, user.Role, user.IsActive, user.CreatedAt));
    }

    [HttpPost("{id:int}/change-password")]
    public async Task<IActionResult> ChangePassword(int id, UserChangePasswordRequest request, CancellationToken cancellationToken)
    {
        var user = await _context.AppUsers.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
        if (user is null)
            return NotFound();

        var normalizedPassword = request.NewPassword?.Trim();
        if (string.IsNullOrWhiteSpace(normalizedPassword) || normalizedPassword.Length < 6)
            return Problem(statusCode: 400, title: "Invalid password", detail: "New password must contain at least 6 characters.");

        user.PasswordHash = _passwordHasher.HashPassword(user, normalizedPassword);
        await _context.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    private static string? NormalizeRole(string? role)
    {
        if (string.IsNullOrWhiteSpace(role))
            return null;

        var trimmedRole = role.Trim();
        var matchedRole = AllowedRoles.FirstOrDefault(x => x.Equals(trimmedRole, StringComparison.OrdinalIgnoreCase));
        return matchedRole;
    }
}

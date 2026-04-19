using HoangDucHuu_2123110406.Controllers;
using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Tests;

public class UsersControllerTests
{
    [Fact]
    public async Task Create_ShouldReturnProblem_WhenRoleIsInvalid()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        var passwordHasher = new PasswordHasher<AppUser>();
        var controller = new UsersController(context, passwordHasher);

        var request = new UserCreateRequest
        {
            Username = "tester",
            Password = "123456",
            Role = "Manager",
            IsActive = true
        };

        var result = await controller.Create(request, CancellationToken.None);

        var problemResult = Assert.IsType<ObjectResult>(result.Result);
        Assert.Equal(400, problemResult.StatusCode);
    }
}

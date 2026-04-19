using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Tests;

public class ProductValidationServiceTests
{
    [Fact]
    public async Task ValidateProductCreateAsync_ShouldFail_WhenSkuAlreadyExists()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        context.Products.Add(new Product
        {
            SkuCode = "SKU-001",
            Name = "Existing product",
            UnitOfMeasure = "PCS",
            IsActive = true
        });
        await context.SaveChangesAsync();

        var service = new ProductValidationService(context);
        var request = new ProductCreateRequest
        {
            SkuCode = "SKU-001",
            Name = "New product",
            UnitOfMeasure = "PCS",
            IsActive = true
        };

        var result = await service.ValidateProductCreateAsync(request);

        Assert.False(result.IsValid);
        Assert.Equal("Duplicate sku", result.ErrorTitle);
    }
}

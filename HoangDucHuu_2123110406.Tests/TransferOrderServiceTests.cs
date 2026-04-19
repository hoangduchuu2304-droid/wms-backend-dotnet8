using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace HoangDucHuu_2123110406.Tests;

public class TransferOrderServiceTests
{
    [Fact]
    public async Task ValidateCreateAsync_ShouldFail_WhenDuplicateProductLinesExist()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        context.Warehouses.AddRange(
            new Warehouse { Id = 1, Code = "WH1", Name = "Main" },
            new Warehouse { Id = 2, Code = "WH2", Name = "Second" });
        context.Products.Add(new Product { Id = 1, SkuCode = "SKU-001", Name = "P1", UnitOfMeasure = "PCS", IsActive = true });
        await context.SaveChangesAsync();

        var auditLogService = new Mock<IAuditLogService>();
        var service = new TransferOrderService(context, auditLogService.Object);

        var request = new TransferOrderCreateRequest
        {
            OrderNumber = "TR-001",
            FromWarehouseId = 1,
            ToWarehouseId = 2,
            Lines =
            [
                new TransferOrderLineCreateRequest { ProductId = 1, Quantity = 1 },
                new TransferOrderLineCreateRequest { ProductId = 1, Quantity = 2 }
            ]
        };

        var result = await service.ValidateCreateAsync(request);

        Assert.False(result.IsSuccess);
        Assert.Equal("Duplicate line", result.ErrorTitle);
    }
}

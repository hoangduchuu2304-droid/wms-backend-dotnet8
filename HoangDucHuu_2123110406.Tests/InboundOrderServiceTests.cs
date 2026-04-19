using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace HoangDucHuu_2123110406.Tests;

public class InboundOrderServiceTests
{
    [Fact]
    public async Task ValidateCreateAsync_ShouldFail_WhenDuplicateOrderNumberExists()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        context.Warehouses.Add(new Warehouse { Id = 1, Code = "WH1", Name = "Main" });
        context.Products.Add(new Product { Id = 1, SkuCode = "SKU-001", Name = "P1", UnitOfMeasure = "PCS", IsActive = true });
        context.InboundOrders.Add(new InboundOrder { OrderNumber = "IB-001", WarehouseId = 1, Status = InboundOrderStatus.Draft });
        await context.SaveChangesAsync();

        var auditLogService = new Mock<IAuditLogService>();
        var service = new InboundOrderService(context, auditLogService.Object);

        var request = new InboundOrderCreateRequest
        {
            OrderNumber = "IB-001",
            WarehouseId = 1,
            Lines = [new InboundOrderLineCreateRequest { ProductId = 1, OrderedQty = 1 }]
        };

        var result = await service.ValidateCreateAsync(request);

        Assert.False(result.IsSuccess);
        Assert.Equal("Duplicate order number", result.ErrorTitle);
    }

    [Fact]
    public async Task ValidateCreateAsync_ShouldFail_WhenDuplicateLinesExist()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        context.Warehouses.Add(new Warehouse { Id = 1, Code = "WH1", Name = "Main" });
        context.Products.Add(new Product { Id = 1, SkuCode = "SKU-001", Name = "P1", UnitOfMeasure = "PCS", IsActive = true });
        await context.SaveChangesAsync();

        var auditLogService = new Mock<IAuditLogService>();
        var service = new InboundOrderService(context, auditLogService.Object);

        var request = new InboundOrderCreateRequest
        {
            OrderNumber = "IB-002",
            WarehouseId = 1,
            Lines =
            [
                new InboundOrderLineCreateRequest { ProductId = 1, OrderedQty = 1, BatchId = null, Condition = InventoryCondition.Available },
                new InboundOrderLineCreateRequest { ProductId = 1, OrderedQty = 2, BatchId = null, Condition = InventoryCondition.Available }
            ]
        };

        var result = await service.ValidateCreateAsync(request);

        Assert.False(result.IsSuccess);
        Assert.Equal("Duplicate line", result.ErrorTitle);
    }
}

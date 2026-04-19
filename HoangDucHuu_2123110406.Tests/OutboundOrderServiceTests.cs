using HoangDucHuu_2123110406.Data;
using HoangDucHuu_2123110406.DTOs;
using HoangDucHuu_2123110406.Models;
using HoangDucHuu_2123110406.Services;
using HoangDucHuu_2123110406.Services.Abstractions;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Moq;

namespace HoangDucHuu_2123110406.Tests;

public class OutboundOrderServiceTests
{
    [Fact]
    public void ValidateCanAllocate_ShouldReturnFalse_WhenStatusIsNotConfirmed()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        using var context = new AppDbContext(options);
        var auditLogService = new Mock<IAuditLogService>();
        var service = new OutboundOrderService(context, auditLogService.Object);

        var order = new OutboundOrder
        {
            Status = OutboundOrderStatus.Draft,
            OrderNumber = "OB-001"
        };

        var result = service.ValidateCanAllocate(order);

        Assert.False(result.IsSuccess);
        Assert.Equal("Invalid state", result.ErrorTitle);
    }

    [Fact]
    public async Task ValidateCreateAsync_ShouldFail_WhenDuplicateOrderNumberExists()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        context.Warehouses.Add(new Warehouse { Id = 1, Code = "WH1", Name = "Main" });
        context.Products.Add(new Product { Id = 1, SkuCode = "SKU-001", Name = "P1", UnitOfMeasure = "PCS", IsActive = true });
        context.OutboundOrders.Add(new OutboundOrder { OrderNumber = "OB-001", WarehouseId = 1, Status = OutboundOrderStatus.Draft });
        await context.SaveChangesAsync();

        var auditLogService = new Mock<IAuditLogService>();
        var service = new OutboundOrderService(context, auditLogService.Object);

        var request = new OutboundOrderCreateRequest
        {
            OrderNumber = "OB-001",
            WarehouseId = 1,
            Lines = [new OutboundOrderLineCreateRequest { ProductId = 1, RequestedQty = 2 }]
        };

        var result = await service.ValidateCreateAsync(request);

        Assert.False(result.IsSuccess);
        Assert.Equal("Duplicate order number", result.ErrorTitle);
    }

    [Fact]
    public async Task ValidateCreateAsync_ShouldFail_WhenDuplicateProductLinesExist()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new AppDbContext(options);
        context.Warehouses.Add(new Warehouse { Id = 1, Code = "WH1", Name = "Main" });
        context.Products.AddRange(
            new Product { Id = 1, SkuCode = "SKU-001", Name = "P1", UnitOfMeasure = "PCS", IsActive = true },
            new Product { Id = 2, SkuCode = "SKU-002", Name = "P2", UnitOfMeasure = "PCS", IsActive = true });
        await context.SaveChangesAsync();

        var auditLogService = new Mock<IAuditLogService>();
        var service = new OutboundOrderService(context, auditLogService.Object);

        var request = new OutboundOrderCreateRequest
        {
            OrderNumber = "OB-002",
            WarehouseId = 1,
            Lines =
            [
                new OutboundOrderLineCreateRequest { ProductId = 1, RequestedQty = 2 },
                new OutboundOrderLineCreateRequest { ProductId = 1, RequestedQty = 3 }
            ]
        };

        var result = await service.ValidateCreateAsync(request);

        Assert.False(result.IsSuccess);
        Assert.Equal("Duplicate line", result.ErrorTitle);
    }

    [Fact]
    public async Task AllocateAsync_ShouldFail_WhenInventoryIsInsufficient()
    {
        await using var connection = new SqliteConnection("DataSource=:memory:");
        await connection.OpenAsync();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(connection)
            .Options;

        await using var context = new AppDbContext(options);
        await context.Database.EnsureCreatedAsync();

        var warehouse = new Warehouse { Id = 1, Code = "WH1", Name = "Main" };
        var location = new Location
        {
            Id = 1,
            WarehouseId = 1,
            ZoneCode = "Z1",
            AisleCode = "A1",
            RackCode = "R1",
            LevelCode = "L1",
            BinCode = "B1",
            IsBlocked = false
        };
        var product = new Product { Id = 1, SkuCode = "SKU-001", Name = "P1", UnitOfMeasure = "PCS", IsActive = true };
        var inventory = new InventoryItem { Id = 1, ProductId = 1, LocationId = 1, Quantity = 2, ReservedQuantity = 0 };
        var order = new OutboundOrder
        {
            Id = 1,
            OrderNumber = "OB-003",
            WarehouseId = 1,
            Status = OutboundOrderStatus.Confirmed,
            Lines =
            [
                new OutboundOrderLine { Id = 1, ProductId = 1, RequestedQty = 5, AllocatedQty = 0, PickedQty = 0, ShippedQty = 0 }
            ]
        };

        context.Warehouses.Add(warehouse);
        context.Locations.Add(location);
        context.Products.Add(product);
        context.InventoryItems.Add(inventory);
        context.OutboundOrders.Add(order);
        await context.SaveChangesAsync();

        var auditLogService = new Mock<IAuditLogService>();
        var service = new OutboundOrderService(context, auditLogService.Object);

        var dbOrder = await service.GetByIdAsync(1);
        Assert.NotNull(dbOrder);

        var result = await service.AllocateAsync(dbOrder!);

        Assert.False(result.IsSuccess);
        Assert.Equal("Insufficient inventory", result.ErrorTitle);
    }

    [Fact]
    public async Task ShipAsync_ShouldFail_WhenNoActiveReservationExists()
    {
        await using var connection = new SqliteConnection("DataSource=:memory:");
        await connection.OpenAsync();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(connection)
            .Options;

        await using var context = new AppDbContext(options);
        await context.Database.EnsureCreatedAsync();

        var warehouse = new Warehouse { Id = 1, Code = "WH1", Name = "Main" };
        var product = new Product { Id = 1, SkuCode = "SKU-001", Name = "P1", UnitOfMeasure = "PCS", IsActive = true };
        var order = new OutboundOrder
        {
            Id = 1,
            OrderNumber = "OB-004",
            WarehouseId = 1,
            Status = OutboundOrderStatus.Allocated,
            Lines =
            [
                new OutboundOrderLine { Id = 1, ProductId = 1, RequestedQty = 1, AllocatedQty = 1, PickedQty = 0, ShippedQty = 0, Reservations = [] }
            ]
        };

        context.Warehouses.Add(warehouse);
        context.Products.Add(product);
        context.OutboundOrders.Add(order);
        await context.SaveChangesAsync();

        var auditLogService = new Mock<IAuditLogService>();
        var service = new OutboundOrderService(context, auditLogService.Object);

        var dbOrder = await service.GetByIdAsync(1);
        Assert.NotNull(dbOrder);

        var result = await service.ShipAsync(dbOrder!);

        Assert.False(result.IsSuccess);
        Assert.Equal("No reservation", result.ErrorTitle);
    }
}

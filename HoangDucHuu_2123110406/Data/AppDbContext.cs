using HoangDucHuu_2123110406.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace HoangDucHuu_2123110406.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Product> Products => Set<Product>();
    public DbSet<Warehouse> Warehouses => Set<Warehouse>();
    public DbSet<Location> Locations => Set<Location>();
    public DbSet<Batch> Batches => Set<Batch>();
    public DbSet<InventoryItem> InventoryItems => Set<InventoryItem>();
    public DbSet<StockTransaction> StockTransactions => Set<StockTransaction>();
    public DbSet<AppUser> AppUsers => Set<AppUser>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    public DbSet<Partner> Partners => Set<Partner>();
    public DbSet<ReasonCode> ReasonCodes => Set<ReasonCode>();

    public DbSet<InboundOrder> InboundOrders => Set<InboundOrder>();
    public DbSet<InboundOrderLine> InboundOrderLines => Set<InboundOrderLine>();

    public DbSet<OutboundOrder> OutboundOrders => Set<OutboundOrder>();
    public DbSet<OutboundOrderLine> OutboundOrderLines => Set<OutboundOrderLine>();
    public DbSet<InventoryReservation> InventoryReservations => Set<InventoryReservation>();

    public DbSet<TransferOrder> TransferOrders => Set<TransferOrder>();
    public DbSet<TransferOrderLine> TransferOrderLines => Set<TransferOrderLine>();

    public DbSet<AdjustmentDocument> AdjustmentDocuments => Set<AdjustmentDocument>();
    public DbSet<AdjustmentLine> AdjustmentLines => Set<AdjustmentLine>();
    public DbSet<RequestIdempotency> RequestIdempotencies => Set<RequestIdempotency>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        var passwordHasher = new PasswordHasher<AppUser>();
        var operatorUser = new AppUser
        {
            Id = 1,
            Username = "operator",
            Role = "Operator",
            IsActive = true,
            CreatedAt = new DateTime(2026, 4, 18, 0, 0, 0, DateTimeKind.Utc)
        };
        operatorUser.PasswordHash = passwordHasher.HashPassword(operatorUser, "123456");

        var supervisorUser = new AppUser
        {
            Id = 2,
            Username = "supervisor",
            Role = "Supervisor",
            IsActive = true,
            CreatedAt = new DateTime(2026, 4, 18, 0, 0, 0, DateTimeKind.Utc)
        };
        supervisorUser.PasswordHash = passwordHasher.HashPassword(supervisorUser, "123456");

        var adminUser = new AppUser
        {
            Id = 3,
            Username = "admin",
            Role = "Admin",
            IsActive = true,
            CreatedAt = new DateTime(2026, 4, 18, 0, 0, 0, DateTimeKind.Utc)
        };
        adminUser.PasswordHash = passwordHasher.HashPassword(adminUser, "123456");

        modelBuilder.Entity<Product>().HasIndex(x => x.SkuCode).IsUnique();
        modelBuilder.Entity<Warehouse>().HasIndex(x => x.Code).IsUnique();
        modelBuilder.Entity<Location>().HasIndex(x => new { x.WarehouseId, x.BinCode }).IsUnique();
        modelBuilder.Entity<Batch>().HasIndex(x => new { x.ProductId, x.BatchNumber }).IsUnique();
        modelBuilder.Entity<InventoryItem>().HasIndex(x => new { x.ProductId, x.LocationId, x.BatchId }).IsUnique();

        modelBuilder.Entity<AppUser>().HasIndex(x => x.Username).IsUnique();
        modelBuilder.Entity<RefreshToken>().HasIndex(x => x.Token).IsUnique();
        modelBuilder.Entity<Partner>().HasIndex(x => x.Code).IsUnique();
        modelBuilder.Entity<ReasonCode>().HasIndex(x => x.Code).IsUnique();

        modelBuilder.Entity<InboundOrder>().HasIndex(x => x.OrderNumber).IsUnique();
        modelBuilder.Entity<OutboundOrder>().HasIndex(x => x.OrderNumber).IsUnique();
        modelBuilder.Entity<TransferOrder>().HasIndex(x => x.OrderNumber).IsUnique();
        modelBuilder.Entity<AdjustmentDocument>().HasIndex(x => x.DocumentNumber).IsUnique();
        modelBuilder.Entity<RequestIdempotency>().HasIndex(x => new { x.Key, x.Path, x.Method }).IsUnique();
        modelBuilder.Entity<AuditLog>().HasIndex(x => x.Timestamp);

        modelBuilder.Entity<InventoryReservation>()
            .HasIndex(x => new { x.InventoryItemId, x.OutboundOrderLineId, x.Status });

        modelBuilder.Entity<InventoryItem>().Property(x => x.Quantity).HasPrecision(18, 3);
        modelBuilder.Entity<InventoryItem>().Property(x => x.ReservedQuantity).HasPrecision(18, 3);
        modelBuilder.Entity<InventoryItem>().Property(x => x.RowVersion).IsRowVersion();
        modelBuilder.Entity<StockTransaction>().Property(x => x.QuantityChange).HasPrecision(18, 3);

        modelBuilder.Entity<InboundOrderLine>().Property(x => x.OrderedQty).HasPrecision(18, 3);
        modelBuilder.Entity<InboundOrderLine>().Property(x => x.ReceivedQty).HasPrecision(18, 3);

        modelBuilder.Entity<OutboundOrderLine>().Property(x => x.RequestedQty).HasPrecision(18, 3);
        modelBuilder.Entity<OutboundOrderLine>().Property(x => x.AllocatedQty).HasPrecision(18, 3);
        modelBuilder.Entity<OutboundOrderLine>().Property(x => x.PickedQty).HasPrecision(18, 3);
        modelBuilder.Entity<OutboundOrderLine>().Property(x => x.ShippedQty).HasPrecision(18, 3);

        modelBuilder.Entity<InventoryReservation>().Property(x => x.Quantity).HasPrecision(18, 3);
        modelBuilder.Entity<TransferOrderLine>().Property(x => x.Quantity).HasPrecision(18, 3);
        modelBuilder.Entity<AdjustmentLine>().Property(x => x.QuantityDelta).HasPrecision(18, 3);

        modelBuilder.Entity<InventoryItem>()
            .HasOne(x => x.Batch)
            .WithMany(x => x.InventoryItems)
            .HasForeignKey(x => x.BatchId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<InventoryItem>()
            .HasOne(x => x.Location)
            .WithMany(x => x.InventoryItems)
            .HasForeignKey(x => x.LocationId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<InventoryItem>()
            .HasOne(x => x.Product)
            .WithMany(x => x.InventoryItems)
            .HasForeignKey(x => x.ProductId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<StockTransaction>()
            .HasOne(x => x.InventoryItem)
            .WithMany(x => x.StockTransactions)
            .HasForeignKey(x => x.InventoryItemId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<InboundOrderLine>()
            .HasOne(x => x.InboundOrder)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.InboundOrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<OutboundOrderLine>()
            .HasOne(x => x.OutboundOrder)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.OutboundOrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<TransferOrder>()
            .HasOne(x => x.FromWarehouse)
            .WithMany()
            .HasForeignKey(x => x.FromWarehouseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<TransferOrder>()
            .HasOne(x => x.ToWarehouse)
            .WithMany()
            .HasForeignKey(x => x.ToWarehouseId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<TransferOrderLine>()
            .HasOne(x => x.TransferOrder)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.TransferOrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<AdjustmentLine>()
            .HasOne(x => x.AdjustmentDocument)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.AdjustmentDocumentId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<AdjustmentLine>()
            .HasOne(x => x.InventoryItem)
            .WithMany()
            .HasForeignKey(x => x.InventoryItemId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<InventoryReservation>()
            .HasOne(x => x.InventoryItem)
            .WithMany()
            .HasForeignKey(x => x.InventoryItemId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<InventoryReservation>()
            .HasOne(x => x.OutboundOrderLine)
            .WithMany(x => x.Reservations)
            .HasForeignKey(x => x.OutboundOrderLineId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<RefreshToken>()
            .HasOne(x => x.AppUser)
            .WithMany(x => x.RefreshTokens)
            .HasForeignKey(x => x.AppUserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<AppUser>().HasData(operatorUser, supervisorUser, adminUser);
    }
}

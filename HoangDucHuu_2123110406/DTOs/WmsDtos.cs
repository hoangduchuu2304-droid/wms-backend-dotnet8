using System.ComponentModel.DataAnnotations;
using HoangDucHuu_2123110406.Constants;
using HoangDucHuu_2123110406.Models;

namespace HoangDucHuu_2123110406.DTOs;

public class PagedQuery
{
    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 200)]
    public int PageSize { get; set; } = 20;
}

public record PagedResult<T>(
    int Page,
    int PageSize,
    int TotalCount,
    IReadOnlyList<T> Items);

public class InboundOrderCreateRequest
{
    [Required]
    [StringLength(30)]
    public string OrderNumber { get; set; } = string.Empty;

    [Required]
    public int WarehouseId { get; set; }

    public int? PartnerId { get; set; }
    public DateTime? ExpectedDate { get; set; }

    [Required]
    [MinLength(1)]
    public List<InboundOrderLineCreateRequest> Lines { get; set; } = new();
}

public class InboundOrderLineCreateRequest
{
    [Required]
    public int ProductId { get; set; }

    [Range(0.001, double.MaxValue)]
    public decimal OrderedQty { get; set; }

    public int? BatchId { get; set; }
    public InventoryCondition Condition { get; set; } = InventoryCondition.Available;
}

public class OutboundOrderCreateRequest
{
    [Required]
    [StringLength(30)]
    public string OrderNumber { get; set; } = string.Empty;

    [Required]
    public int WarehouseId { get; set; }

    public int? PartnerId { get; set; }
    public DateTime? RequiredShipDate { get; set; }

    [Required]
    [MinLength(1)]
    public List<OutboundOrderLineCreateRequest> Lines { get; set; } = new();
}

public class OutboundOrderLineCreateRequest
{
    [Required]
    public int ProductId { get; set; }

    [Range(0.001, double.MaxValue)]
    public decimal RequestedQty { get; set; }
}

public class TransferOrderCreateRequest
{
    [Required]
    [StringLength(30)]
    public string OrderNumber { get; set; } = string.Empty;

    [Required]
    public int FromWarehouseId { get; set; }

    [Required]
    public int ToWarehouseId { get; set; }

    [Required]
    [MinLength(1)]
    public List<TransferOrderLineCreateRequest> Lines { get; set; } = new();
}

public class TransferOrderLineCreateRequest
{
    [Required]
    public int ProductId { get; set; }

    [Range(0.001, double.MaxValue)]
    public decimal Quantity { get; set; }
}

public class AdjustmentDocumentCreateRequest
{
    [Required]
    [StringLength(30)]
    public string DocumentNumber { get; set; } = string.Empty;

    [Required]
    public int WarehouseId { get; set; }

    public int? ReasonCodeId { get; set; }

    [Required]
    [MinLength(1)]
    public List<AdjustmentLineCreateRequest> Lines { get; set; } = new();
}

public class AdjustmentLineCreateRequest
{
    [Required]
    public int InventoryItemId { get; set; }

    [Range(typeof(decimal), "-999999999", "999999999")]
    public decimal QuantityDelta { get; set; }
}

public class InventoryItemCreateRequest
{
    [Required]
    public int ProductId { get; set; }

    [Required]
    public int LocationId { get; set; }

    public int? BatchId { get; set; }

    [Range(0, double.MaxValue)]
    public decimal Quantity { get; set; }

    [Range(0, double.MaxValue)]
    public decimal ReservedQuantity { get; set; }
}

public class ProductCreateRequest
{
    [Required]
    [StringLength(50)]
    public string SkuCode { get; set; } = string.Empty;

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(20)]
    public string UnitOfMeasure { get; set; } = "PCS";

    public bool IsActive { get; set; } = true;
}

public class ProductUpdateRequest
{
    [Required]
    [StringLength(50)]
    public string SkuCode { get; set; } = string.Empty;

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(20)]
    public string UnitOfMeasure { get; set; } = "PCS";

    public bool IsActive { get; set; } = true;
}

public class WarehouseCreateRequest
{
    [Required]
    [StringLength(30)]
    public string Code { get; set; } = string.Empty;

    [Required]
    [StringLength(150)]
    public string Name { get; set; } = string.Empty;

    [StringLength(300)]
    public string? Address { get; set; }

    public bool IsActive { get; set; } = true;
}

public class WarehouseUpdateRequest
{
    [Required]
    [StringLength(30)]
    public string Code { get; set; } = string.Empty;

    [Required]
    [StringLength(150)]
    public string Name { get; set; } = string.Empty;

    [StringLength(300)]
    public string? Address { get; set; }

    public bool IsActive { get; set; } = true;
}

public record WarehouseResponse(
    int Id,
    string Code,
    string Name,
    string? Address,
    bool IsActive);

public class LocationCreateRequest
{
    [Required]
    public int WarehouseId { get; set; }

    [Required]
    [StringLength(30)]
    public string ZoneCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string AisleCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string RackCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string LevelCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string BinCode { get; set; } = string.Empty;

    public bool IsBlocked { get; set; }
}

public class LocationUpdateRequest
{
    [Required]
    public int WarehouseId { get; set; }

    [Required]
    [StringLength(30)]
    public string ZoneCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string AisleCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string RackCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string LevelCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string BinCode { get; set; } = string.Empty;

    public bool IsBlocked { get; set; }
}

public record LocationResponse(
    int Id,
    int WarehouseId,
    string ZoneCode,
    string AisleCode,
    string RackCode,
    string LevelCode,
    string BinCode,
    bool IsBlocked);

public class BatchCreateRequest
{
    [Required]
    public int ProductId { get; set; }

    [Required]
    [StringLength(50)]
    public string BatchNumber { get; set; } = string.Empty;

    public DateTime? ManufactureDate { get; set; }
    public DateTime? ExpiryDate { get; set; }
}

public class BatchUpdateRequest
{
    [Required]
    public int ProductId { get; set; }

    [Required]
    [StringLength(50)]
    public string BatchNumber { get; set; } = string.Empty;

    public DateTime? ManufactureDate { get; set; }
    public DateTime? ExpiryDate { get; set; }
}

public record BatchResponse(
    int Id,
    int ProductId,
    string BatchNumber,
    DateTime? ManufactureDate,
    DateTime? ExpiryDate);

public record ProductResponse(
    int Id,
    string SkuCode,
    string Name,
    string UnitOfMeasure,
    bool IsActive);

public record InboundOrderResponse(
    long Id,
    string OrderNumber,
    int WarehouseId,
    int? PartnerId,
    InboundOrderStatus Status,
    DateTime? ExpectedDate,
    DateTime CreatedAt,
    IReadOnlyList<InboundOrderLineResponse> Lines);

public record InboundOrderLineResponse(
    long Id,
    int ProductId,
    decimal OrderedQty,
    decimal ReceivedQty,
    int? BatchId,
    InventoryCondition Condition);

public record OutboundOrderResponse(
    long Id,
    string OrderNumber,
    int WarehouseId,
    int? PartnerId,
    OutboundOrderStatus Status,
    DateTime? RequiredShipDate,
    DateTime CreatedAt,
    IReadOnlyList<OutboundOrderLineResponse> Lines);

public record OutboundOrderLineResponse(
    long Id,
    int ProductId,
    decimal RequestedQty,
    decimal AllocatedQty,
    decimal PickedQty,
    decimal ShippedQty);

public record TransferOrderResponse(
    long Id,
    string OrderNumber,
    int FromWarehouseId,
    int ToWarehouseId,
    TransferOrderStatus Status,
    DateTime CreatedAt,
    IReadOnlyList<TransferOrderLineResponse> Lines);

public record TransferOrderLineResponse(
    long Id,
    int ProductId,
    decimal Quantity);

public record AdjustmentDocumentResponse(
    long Id,
    string DocumentNumber,
    int WarehouseId,
    int? ReasonCodeId,
    AdjustmentStatus Status,
    DateTime CreatedAt,
    IReadOnlyList<AdjustmentLineResponse> Lines);

public record AdjustmentLineResponse(
    long Id,
    int InventoryItemId,
    decimal QuantityDelta);

public record InventoryItemResponse(
    int Id,
    int ProductId,
    int LocationId,
    int? BatchId,
    decimal Quantity,
    decimal ReservedQuantity);

public class AuthLoginRequest
{
    [Required]
    [StringLength(50, MinimumLength = 3)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 6)]
    public string Password { get; set; } = string.Empty;
}

public class RefreshTokenRequest
{
    [Required]
    [StringLength(200, MinimumLength = 20)]
    public string RefreshToken { get; set; } = string.Empty;
}

public class UserCreateRequest
{
    [Required]
    [StringLength(50, MinimumLength = 3)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 6)]
    public string Password { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    [RegularExpression($"^({ApplicationRoles.Admin}|{ApplicationRoles.Supervisor}|{ApplicationRoles.Operator})$", ErrorMessage = "Role must be Admin, Supervisor, or Operator.")]
    public string Role { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;
}

public class UserUpdateRequest
{
    [Required]
    [StringLength(30)]
    [RegularExpression($"^({ApplicationRoles.Admin}|{ApplicationRoles.Supervisor}|{ApplicationRoles.Operator})$", ErrorMessage = "Role must be Admin, Supervisor, or Operator.")]
    public string Role { get; set; } = string.Empty;

    public bool IsActive { get; set; }
}

public class UserChangePasswordRequest
{
    [Required]
    [StringLength(100, MinimumLength = 6)]
    public string NewPassword { get; set; } = string.Empty;
}

public class LogoutRequest
{
    [Required]
    [StringLength(200, MinimumLength = 20)]
    public string RefreshToken { get; set; } = string.Empty;
}

public record UserResponse(
    int Id,
    string Username,
    string Role,
    bool IsActive,
    DateTime CreatedAt);

public record AuthLoginResponse(
    string AccessToken,
    string RefreshToken,
    string Role,
    DateTime ExpiresAtUtc);

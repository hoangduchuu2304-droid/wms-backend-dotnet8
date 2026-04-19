using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class OutboundOrder
{
    public long Id { get; set; }

    [Required]
    [StringLength(30)]
    public string OrderNumber { get; set; } = string.Empty;

    public int WarehouseId { get; set; }
    public int? PartnerId { get; set; }
    public OutboundOrderStatus Status { get; set; } = OutboundOrderStatus.Draft;
    public DateTime? RequiredShipDate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string CreatedBy { get; set; } = string.Empty;
    public DateTime? UpdatedAt { get; set; }
    public string? UpdatedBy { get; set; }

    public Warehouse? Warehouse { get; set; }
    public Partner? Partner { get; set; }
    public ICollection<OutboundOrderLine> Lines { get; set; } = new List<OutboundOrderLine>();
}

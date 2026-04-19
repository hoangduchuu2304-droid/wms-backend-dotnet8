using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class InboundOrder
{
    public long Id { get; set; }

    [Required]
    [StringLength(30)]
    public string OrderNumber { get; set; } = string.Empty;

    public int WarehouseId { get; set; }
    public int? PartnerId { get; set; }
    public InboundOrderStatus Status { get; set; } = InboundOrderStatus.Draft;
    public DateTime? ExpectedDate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string CreatedBy { get; set; } = string.Empty;
    public DateTime? UpdatedAt { get; set; }
    public string? UpdatedBy { get; set; }

    public Warehouse? Warehouse { get; set; }
    public Partner? Partner { get; set; }
    public ICollection<InboundOrderLine> Lines { get; set; } = new List<InboundOrderLine>();
}

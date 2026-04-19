using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class AdjustmentDocument
{
    public long Id { get; set; }

    [Required]
    [StringLength(30)]
    public string DocumentNumber { get; set; } = string.Empty;

    public int WarehouseId { get; set; }
    public int? ReasonCodeId { get; set; }
    public AdjustmentStatus Status { get; set; } = AdjustmentStatus.Draft;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string CreatedBy { get; set; } = string.Empty;
    public DateTime? UpdatedAt { get; set; }
    public string? UpdatedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string? ApprovedBy { get; set; }
    public string? CompletedBy { get; set; }

    public Warehouse? Warehouse { get; set; }
    public ReasonCode? ReasonCode { get; set; }
    public ICollection<AdjustmentLine> Lines { get; set; } = new List<AdjustmentLine>();
}

using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class TransferOrder
{
    public long Id { get; set; }

    [Required]
    [StringLength(30)]
    public string OrderNumber { get; set; } = string.Empty;

    public int FromWarehouseId { get; set; }
    public int ToWarehouseId { get; set; }
    public TransferOrderStatus Status { get; set; } = TransferOrderStatus.Draft;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Warehouse? FromWarehouse { get; set; }
    public Warehouse? ToWarehouse { get; set; }
    public ICollection<TransferOrderLine> Lines { get; set; } = new List<TransferOrderLine>();
}

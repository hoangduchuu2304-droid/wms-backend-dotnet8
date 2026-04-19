namespace HoangDucHuu_2123110406.Models;

public class InventoryReservation
{
    public long Id { get; set; }
    public int InventoryItemId { get; set; }
    public long OutboundOrderLineId { get; set; }
    public decimal Quantity { get; set; }
    public InventoryReservationStatus Status { get; set; } = InventoryReservationStatus.Active;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public InventoryItem? InventoryItem { get; set; }
    public OutboundOrderLine? OutboundOrderLine { get; set; }
}

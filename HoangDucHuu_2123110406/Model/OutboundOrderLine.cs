namespace HoangDucHuu_2123110406.Models;

public class OutboundOrderLine
{
    public long Id { get; set; }
    public long OutboundOrderId { get; set; }
    public int ProductId { get; set; }
    public decimal RequestedQty { get; set; }
    public decimal AllocatedQty { get; set; }
    public decimal PickedQty { get; set; }
    public decimal ShippedQty { get; set; }

    public OutboundOrder? OutboundOrder { get; set; }
    public Product? Product { get; set; }
    public ICollection<InventoryReservation> Reservations { get; set; } = new List<InventoryReservation>();
}

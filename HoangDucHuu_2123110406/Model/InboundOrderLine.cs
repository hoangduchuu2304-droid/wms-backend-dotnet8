namespace HoangDucHuu_2123110406.Models;

public class InboundOrderLine
{
    public long Id { get; set; }
    public long InboundOrderId { get; set; }
    public int ProductId { get; set; }
    public decimal OrderedQty { get; set; }
    public decimal ReceivedQty { get; set; }
    public int? BatchId { get; set; }
    public InventoryCondition Condition { get; set; } = InventoryCondition.Available;

    public InboundOrder? InboundOrder { get; set; }
    public Product? Product { get; set; }
    public Batch? Batch { get; set; }
}

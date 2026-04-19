namespace HoangDucHuu_2123110406.Models;

public class AdjustmentLine
{
    public long Id { get; set; }
    public long AdjustmentDocumentId { get; set; }
    public int InventoryItemId { get; set; }
    public decimal QuantityDelta { get; set; }

    public AdjustmentDocument? AdjustmentDocument { get; set; }
    public InventoryItem? InventoryItem { get; set; }
}

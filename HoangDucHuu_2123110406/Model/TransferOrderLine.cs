namespace HoangDucHuu_2123110406.Models;

public class TransferOrderLine
{
    public long Id { get; set; }
    public long TransferOrderId { get; set; }
    public int ProductId { get; set; }
    public decimal Quantity { get; set; }

    public TransferOrder? TransferOrder { get; set; }
    public Product? Product { get; set; }
}

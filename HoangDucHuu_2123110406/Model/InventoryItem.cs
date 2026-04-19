using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class InventoryItem
{
    public int Id { get; set; }

    public int ProductId { get; set; }
    public int LocationId { get; set; }
    public int? BatchId { get; set; }

    public decimal Quantity { get; set; }
    public decimal ReservedQuantity { get; set; }

    [Timestamp]
    public byte[]? RowVersion { get; set; }

    public Product? Product { get; set; }
    public Location? Location { get; set; }
    public Batch? Batch { get; set; }

    public ICollection<StockTransaction> StockTransactions { get; set; } = new List<StockTransaction>();
}

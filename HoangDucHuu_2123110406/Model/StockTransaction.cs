using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class StockTransaction
{
    public long Id { get; set; }

    [Required]
    public int InventoryItemId { get; set; }

    [Required]
    public StockTransactionType TransactionType { get; set; }

    public decimal QuantityChange { get; set; }
    public DateTime TransactionTime { get; set; } = DateTime.UtcNow;

    [StringLength(300)]
    public string? Note { get; set; }

    public InventoryItem? InventoryItem { get; set; }
}

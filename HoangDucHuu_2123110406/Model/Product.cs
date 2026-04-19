using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class Product
{
    public int Id { get; set; }

    [Required]
    [StringLength(50)]
    public string SkuCode { get; set; } = string.Empty;

    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [StringLength(20)]
    public string UnitOfMeasure { get; set; } = "PCS";

    public bool IsActive { get; set; } = true;

    public ICollection<Batch> Batches { get; set; } = new List<Batch>();
    public ICollection<InventoryItem> InventoryItems { get; set; } = new List<InventoryItem>();
}

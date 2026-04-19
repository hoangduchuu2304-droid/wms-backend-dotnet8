using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class Location
{
    public int Id { get; set; }

    [Required]
    public int WarehouseId { get; set; }

    [Required]
    [StringLength(30)]
    public string ZoneCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string AisleCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string RackCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string LevelCode { get; set; } = string.Empty;

    [Required]
    [StringLength(30)]
    public string BinCode { get; set; } = string.Empty;

    public bool IsBlocked { get; set; }

    public Warehouse? Warehouse { get; set; }
    public ICollection<InventoryItem> InventoryItems { get; set; } = new List<InventoryItem>();
}

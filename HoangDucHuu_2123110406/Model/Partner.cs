using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class Partner
{
    public int Id { get; set; }

    [Required]
    [StringLength(30)]
    public string Code { get; set; } = string.Empty;

    [Required]
    [StringLength(150)]
    public string Name { get; set; } = string.Empty;

    [StringLength(30)]
    public string PartnerType { get; set; } = "Supplier";

    [StringLength(50)]
    public string? Phone { get; set; }

    [StringLength(100)]
    public string? Email { get; set; }
}

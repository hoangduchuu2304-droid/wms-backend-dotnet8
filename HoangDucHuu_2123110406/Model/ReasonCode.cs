using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class ReasonCode
{
    public int Id { get; set; }

    [Required]
    [StringLength(30)]
    public string Code { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Description { get; set; } = string.Empty;
}

using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class RequestIdempotency
{
    public long Id { get; set; }

    [Required]
    [StringLength(100)]
    public string Key { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Path { get; set; } = string.Empty;

    [Required]
    [StringLength(20)]
    public string Method { get; set; } = string.Empty;

    [StringLength(2000)]
    public string? ResponseBody { get; set; }

    public int StatusCode { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class AuditLog
{
    public long Id { get; set; }

    [StringLength(100)]
    public string? UserId { get; set; }

    [Required]
    [StringLength(100)]
    public string Action { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string EntityName { get; set; } = string.Empty;

    [Required]
    public string EntityId { get; set; } = string.Empty;

    [StringLength(2000)]
    public string? Details { get; set; }

    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}

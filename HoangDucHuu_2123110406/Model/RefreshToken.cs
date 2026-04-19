using System.ComponentModel.DataAnnotations;

namespace HoangDucHuu_2123110406.Models;

public class RefreshToken
{
    public long Id { get; set; }

    [Required]
    public int AppUserId { get; set; }

    [Required]
    [StringLength(200)]
    public string Token { get; set; } = string.Empty;

    public DateTime ExpiresAt { get; set; }

    public DateTime? RevokedAt { get; set; }

    [StringLength(200)]
    public string? ReplacedByToken { get; set; }

    [StringLength(200)]
    public string? CreatedByIp { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public AppUser? AppUser { get; set; }

    public bool IsExpired => DateTime.UtcNow >= ExpiresAt;
    public bool IsActive => RevokedAt is null && !IsExpired;
}

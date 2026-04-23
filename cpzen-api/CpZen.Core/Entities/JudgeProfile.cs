namespace CpZen.Core.Entities;

public class JudgeProfile : BaseEntity
{
    public Guid UserId { get; set; }
    public string JudgeName { get; set; } = string.Empty; // Codeforces, AtCoder, UVa, LeetCode, etc.
    public string Handle { get; set; } = string.Empty;

    // Navigation
    public User User { get; set; } = null!;
}

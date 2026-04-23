namespace CpZen.Core.Entities;

public class SubmissionLog : BaseEntity
{
    public Guid UserId { get; set; }
    public string ProblemTitle { get; set; } = string.Empty;
    public string? ProblemUrl { get; set; }
    public string Verdict { get; set; } = string.Empty; // AC, WA, TLE, etc.
    public string Language { get; set; } = string.Empty;
    public string? Judge { get; set; }
    public string? TopicTag { get; set; }
    public string? Difficulty { get; set; }
    public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;

    // Navigation
    public User User { get; set; } = null!;
}

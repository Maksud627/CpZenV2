namespace CpZen.Core.Entities;

public class AlgorithmTracker : BaseEntity
{
    public Guid UserId { get; set; }
    public string AlgorithmName { get; set; } = string.Empty;
    public string Proficiency { get; set; } = "Beginner"; // Beginner, Intermediate, Advanced, Expert
    public string? Resources { get; set; } // JSON array of URLs
    public string? PracticeProblems { get; set; } // JSON array of problem URLs

    // Navigation
    public User User { get; set; } = null!;
}

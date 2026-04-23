namespace CpZen.Core.Entities;

public class CodeSnippet : BaseEntity
{
    public Guid UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Language { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string? TopicTag { get; set; }
    public string? Judge { get; set; }
    public string? ProblemUrl { get; set; }
    public string? Notes { get; set; }

    // Navigation
    public User User { get; set; } = null!;
}

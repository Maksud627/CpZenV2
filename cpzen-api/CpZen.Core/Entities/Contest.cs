namespace CpZen.Core.Entities;

public class Contest : BaseEntity
{
    public int ExternalId { get; set; } // CLIST API id
    public string Title { get; set; } = string.Empty;
    public string Judge { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public DateTime StartTime { get; set; }
    public DateTime EndTime { get; set; }
    public int DurationSeconds { get; set; }
    public string? Difficulty { get; set; }

    // Navigation
    public ICollection<ContestBookmark> Bookmarks { get; set; } = [];
}

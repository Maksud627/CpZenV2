namespace CpZen.Core.Entities;

public class ContestBookmark : BaseEntity
{
    public Guid UserId { get; set; }
    public Guid ContestId { get; set; }

    // Navigation
    public User User { get; set; } = null!;
    public Contest Contest { get; set; } = null!;
}

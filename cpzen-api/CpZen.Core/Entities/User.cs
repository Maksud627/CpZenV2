namespace CpZen.Core.Entities;

public class User : BaseEntity
{
    public string Email { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public string SupabaseUid { get; set; } = string.Empty; // Supabase Auth UID

    // Navigation properties
    public ICollection<CodeSnippet> CodeSnippets { get; set; } = [];
    public ICollection<Template> Templates { get; set; } = [];
    public ICollection<ContestBookmark> ContestBookmarks { get; set; } = [];
    public ICollection<SubmissionLog> SubmissionLogs { get; set; } = [];
    public ICollection<AlgorithmTracker> AlgorithmTrackers { get; set; } = [];
    public ICollection<JudgeProfile> JudgeProfiles { get; set; } = [];
}

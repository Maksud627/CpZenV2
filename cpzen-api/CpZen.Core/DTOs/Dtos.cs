namespace CpZen.Core.DTOs;

// --- Code Snippets ---
public record CreateCodeSnippetDto(
    string Title,
    string Language,
    string Code,
    string? TopicTag,
    string? Judge,
    string? ProblemUrl,
    string? Notes
);

public record UpdateCodeSnippetDto(
    string? Title,
    string? Language,
    string? Code,
    string? TopicTag,
    string? Judge,
    string? ProblemUrl,
    string? Notes
);

public record CodeSnippetDto(
    Guid Id,
    string Title,
    string Language,
    string Code,
    string? TopicTag,
    string? Judge,
    string? ProblemUrl,
    string? Notes,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

// --- Templates ---
public record CreateTemplateDto(
    string Title,
    string Language,
    string Code,
    string? Category,
    string? Notes
);

public record UpdateTemplateDto(
    string? Title,
    string? Language,
    string? Code,
    string? Category,
    string? Notes
);

public record TemplateDto(
    Guid Id,
    string Title,
    string Language,
    string Code,
    string? Category,
    string? Notes,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

// --- Contests ---
public record ContestDto(
    Guid Id,
    int ExternalId,
    string Title,
    string Judge,
    string Url,
    DateTime StartTime,
    DateTime EndTime,
    int DurationSeconds,
    string? Difficulty,
    bool IsBookmarked
);

// --- User ---
public record UserProfileDto(
    Guid Id,
    string Email,
    string DisplayName,
    string? AvatarUrl,
    int SnippetCount,
    int TemplateCount,
    DateTime CreatedAt
);

public record UpdateUserProfileDto(
    string? DisplayName,
    string? AvatarUrl
);

// --- Judge Profile ---
public record JudgeProfileDto(
    Guid Id,
    string JudgeName,
    string Handle
);

public record CreateJudgeProfileDto(
    string JudgeName,
    string Handle
);

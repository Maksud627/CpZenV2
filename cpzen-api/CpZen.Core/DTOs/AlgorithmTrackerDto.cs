namespace CpZen.Core.DTOs;
public record AlgorithmTrackerDto(Guid Id, string AlgorithmName, string Proficiency, string? Resources, string? PracticeProblems, DateTime CreatedAt, DateTime UpdatedAt);
public record CreateAlgorithmTrackerDto(string AlgorithmName, string Proficiency, string? Resources, string? PracticeProblems);
public record UpdateAlgorithmTrackerDto(string? AlgorithmName, string? Proficiency, string? Resources, string? PracticeProblems);

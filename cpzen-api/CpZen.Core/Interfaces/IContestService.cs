using CpZen.Core.Entities;

namespace CpZen.Core.Interfaces;

public interface IContestService
{
    Task<IEnumerable<Contest>> GetUpcomingContestsAsync(string? judge = null);
    Task SyncContestsFromClistAsync();
}

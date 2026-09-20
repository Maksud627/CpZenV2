using CpZen.Core.Entities;
using CpZen.Core.DTOs;
using CpZen.Core.Interfaces;

namespace CpZen.Core.Services;

public class AlgorithmTrackerService : IAlgorithmTrackerService
{
    private readonly IRepository<AlgorithmTracker> _repo;

    public AlgorithmTrackerService(IRepository<AlgorithmTracker> repo)
    {
        _repo = repo;
    }

    public async Task<IEnumerable<AlgorithmTracker>> GetAllAsync(Guid userId)
    {
        return await _repo.FindAsync(a => a.UserId == userId);
    }

    public async Task<AlgorithmTracker?> GetByIdAsync(Guid id, Guid userId)
    {
        var tracker = await _repo.GetByIdAsync(id);
        if (tracker is null || tracker.UserId != userId)
            return null;
        return tracker;
    }

    public async Task<AlgorithmTracker> CreateAsync(Guid userId, CreateAlgorithmTrackerDto dto)
    {
        var tracker = new AlgorithmTracker
        {
            UserId = userId,
            AlgorithmName = dto.AlgorithmName,
            Proficiency = dto.Proficiency,
            Resources = dto.Resources,
            PracticeProblems = dto.PracticeProblems
        };
        await _repo.AddAsync(tracker);
        return tracker;
    }

    public async Task<AlgorithmTracker?> UpdateAsync(Guid id, Guid userId, UpdateAlgorithmTrackerDto dto)
    {
        var tracker = await _repo.GetByIdAsync(id);
        if (tracker is null || tracker.UserId != userId) return null;

        if (dto.AlgorithmName is not null) tracker.AlgorithmName = dto.AlgorithmName;
        if (dto.Proficiency is not null) tracker.Proficiency = dto.Proficiency;
        if (dto.Resources is not null) tracker.Resources = dto.Resources;
        if (dto.PracticeProblems is not null) tracker.PracticeProblems = dto.PracticeProblems;

        await _repo.UpdateAsync(tracker);
        return tracker;
    }

    public async Task<bool> DeleteAsync(Guid id, Guid userId)
    {
        var tracker = await _repo.GetByIdAsync(id);
        if (tracker is null || tracker.UserId != userId) return false;

        await _repo.DeleteAsync(id);
        return true;
    }
}

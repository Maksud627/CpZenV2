using CpZen.Core.Entities;
using CpZen.Core.DTOs;

namespace CpZen.Core.Interfaces;

public interface IAlgorithmTrackerService
{
    Task<IEnumerable<AlgorithmTracker>> GetAllAsync(Guid userId);
    Task<AlgorithmTracker?> GetByIdAsync(Guid id, Guid userId);
    Task<AlgorithmTracker> CreateAsync(Guid userId, CreateAlgorithmTrackerDto dto);
    Task<AlgorithmTracker?> UpdateAsync(Guid id, Guid userId, UpdateAlgorithmTrackerDto dto);
    Task<bool> DeleteAsync(Guid id, Guid userId);
}

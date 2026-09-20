import os

dtos_dir = r'e:\Dev\CpZenV2\cpzen-api\CpZen.Core\DTOs'
interfaces_dir = r'e:\Dev\CpZenV2\cpzen-api\CpZen.Core\Interfaces'
services_dir = r'e:\Dev\CpZenV2\cpzen-api\CpZen.Core\Services'
controllers_dir = r'e:\Dev\CpZenV2\cpzen-api\CpZen.API\Controllers'

tracker_dto = '''namespace CpZen.Core.DTOs;
public record AlgorithmTrackerDto(Guid Id, string AlgorithmName, string Proficiency, string? Resources, string? PracticeProblems, DateTime CreatedAt, DateTime UpdatedAt);
public record CreateAlgorithmTrackerDto(string AlgorithmName, string Proficiency, string? Resources, string? PracticeProblems);
public record UpdateAlgorithmTrackerDto(string? AlgorithmName, string? Proficiency, string? Resources, string? PracticeProblems);
'''

itracker_service = '''using CpZen.Core.Entities;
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
'''

tracker_service = '''using CpZen.Core.Entities;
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
'''

tracker_ctrl = '''using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using CpZen.Core.DTOs;
using CpZen.Core.Interfaces;
using Mapster;

namespace CpZen.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AlgorithmTrackerController : ControllerBase
{
    private readonly IAlgorithmTrackerService _service;
    private readonly ICurrentUserService _currentUserService;

    public AlgorithmTrackerController(IAlgorithmTrackerService service, ICurrentUserService currentUserService)
    {
        _service = service;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<AlgorithmTrackerDto>>> GetAll()
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var trackers = await _service.GetAllAsync(userId.Value);
        return Ok(trackers.Adapt<IEnumerable<AlgorithmTrackerDto>>().ToList());
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<AlgorithmTrackerDto>> GetById(Guid id)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var tracker = await _service.GetByIdAsync(id, userId.Value);
        if (tracker is null) return NotFound();

        return Ok(tracker.Adapt<AlgorithmTrackerDto>());
    }

    [HttpPost]
    public async Task<ActionResult<AlgorithmTrackerDto>> Create(CreateAlgorithmTrackerDto dto)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var tracker = await _service.CreateAsync(userId.Value, dto);
        return CreatedAtAction(nameof(GetById), new { id = tracker.Id }, tracker.Adapt<AlgorithmTrackerDto>());
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<AlgorithmTrackerDto>> Update(Guid id, UpdateAlgorithmTrackerDto dto)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var tracker = await _service.UpdateAsync(id, userId.Value, dto);
        if (tracker is null) return NotFound();

        return Ok(tracker.Adapt<AlgorithmTrackerDto>());
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var success = await _service.DeleteAsync(id, userId.Value);
        if (!success) return NotFound();

        return NoContent();
    }
}
'''

with open(os.path.join(dtos_dir, 'AlgorithmTrackerDto.cs'), 'w') as f: f.write(tracker_dto)
with open(os.path.join(interfaces_dir, 'IAlgorithmTrackerService.cs'), 'w') as f: f.write(itracker_service)
with open(os.path.join(services_dir, 'AlgorithmTrackerService.cs'), 'w') as f: f.write(tracker_service)
with open(os.path.join(controllers_dir, 'AlgorithmTrackerController.cs'), 'w') as f: f.write(tracker_ctrl)

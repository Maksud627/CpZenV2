using Microsoft.AspNetCore.Mvc;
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

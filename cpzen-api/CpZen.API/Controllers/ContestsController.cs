using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using CpZen.Core.DTOs;
using CpZen.Core.Entities;
using CpZen.Core.Interfaces;

namespace CpZen.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ContestsController : ControllerBase
{
    private readonly IContestService _contestService;
    private readonly IRepository<ContestBookmark> _bookmarkRepo;
    private readonly IRepository<User> _userRepo;

    public ContestsController(
        IContestService contestService,
        IRepository<ContestBookmark> bookmarkRepo,
        IRepository<User> userRepo)
    {
        _contestService = contestService;
        _bookmarkRepo = bookmarkRepo;
        _userRepo = userRepo;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<ContestDto>>> GetUpcoming([FromQuery] string? judge = null)
    {
        var contests = await _contestService.GetUpcomingContestsAsync(judge);

        // Check bookmarks if user is authenticated
        var userId = await GetCurrentUserIdAsync();
        var bookmarkedIds = new HashSet<Guid>();
        if (userId is not null)
        {
            var bookmarks = await _bookmarkRepo.FindAsync(b => b.UserId == userId.Value);
            bookmarkedIds = bookmarks.Select(b => b.ContestId).ToHashSet();
        }

        var dtos = contests.Select(c => new ContestDto(
            c.Id, c.ExternalId, c.Title, c.Judge, c.Url,
            c.StartTime, c.EndTime, c.DurationSeconds, c.Difficulty,
            bookmarkedIds.Contains(c.Id)
        ));

        return Ok(dtos);
    }

    [HttpPost("{contestId:guid}/bookmark")]
    [Authorize]
    public async Task<ActionResult> Bookmark(Guid contestId)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var existing = await _bookmarkRepo.FindAsync(b =>
            b.UserId == userId.Value && b.ContestId == contestId);

        if (existing.Any()) return Ok(); // Already bookmarked

        await _bookmarkRepo.AddAsync(new ContestBookmark
        {
            UserId = userId.Value,
            ContestId = contestId
        });

        return Created();
    }

    [HttpDelete("{contestId:guid}/bookmark")]
    [Authorize]
    public async Task<ActionResult> RemoveBookmark(Guid contestId)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var bookmarks = await _bookmarkRepo.FindAsync(b =>
            b.UserId == userId.Value && b.ContestId == contestId);

        var bookmark = bookmarks.FirstOrDefault();
        if (bookmark is null) return NotFound();

        await _bookmarkRepo.DeleteAsync(bookmark.Id);
        return NoContent();
    }

    [HttpPost("sync")]
    [Authorize]
    public async Task<ActionResult> SyncContests()
    {
        await _contestService.SyncContestsFromClistAsync();
        return Ok(new { message = "Contest sync initiated" });
    }

    private async Task<Guid?> GetCurrentUserIdAsync()
    {
        var supabaseUid = User.FindFirst("sub")?.Value;
        if (supabaseUid is null) return null;

        var users = await _userRepo.FindAsync(u => u.SupabaseUid == supabaseUid);
        return users.FirstOrDefault()?.Id;
    }
}

using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using CpZen.Core.DTOs;
using CpZen.Core.Entities;
using CpZen.Core.Interfaces;

namespace CpZen.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SnippetsController : ControllerBase
{
    private readonly IRepository<CodeSnippet> _snippetRepo;
    private readonly IRepository<User> _userRepo;

    public SnippetsController(IRepository<CodeSnippet> snippetRepo, IRepository<User> userRepo)
    {
        _snippetRepo = snippetRepo;
        _userRepo = userRepo;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CodeSnippetDto>>> GetAll(
        [FromQuery] string? language = null,
        [FromQuery] string? topic = null,
        [FromQuery] string? judge = null)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippets = await _snippetRepo.FindAsync(s =>
            s.UserId == userId.Value
            && (language == null || s.Language == language)
            && (topic == null || s.TopicTag == topic)
            && (judge == null || s.Judge == judge));

        return Ok(snippets.Select(MapToDto));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CodeSnippetDto>> GetById(Guid id)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippet = await _snippetRepo.GetByIdAsync(id);
        if (snippet is null || snippet.UserId != userId.Value)
            return NotFound();

        return Ok(MapToDto(snippet));
    }

    [HttpPost]
    public async Task<ActionResult<CodeSnippetDto>> Create(CreateCodeSnippetDto dto)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippet = new CodeSnippet
        {
            UserId = userId.Value,
            Title = dto.Title,
            Language = dto.Language,
            Code = dto.Code,
            TopicTag = dto.TopicTag,
            Judge = dto.Judge,
            ProblemUrl = dto.ProblemUrl,
            Notes = dto.Notes
        };

        await _snippetRepo.AddAsync(snippet);
        return CreatedAtAction(nameof(GetById), new { id = snippet.Id }, MapToDto(snippet));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CodeSnippetDto>> Update(Guid id, UpdateCodeSnippetDto dto)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippet = await _snippetRepo.GetByIdAsync(id);
        if (snippet is null || snippet.UserId != userId.Value)
            return NotFound();

        if (dto.Title is not null) snippet.Title = dto.Title;
        if (dto.Language is not null) snippet.Language = dto.Language;
        if (dto.Code is not null) snippet.Code = dto.Code;
        if (dto.TopicTag is not null) snippet.TopicTag = dto.TopicTag;
        if (dto.Judge is not null) snippet.Judge = dto.Judge;
        if (dto.ProblemUrl is not null) snippet.ProblemUrl = dto.ProblemUrl;
        if (dto.Notes is not null) snippet.Notes = dto.Notes;

        await _snippetRepo.UpdateAsync(snippet);
        return Ok(MapToDto(snippet));
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippet = await _snippetRepo.GetByIdAsync(id);
        if (snippet is null || snippet.UserId != userId.Value)
            return NotFound();

        await _snippetRepo.DeleteAsync(id);
        return NoContent();
    }

    private async Task<Guid?> GetCurrentUserIdAsync()
    {
        var supabaseUid = User.FindFirst("sub")?.Value;
        if (supabaseUid is null) return null;

        var users = await _userRepo.FindAsync(u => u.SupabaseUid == supabaseUid);
        return users.FirstOrDefault()?.Id;
    }

    private static CodeSnippetDto MapToDto(CodeSnippet s) => new(
        s.Id, s.Title, s.Language, s.Code,
        s.TopicTag, s.Judge, s.ProblemUrl, s.Notes,
        s.CreatedAt, s.UpdatedAt
    );
}

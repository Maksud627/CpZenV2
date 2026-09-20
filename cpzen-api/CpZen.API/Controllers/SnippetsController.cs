using Microsoft.AspNetCore.Mvc;
using Mapster;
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
    private readonly ISnippetService _snippetService;
    private readonly ICurrentUserService _currentUserService;

    public SnippetsController(ISnippetService snippetService, ICurrentUserService currentUserService)
    {
        _snippetService = snippetService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CodeSnippetDto>>> GetAll(
        [FromQuery] string? language = null,
        [FromQuery] string? topic = null,
        [FromQuery] string? judge = null)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippets = await _snippetService.GetAllAsync(userId.Value, language, topic, judge);
        return Ok(snippets.Adapt<IEnumerable<CodeSnippetDto>>().ToList());
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CodeSnippetDto>> GetById(Guid id)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippet = await _snippetService.GetByIdAsync(id, userId.Value);
        if (snippet is null)
            return NotFound();

        return Ok(snippet.Adapt<CodeSnippetDto>());
    }

    [HttpPost]
    public async Task<ActionResult<CodeSnippetDto>> Create(CreateCodeSnippetDto dto)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippet = await _snippetService.CreateAsync(userId.Value, dto);
        return CreatedAtAction(nameof(GetById), new { id = snippet.Id }, snippet.Adapt<CodeSnippetDto>());
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CodeSnippetDto>> Update(Guid id, UpdateCodeSnippetDto dto)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippet = await _snippetService.UpdateAsync(id, userId.Value, dto);
        if (snippet is null)
            return NotFound();

        return Ok(snippet.Adapt<CodeSnippetDto>());
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var success = await _snippetService.DeleteAsync(id, userId.Value);
        if (!success)
            return NotFound();

        return NoContent();
    }

    
}

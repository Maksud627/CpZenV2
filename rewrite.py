import os

snippet_ctrl = r'e:\Dev\CpZenV2\cpzen-api\CpZen.API\Controllers\SnippetsController.cs'
with open(snippet_ctrl, 'w') as f:
    f.write('''using Microsoft.AspNetCore.Mvc;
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
        return Ok(snippets.Select(MapToDto));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CodeSnippetDto>> GetById(Guid id)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippet = await _snippetService.GetByIdAsync(id, userId.Value);
        if (snippet is null)
            return NotFound();

        return Ok(MapToDto(snippet));
    }

    [HttpPost]
    public async Task<ActionResult<CodeSnippetDto>> Create(CreateCodeSnippetDto dto)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippet = await _snippetService.CreateAsync(userId.Value, dto);
        return CreatedAtAction(nameof(GetById), new { id = snippet.Id }, MapToDto(snippet));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CodeSnippetDto>> Update(Guid id, UpdateCodeSnippetDto dto)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var snippet = await _snippetService.UpdateAsync(id, userId.Value, dto);
        if (snippet is null)
            return NotFound();

        return Ok(MapToDto(snippet));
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

    private static CodeSnippetDto MapToDto(CodeSnippet s) => new(
        s.Id, s.Title, s.Language, s.Code,
        s.TopicTag, s.Judge, s.ProblemUrl, s.Notes,
        s.CreatedAt, s.UpdatedAt
    );
}
''')

template_ctrl = r'e:\Dev\CpZenV2\cpzen-api\CpZen.API\Controllers\TemplatesController.cs'
with open(template_ctrl, 'w') as f:
    f.write('''using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using CpZen.Core.DTOs;
using CpZen.Core.Entities;
using CpZen.Core.Interfaces;

namespace CpZen.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TemplatesController : ControllerBase
{
    private readonly ITemplateService _templateService;
    private readonly ICurrentUserService _currentUserService;

    public TemplatesController(ITemplateService templateService, ICurrentUserService currentUserService)
    {
        _templateService = templateService;
        _currentUserService = currentUserService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TemplateDto>>> GetAll(
        [FromQuery] string? language = null,
        [FromQuery] string? topic = null)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var templates = await _templateService.GetAllAsync(userId.Value, language, topic);
        return Ok(templates.Select(MapToDto));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<TemplateDto>> GetById(Guid id)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var template = await _templateService.GetByIdAsync(id, userId.Value);
        if (template is null)
            return NotFound();

        return Ok(MapToDto(template));
    }

    [HttpPost]
    public async Task<ActionResult<TemplateDto>> Create(CreateTemplateDto dto)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var template = await _templateService.CreateAsync(userId.Value, dto);
        return CreatedAtAction(nameof(GetById), new { id = template.Id }, MapToDto(template));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<TemplateDto>> Update(Guid id, UpdateTemplateDto dto)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var template = await _templateService.UpdateAsync(id, userId.Value, dto);
        if (template is null)
            return NotFound();

        return Ok(MapToDto(template));
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var success = await _templateService.DeleteAsync(id, userId.Value);
        if (!success)
            return NotFound();

        return NoContent();
    }

    private static TemplateDto MapToDto(Template t) => new(
        t.Id, t.Title, t.Language, t.Code,
        t.TopicTag, t.Description,
        t.CreatedAt, t.UpdatedAt
    );
}
''')

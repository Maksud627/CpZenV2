using Microsoft.AspNetCore.Mvc;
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
    private readonly IRepository<Template> _templateRepo;
    private readonly IRepository<User> _userRepo;

    public TemplatesController(IRepository<Template> templateRepo, IRepository<User> userRepo)
    {
        _templateRepo = templateRepo;
        _userRepo = userRepo;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TemplateDto>>> GetAll(
        [FromQuery] string? language = null,
        [FromQuery] string? category = null)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var templates = await _templateRepo.FindAsync(t =>
            t.UserId == userId.Value
            && (language == null || t.Language == language)
            && (category == null || t.Category == category));

        return Ok(templates.Select(MapToDto));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<TemplateDto>> GetById(Guid id)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var template = await _templateRepo.GetByIdAsync(id);
        if (template is null || template.UserId != userId.Value)
            return NotFound();

        return Ok(MapToDto(template));
    }

    [HttpPost]
    public async Task<ActionResult<TemplateDto>> Create(CreateTemplateDto dto)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var template = new Template
        {
            UserId = userId.Value,
            Title = dto.Title,
            Language = dto.Language,
            Code = dto.Code,
            Category = dto.Category,
            Notes = dto.Notes
        };

        await _templateRepo.AddAsync(template);
        return CreatedAtAction(nameof(GetById), new { id = template.Id }, MapToDto(template));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<TemplateDto>> Update(Guid id, UpdateTemplateDto dto)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var template = await _templateRepo.GetByIdAsync(id);
        if (template is null || template.UserId != userId.Value)
            return NotFound();

        if (dto.Title is not null) template.Title = dto.Title;
        if (dto.Language is not null) template.Language = dto.Language;
        if (dto.Code is not null) template.Code = dto.Code;
        if (dto.Category is not null) template.Category = dto.Category;
        if (dto.Notes is not null) template.Notes = dto.Notes;

        await _templateRepo.UpdateAsync(template);
        return Ok(MapToDto(template));
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> Delete(Guid id)
    {
        var userId = await GetCurrentUserIdAsync();
        if (userId is null) return Unauthorized();

        var template = await _templateRepo.GetByIdAsync(id);
        if (template is null || template.UserId != userId.Value)
            return NotFound();

        await _templateRepo.DeleteAsync(id);
        return NoContent();
    }

    private async Task<Guid?> GetCurrentUserIdAsync()
    {
        var supabaseUid = User.FindFirst("sub")?.Value;
        if (supabaseUid is null) return null;

        var users = await _userRepo.FindAsync(u => u.SupabaseUid == supabaseUid);
        return users.FirstOrDefault()?.Id;
    }

    private static TemplateDto MapToDto(Template t) => new(
        t.Id, t.Title, t.Language, t.Code,
        t.Category, t.Notes, t.CreatedAt, t.UpdatedAt
    );
}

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
        [FromQuery] string? category = null)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var templates = await _templateService.GetAllAsync(userId.Value, language, category);

        return Ok(templates.Adapt<IEnumerable<TemplateDto>>().ToList());
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<TemplateDto>> GetById(Guid id)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var template = await _templateService.GetByIdAsync(id, userId.Value);
        if (template is null)
            return NotFound();

        return Ok(template.Adapt<TemplateDto>());
    }

    [HttpPost]
    public async Task<ActionResult<TemplateDto>> Create(CreateTemplateDto dto)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var template = await _templateService.CreateAsync(userId.Value, dto);
        return CreatedAtAction(nameof(GetById), new { id = template.Id }, template.Adapt<TemplateDto>());
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<TemplateDto>> Update(Guid id, UpdateTemplateDto dto)
    {
        var userId = await _currentUserService.GetUserIdAsync();
        if (userId is null) return Unauthorized();

        var template = await _templateService.UpdateAsync(id, userId.Value, dto);
        if (template is null)
            return NotFound();

        return Ok(template.Adapt<TemplateDto>());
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

    
}

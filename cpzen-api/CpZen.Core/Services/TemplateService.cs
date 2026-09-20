using CpZen.Core.Entities;
using CpZen.Core.DTOs;
using CpZen.Core.Interfaces;

namespace CpZen.Core.Services;

public class TemplateService : ITemplateService
{
    private readonly IRepository<Template> _templateRepo;

    public TemplateService(IRepository<Template> templateRepo)
    {
        _templateRepo = templateRepo;
    }

    public async Task<IEnumerable<Template>> GetAllAsync(Guid userId, string? language, string? category)
    {
        return await _templateRepo.FindAsync(t =>
            t.UserId == userId
            && (language == null || t.Language == language)
            && (category == null || t.Category == category));
    }

    public async Task<Template?> GetByIdAsync(Guid id, Guid userId)
    {
        var template = await _templateRepo.GetByIdAsync(id);
        if (template is null || template.UserId != userId)
            return null;
        return template;
    }

    public async Task<Template> CreateAsync(Guid userId, CreateTemplateDto dto)
    {
        var template = new Template
        {
            UserId = userId,
            Title = dto.Title,
            Language = dto.Language,
            Code = dto.Code,
            Category = dto.Category,
            Notes = dto.Notes
        };

        await _templateRepo.AddAsync(template);
        return template;
    }

    public async Task<Template?> UpdateAsync(Guid id, Guid userId, UpdateTemplateDto dto)
    {
        var template = await _templateRepo.GetByIdAsync(id);
        if (template is null || template.UserId != userId)
            return null;

        if (dto.Title is not null) template.Title = dto.Title;
        if (dto.Language is not null) template.Language = dto.Language;
        if (dto.Code is not null) template.Code = dto.Code;
        if (dto.Category is not null) template.Category = dto.Category;
        if (dto.Notes is not null) template.Notes = dto.Notes;

        await _templateRepo.UpdateAsync(template);
        return template;
    }

    public async Task<bool> DeleteAsync(Guid id, Guid userId)
    {
        var template = await _templateRepo.GetByIdAsync(id);
        if (template is null || template.UserId != userId)
            return false;

        await _templateRepo.DeleteAsync(id);
        return true;
    }
}

using CpZen.Core.Entities;
using CpZen.Core.DTOs;

namespace CpZen.Core.Interfaces;

public interface ITemplateService
{
    Task<IEnumerable<Template>> GetAllAsync(Guid userId, string? language, string? category);
    Task<Template?> GetByIdAsync(Guid id, Guid userId);
    Task<Template> CreateAsync(Guid userId, CreateTemplateDto dto);
    Task<Template?> UpdateAsync(Guid id, Guid userId, UpdateTemplateDto dto);
    Task<bool> DeleteAsync(Guid id, Guid userId);
}

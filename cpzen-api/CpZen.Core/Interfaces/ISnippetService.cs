using CpZen.Core.Entities;
using CpZen.Core.DTOs;

namespace CpZen.Core.Interfaces;

public interface ISnippetService
{
    Task<IEnumerable<CodeSnippet>> GetAllAsync(Guid userId, string? language, string? topic, string? judge);
    Task<CodeSnippet?> GetByIdAsync(Guid id, Guid userId);
    Task<CodeSnippet> CreateAsync(Guid userId, CreateCodeSnippetDto dto);
    Task<CodeSnippet?> UpdateAsync(Guid id, Guid userId, UpdateCodeSnippetDto dto);
    Task<bool> DeleteAsync(Guid id, Guid userId);
}

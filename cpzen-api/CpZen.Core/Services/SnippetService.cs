using CpZen.Core.Entities;
using CpZen.Core.DTOs;
using CpZen.Core.Interfaces;

namespace CpZen.Core.Services;

public class SnippetService : ISnippetService
{
    private readonly IRepository<CodeSnippet> _snippetRepo;

    public SnippetService(IRepository<CodeSnippet> snippetRepo)
    {
        _snippetRepo = snippetRepo;
    }

    public async Task<IEnumerable<CodeSnippet>> GetAllAsync(Guid userId, string? language, string? topic, string? judge)
    {
        return await _snippetRepo.FindAsync(s =>
            s.UserId == userId
            && (language == null || s.Language == language)
            && (topic == null || s.TopicTag == topic)
            && (judge == null || s.Judge == judge));
    }

    public async Task<CodeSnippet?> GetByIdAsync(Guid id, Guid userId)
    {
        var snippet = await _snippetRepo.GetByIdAsync(id);
        if (snippet is null || snippet.UserId != userId)
            return null;
        return snippet;
    }

    public async Task<CodeSnippet> CreateAsync(Guid userId, CreateCodeSnippetDto dto)
    {
        var snippet = new CodeSnippet
        {
            UserId = userId,
            Title = dto.Title,
            Language = dto.Language,
            Code = dto.Code,
            TopicTag = dto.TopicTag,
            Judge = dto.Judge,
            ProblemUrl = dto.ProblemUrl,
            Notes = dto.Notes
        };

        await _snippetRepo.AddAsync(snippet);
        return snippet;
    }

    public async Task<CodeSnippet?> UpdateAsync(Guid id, Guid userId, UpdateCodeSnippetDto dto)
    {
        var snippet = await _snippetRepo.GetByIdAsync(id);
        if (snippet is null || snippet.UserId != userId)
            return null;

        if (dto.Title is not null) snippet.Title = dto.Title;
        if (dto.Language is not null) snippet.Language = dto.Language;
        if (dto.Code is not null) snippet.Code = dto.Code;
        if (dto.TopicTag is not null) snippet.TopicTag = dto.TopicTag;
        if (dto.Judge is not null) snippet.Judge = dto.Judge;
        if (dto.ProblemUrl is not null) snippet.ProblemUrl = dto.ProblemUrl;
        if (dto.Notes is not null) snippet.Notes = dto.Notes;

        await _snippetRepo.UpdateAsync(snippet);
        return snippet;
    }

    public async Task<bool> DeleteAsync(Guid id, Guid userId)
    {
        var snippet = await _snippetRepo.GetByIdAsync(id);
        if (snippet is null || snippet.UserId != userId)
            return false;

        await _snippetRepo.DeleteAsync(id);
        return true;
    }
}

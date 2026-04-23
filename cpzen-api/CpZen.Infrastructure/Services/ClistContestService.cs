using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using CpZen.Core.Entities;
using CpZen.Core.Interfaces;
using CpZen.Infrastructure.Data;

namespace CpZen.Infrastructure.Services;

public class ClistContestService : IContestService
{
    private readonly CpZenDbContext _context;
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _config;
    private readonly ILogger<ClistContestService> _logger;

    public ClistContestService(
        CpZenDbContext context,
        HttpClient httpClient,
        IConfiguration config,
        ILogger<ClistContestService> logger)
    {
        _context = context;
        _httpClient = httpClient;
        _config = config;
        _logger = logger;
    }

    public async Task<IEnumerable<Contest>> GetUpcomingContestsAsync(string? judge = null)
    {
        var query = _context.Contests
            .Where(c => c.EndTime > DateTime.UtcNow)
            .OrderBy(c => c.StartTime)
            .AsQueryable();

        if (!string.IsNullOrEmpty(judge))
            query = query.Where(c => c.Judge.ToLower() == judge.ToLower());

        return await query.Take(100).ToListAsync();
    }

    public async Task SyncContestsFromClistAsync()
    {
        try
        {
            var apiKey = _config["Clist:ApiKey"];
            var username = _config["Clist:Username"];

            if (string.IsNullOrEmpty(apiKey) || string.IsNullOrEmpty(username))
            {
                _logger.LogWarning("CLIST API credentials not configured. Skipping sync.");
                return;
            }

            var now = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss");

            // Supported judges
            var judges = new[]
            {
                "codeforces.com", "codechef.com", "atcoder.jp",
                "leetcode.com", "hackerrank.com", "hackerearth.com",
                "topcoder.com", "codingcompetitions.withgoogle.com",
                "cses.fi", "dmoj.ca", "toph.co", "lightoj.com"
            };

            var resourceFilter = string.Join(",", judges);
            var url = $"https://clist.by/api/v4/contest/?username={username}&api_key={apiKey}" +
                      $"&end__gt={now}&resource__name__in={resourceFilter}&order_by=start&limit=200";

            var response = await _httpClient.GetAsync(url);
            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError("CLIST API returned {StatusCode}", response.StatusCode);
                return;
            }

            var json = await response.Content.ReadAsStringAsync();
            var result = JsonSerializer.Deserialize<ClistResponse>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            if (result?.Objects is null) return;

            foreach (var obj in result.Objects)
            {
                var existing = await _context.Contests
                    .FirstOrDefaultAsync(c => c.ExternalId == obj.Id);

                if (existing is not null)
                {
                    // Update existing
                    existing.Title = obj.Event;
                    existing.Url = obj.Href;
                    existing.StartTime = DateTime.SpecifyKind(obj.Start, DateTimeKind.Utc);
                    existing.EndTime = DateTime.SpecifyKind(obj.End, DateTimeKind.Utc);
                    existing.DurationSeconds = (int)obj.Duration;
                    existing.Judge = ExtractJudgeName(obj.Resource?.Name ?? obj.Host);
                }
                else
                {
                    // Add new
                    _context.Contests.Add(new Contest
                    {
                        ExternalId = obj.Id,
                        Title = obj.Event,
                        Judge = ExtractJudgeName(obj.Resource?.Name ?? obj.Host),
                        Url = obj.Href,
                        StartTime = DateTime.SpecifyKind(obj.Start, DateTimeKind.Utc),
                        EndTime = DateTime.SpecifyKind(obj.End, DateTimeKind.Utc),
                        DurationSeconds = (int)obj.Duration
                    });
                }
            }

            await _context.SaveChangesAsync();
            _logger.LogInformation("Synced {Count} contests from CLIST", result.Objects.Count);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to sync contests from CLIST");
        }
    }

    private static string ExtractJudgeName(string resourceName) => resourceName switch
    {
        "codeforces.com" => "Codeforces",
        "codechef.com" => "CodeChef",
        "atcoder.jp" => "AtCoder",
        "leetcode.com" => "LeetCode",
        "hackerrank.com" => "HackerRank",
        "hackerearth.com" => "HackerEarth",
        "topcoder.com" => "TopCoder",
        "codingcompetitions.withgoogle.com" => "Google",
        "cses.fi" => "CSES",
        "dmoj.ca" => "DMOJ",
        "toph.co" => "Toph",
        "lightoj.com" => "LightOJ",
        _ => resourceName
    };
}

// CLIST API response models
file class ClistResponse
{
    public List<ClistContest> Objects { get; set; } = [];
}

file class ClistContest
{
    public int Id { get; set; }
    public string Event { get; set; } = string.Empty;
    public string Href { get; set; } = string.Empty;
    public string Host { get; set; } = string.Empty;
    public DateTime Start { get; set; }
    public DateTime End { get; set; }
    public double Duration { get; set; }
    public ClistResource? Resource { get; set; }
}

file class ClistResource
{
    public string Name { get; set; } = string.Empty;
}

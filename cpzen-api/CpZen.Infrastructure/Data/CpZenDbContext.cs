using Microsoft.EntityFrameworkCore;
using CpZen.Core.Entities;

namespace CpZen.Infrastructure.Data;

public class CpZenDbContext : DbContext
{
    public CpZenDbContext(DbContextOptions<CpZenDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<CodeSnippet> CodeSnippets => Set<CodeSnippet>();
    public DbSet<Template> Templates => Set<Template>();
    public DbSet<Contest> Contests => Set<Contest>();
    public DbSet<ContestBookmark> ContestBookmarks => Set<ContestBookmark>();
    public DbSet<SubmissionLog> SubmissionLogs => Set<SubmissionLog>();
    public DbSet<AlgorithmTracker> AlgorithmTrackers => Set<AlgorithmTracker>();
    public DbSet<JudgeProfile> JudgeProfiles => Set<JudgeProfile>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User
        modelBuilder.Entity<User>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique();
            e.HasIndex(u => u.SupabaseUid).IsUnique();
        });

        // CodeSnippet
        modelBuilder.Entity<CodeSnippet>(e =>
        {
            e.HasOne(cs => cs.User)
             .WithMany(u => u.CodeSnippets)
             .HasForeignKey(cs => cs.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(cs => cs.UserId);
            e.HasIndex(cs => cs.Language);
            e.HasIndex(cs => cs.TopicTag);
        });

        // Template
        modelBuilder.Entity<Template>(e =>
        {
            e.HasOne(t => t.User)
             .WithMany(u => u.Templates)
             .HasForeignKey(t => t.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(t => t.UserId);
            e.HasIndex(t => t.Category);
        });

        // Contest
        modelBuilder.Entity<Contest>(e =>
        {
            e.HasIndex(c => c.ExternalId).IsUnique();
            e.HasIndex(c => c.StartTime);
            e.HasIndex(c => c.Judge);
        });

        // ContestBookmark
        modelBuilder.Entity<ContestBookmark>(e =>
        {
            e.HasOne(cb => cb.User)
             .WithMany(u => u.ContestBookmarks)
             .HasForeignKey(cb => cb.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasOne(cb => cb.Contest)
             .WithMany(c => c.Bookmarks)
             .HasForeignKey(cb => cb.ContestId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(cb => new { cb.UserId, cb.ContestId }).IsUnique();
        });

        // SubmissionLog
        modelBuilder.Entity<SubmissionLog>(e =>
        {
            e.HasOne(s => s.User)
             .WithMany(u => u.SubmissionLogs)
             .HasForeignKey(s => s.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(s => s.UserId);
            e.HasIndex(s => s.SubmittedAt);
        });

        // AlgorithmTracker
        modelBuilder.Entity<AlgorithmTracker>(e =>
        {
            e.HasOne(a => a.User)
             .WithMany(u => u.AlgorithmTrackers)
             .HasForeignKey(a => a.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(a => new { a.UserId, a.AlgorithmName }).IsUnique();
        });

        // JudgeProfile
        modelBuilder.Entity<JudgeProfile>(e =>
        {
            e.HasOne(j => j.User)
             .WithMany(u => u.JudgeProfiles)
             .HasForeignKey(j => j.UserId)
             .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(j => new { j.UserId, j.JudgeName }).IsUnique();
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = DateTime.UtcNow;
            }
        }
        return base.SaveChangesAsync(cancellationToken);
    }
}

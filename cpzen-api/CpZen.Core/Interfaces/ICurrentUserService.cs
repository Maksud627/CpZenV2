namespace CpZen.Core.Interfaces;

public interface ICurrentUserService
{
    string? SupabaseUid { get; }
    Task<Guid?> GetUserIdAsync();
}

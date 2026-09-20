using System.Security.Claims;
using CpZen.Core.Entities;
using CpZen.Core.Interfaces;

namespace CpZen.API.Services;

public class CurrentUserService : ICurrentUserService
{
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly IRepository<User> _userRepo;
    
    private Guid? _cachedUserId;
    private bool _userIdFetched;

    public CurrentUserService(IHttpContextAccessor httpContextAccessor, IRepository<User> userRepo)
    {
        _httpContextAccessor = httpContextAccessor;
        _userRepo = userRepo;
    }

    public string? SupabaseUid => _httpContextAccessor.HttpContext?.User?.FindFirstValue("sub") ?? _httpContextAccessor.HttpContext?.User?.FindFirstValue(ClaimTypes.NameIdentifier);

    public async Task<Guid?> GetUserIdAsync()
    {
        if (_userIdFetched)
        {
            return _cachedUserId;
        }

        var uid = SupabaseUid;
        if (uid == null)
        {
            _userIdFetched = true;
            return null;
        }

        var users = await _userRepo.FindAsync(u => u.SupabaseUid == uid);
        var user = users.FirstOrDefault();
        
        if (user == null)
        {
            var email = _httpContextAccessor.HttpContext?.User?.FindFirstValue("email") ?? "unknown@example.com";
            user = new User
            {
                SupabaseUid = uid,
                Email = email,
                DisplayName = email.Split('@')[0]
            };
            await _userRepo.AddAsync(user);
        }

        _cachedUserId = user.Id;
        _userIdFetched = true;

        return _cachedUserId;
    }
}

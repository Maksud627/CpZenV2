using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using CpZen.Core.DTOs;
using CpZen.Core.Entities;
using CpZen.Core.Interfaces;

namespace CpZen.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AuthController : ControllerBase
{
    private readonly IRepository<User> _userRepo;

    public AuthController(IRepository<User> userRepo)
    {
        _userRepo = userRepo;
    }

    /// <summary>
    /// Called after Supabase login to ensure user exists in our DB.
    /// Creates user record if first login.
    /// </summary>
    [HttpPost("sync")]
    public async Task<ActionResult<UserProfileDto>> SyncUser()
    {
        var supabaseUid = User.FindFirst("sub")?.Value;
        var email = User.FindFirst("email")?.Value;

        if (supabaseUid is null || email is null)
            return Unauthorized();

        var users = await _userRepo.FindAsync(u => u.SupabaseUid == supabaseUid);
        var user = users.FirstOrDefault();

        if (user is null)
        {
            // First login — create user
            user = new User
            {
                SupabaseUid = supabaseUid,
                Email = email,
                DisplayName = email.Split('@')[0]
            };
            await _userRepo.AddAsync(user);
        }

        var snippetCount = 0; // Will be populated via separate query in production
        var templateCount = 0;

        return Ok(new UserProfileDto(
            user.Id, user.Email, user.DisplayName,
            user.AvatarUrl, snippetCount, templateCount, user.CreatedAt
        ));
    }

    [HttpGet("me")]
    public async Task<ActionResult<UserProfileDto>> GetMe()
    {
        var supabaseUid = User.FindFirst("sub")?.Value;
        if (supabaseUid is null) return Unauthorized();

        var users = await _userRepo.FindAsync(u => u.SupabaseUid == supabaseUid);
        var user = users.FirstOrDefault();
        if (user is null) return NotFound();

        return Ok(new UserProfileDto(
            user.Id, user.Email, user.DisplayName,
            user.AvatarUrl, 0, 0, user.CreatedAt
        ));
    }

    [HttpPut("me")]
    public async Task<ActionResult<UserProfileDto>> UpdateProfile(UpdateUserProfileDto dto)
    {
        var supabaseUid = User.FindFirst("sub")?.Value;
        if (supabaseUid is null) return Unauthorized();

        var users = await _userRepo.FindAsync(u => u.SupabaseUid == supabaseUid);
        var user = users.FirstOrDefault();
        if (user is null) return NotFound();

        if (dto.DisplayName is not null) user.DisplayName = dto.DisplayName;
        if (dto.AvatarUrl is not null) user.AvatarUrl = dto.AvatarUrl;

        await _userRepo.UpdateAsync(user);

        return Ok(new UserProfileDto(
            user.Id, user.Email, user.DisplayName,
            user.AvatarUrl, 0, 0, user.CreatedAt
        ));
    }
}

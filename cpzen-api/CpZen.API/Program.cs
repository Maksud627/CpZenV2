using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using CpZen.Core.Interfaces;
using CpZen.Infrastructure.Data;
using CpZen.Infrastructure.Services;
using DotNetEnv;

Env.Load("../../.env"); // Loads .env from the root of the repo (e:\Dev\CpZenV2\.env)

var builder = WebApplication.CreateBuilder(args);

// ─── Database ────────────────────────────────────────────────────────
builder.Services.AddDbContext<CpZenDbContext>(options =>
    options.UseInMemoryDatabase("CpZenDb"));

// ─── Repository (generic, open) ─────────────────────────────────────
builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));

// ─── Services ────────────────────────────────────────────────────────
builder.Services.AddHttpClient<IContestService, ClistContestService>();
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUserService, CpZen.API.Services.CurrentUserService>();
builder.Services.AddScoped<ISnippetService, CpZen.Core.Services.SnippetService>();
builder.Services.AddScoped<ITemplateService, CpZen.Core.Services.TemplateService>();
builder.Services.AddScoped<IAlgorithmTrackerService, CpZen.Core.Services.AlgorithmTrackerService>();

// ─── Authentication (Supabase JWT) ──────────────────────────────────
var supabaseUrl = builder.Configuration["Supabase:Url"] ?? builder.Configuration["SUPABASE_URL"] ?? "";
var supabaseSecretKey = builder.Configuration["Supabase:SecretKey"] ?? builder.Configuration["SUPABASE_SECRET_KEY"] ?? "";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = $"{supabaseUrl}/auth/v1",
            ValidateAudience = true,
            ValidAudience = "authenticated",
            ValidateIssuerSigningKey = false,
            SignatureValidator = delegate(string token, TokenValidationParameters parameters)
            {
                var jwt = new System.IdentityModel.Tokens.Jwt.JwtSecurityToken(token);
                return jwt;
            },
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(5)
        };
    });

builder.Services.AddAuthorization();

// ─── CORS ────────────────────────────────────────────────────────────
builder.Services.AddCors(options =>
{
    options.AddPolicy("CpZenCors", policy =>
    {
        var allowedOrigins = builder.Configuration
            .GetSection("Cors:AllowedOrigins").Get<string[]>()
            ?? ["http://localhost:4200"];

        policy.WithOrigins(allowedOrigins)
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();
    });
});

// ─── Controllers & Swagger ──────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "CpZen API", Version = "v1" });
});

var app = builder.Build();

// ─── Middleware Pipeline ─────────────────────────────────────────────
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("CpZenCors");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// ─── Auto-migrate in development ─────────────────────────────────────
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<CpZenDbContext>();
    await db.Database.EnsureCreatedAsync();
    var contestService = scope.ServiceProvider.GetRequiredService<IContestService>();
    await contestService.SyncContestsFromClistAsync();
}

app.Run();

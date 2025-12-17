using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using SampleApi.Models;

namespace SampleApi.Services
{
    public class AuthService
    {
        private readonly IConfiguration _configuration;

        public AuthService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string GenerateJwtToken(UserAccessTable user)
        {
            var securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_configuration["Jwt:Key"] ?? "default_very_secure_secret_key_1234567890")
            );
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.NetworkId),
                new Claim(ClaimTypes.Role, user.Role)
            };

            // 3. Determine Token Expiration (Lifetime)
            // Reads the LifetimeMinutes value from configuration (e.g., 1 minute for testing)
            if (!int.TryParse(_configuration["Jwt:LifetimeMinutes"], out var lifetimeMinutes))
            {
                // Fallback: If configuration is missing or invalid, default to 30 minutes
                lifetimeMinutes = 30; 
            }

            var token = new JwtSecurityToken(
                _configuration["Jwt:Issuer"],
                _configuration["Jwt:Audience"],
                claims,
                expires: DateTime.Now.AddMinutes(lifetimeMinutes), // Token valid for 30 minutes
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
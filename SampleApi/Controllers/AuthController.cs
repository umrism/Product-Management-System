using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SampleApi.Data;
using SampleApi.Services;

namespace SampleApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly AuthService _authService;

        public AuthController(ApplicationDbContext context, AuthService authService)
        {
            _context = context;
            _authService = authService;
        }

        // POST: api/Auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login()
        {
            // **Simulate network authentication and retrieval of NetworkId**
            // In a real scenario, this is where you'd perform domain/AD authentication.
            // For this sample, we just use the NetworkId provided in the request body.
            // request.NetworkId will be provided by the UI during the initial unauthenticated access.
            string networkId = "TESTDOMAIN\\userA";

            // 1. Check access against UserAccessTable
            var user = await _context.UserAccessTable
                .FirstOrDefaultAsync(u => u.NetworkId == networkId);

            if (user == null)
            {
                // Unauthorized - NetworkId not found in access table
                return Unauthorized(new { message = $"Unauthorized access. {networkId} not registered." });
            }

            // 2. Authorized - Generate and return access token
            var token = _authService.GenerateJwtToken(user);

            return Ok(new { token, user.NetworkId, user.Role });
        }
    }

    public class LoginRequest
    {
        public string NetworkId { get; set; } // The network identifier passed from the client
    }
}
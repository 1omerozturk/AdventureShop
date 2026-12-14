using AdventureShop.Application.Features.Auth.Commands;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace AdventureShop.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController(ISender sender) : ControllerBase
    {
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterCommand command)
        {
            var result = await sender.Send(command);
            return result.Succeeded ? Ok(result) : BadRequest(result);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginCommand command)
        {
            var result = await sender.Send(command);
            return result.Succeeded ? Ok(result) : Unauthorized(result);
        }

        [Authorize]
        [HttpGet]
        public IActionResult Me() => Ok(new
        {
            name = User.Identity?.Name,
            roles = User.Claims.Where(c => c.Type.EndsWith("/role")).Select(c => c.Value)
        });

    }
}

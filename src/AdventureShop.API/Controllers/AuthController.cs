using AdventureShop.Application.Features.Auth.Commands;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace AdventureShop.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController(ISender sender) : ControllerBase
    {
        [HttpPost]
        public async Task<IActionResult> Register(RegisterCommand command)
        {
            var result = await sender.Send(command);
            return result.Succeeded ? Ok(result) : BadRequest(result);
        }

        [HttpPost]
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

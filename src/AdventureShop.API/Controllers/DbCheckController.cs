using AdventureShop.Application.Common.Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AdventureShop.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DbCheckController(IApplicationDbContext db) : ControllerBase
    {
        [HttpGet]
        public async Task<IActionResult> Get(CancellationToken ct) => Ok(new
        {
            products = await db.Products.CountAsync(),
            customer = await db.Customers.CountAsync(),
        });
    }
}

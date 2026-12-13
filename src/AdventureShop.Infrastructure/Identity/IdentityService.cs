using AdventureShop.Application.Common.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.Security.Claims;
using System.Text;

namespace AdventureShop.Infrastructure.Identity
{
    public class IdentityService
    (
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        IOptions<JwtSettings> jwtOptions) : IIdentityService
    {
        private const string DefaultRole = "User";
        private readonly JwtSettings _jwt = jwtOptions.Value;

        public async Task<AuthResult> RegisterAsync(string email, string password, string firstName, string lastName)
        {
            var user = new ApplicationUser
            {
                UserName = email,
                Email = email,
                FirstName = firstName,
                LastName = lastName
            };

            var create = await userManager.CreateAsync(user, password);
            if (!create.Succeeded)
                return AuthResult.Failure(create.Errors.Select(e => e.Description).ToArray());
            if (!await roleManager.RoleExistsAsync(DefaultRole))
                await roleManager.CreateAsync(new IdentityRole(DefaultRole));

            return await CreateTokenAsync(user);
        }

        public async Task<AuthResult> LoginAsync(string email, string password)
        {
            var user = await userManager.FindByEmailAsync(email);
            if (user is null || !await userManager.CheckPasswordAsync(user, password))
                return AuthResult.Failure("E-posta veya şifre hatalı.");
            return await CreateTokenAsync(user);
        }

        private async Task<AuthResult> CreateTokenAsync(ApplicationUser user)
        {
            var roles = await userManager.GetRolesAsync(user);
            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, user.Id),
                new(ClaimTypes.Email, user.Email!),
                new(ClaimTypes.Name, $"{user.FirstName} {user.LastName}".Trim())
            };

            claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));

            var expires = DateTime.UtcNow.AddMinutes(_jwt.ExpiryMinutes);
            var descriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = expires,
                Issuer = _jwt.Issuer,
                Audience = _jwt.Audience,
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Secret)),
                    SecurityAlgorithms.HmacSha256)
            };

            var token = new JsonWebTokenHandler().CreateToken(descriptor);
            return AuthResult.Success(token, expires);

        }
    }

}

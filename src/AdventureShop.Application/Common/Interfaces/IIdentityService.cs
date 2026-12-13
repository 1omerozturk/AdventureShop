using System;
using System.Collections.Generic;
using System.Text;

namespace AdventureShop.Application.Common.Interfaces
{

    public record AuthResult(bool Succeeded, string? Token, DateTime? ExpiresAtUtc, string[] Errors)
    {

        public static AuthResult Success(string token, DateTime expires) => new(true, token, expires, []);
        public static AuthResult Failure(params string[] errors) => new(false, null, null, errors);
    }


    public interface IIdentityService
    {
        Task<AuthResult> RegisterAsync(string email, string password, string firstName, string lastName);
        Task<AuthResult> LoginAsync(string email, string password);
    }
}

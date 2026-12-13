using AdventureShop.Application.Common.Interfaces;
using FluentValidation;
using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace AdventureShop.Application.Features.Auth.Commands
{
    public record LoginCommand(string Email, string Password) : IRequest<AuthResult>;

    public class LoginCommandValidator : AbstractValidator<LoginCommand>
    {
        public LoginCommandValidator()
        {
            RuleFor(x => x.Email).NotEmpty().EmailAddress();
            RuleFor(x => x.Password).NotEmpty();
        }
    }
    public class LoginCommandHandler(IIdentityService identity) : IRequestHandler<LoginCommand, AuthResult>
    {
        public Task<AuthResult> Handle(LoginCommand r, CancellationToken ct) => identity.LoginAsync(r.Email, r.Password);
    }
}

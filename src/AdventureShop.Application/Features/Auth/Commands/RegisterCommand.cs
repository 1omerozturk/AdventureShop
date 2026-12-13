using AdventureShop.Application.Common.Interfaces;
using FluentValidation;
using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace AdventureShop.Application.Features.Auth.Commands
{
    public record RegisterCommand(string Email, string Password, string FirstName, string LastName) : IRequest<AuthResult>;

    public class RegisterCommandValidator : AbstractValidator<RegisterCommand>
    {
        public RegisterCommandValidator()
        {
            RuleFor(x => x.Email).NotEmpty().EmailAddress();
            RuleFor(x => x.Password).NotEmpty().MinimumLength(8);
            RuleFor(x => x.FirstName).NotEmpty().MaximumLength(50);
            RuleFor(x => x.LastName).NotEmpty().MaximumLength(50);
        }
    }
    public class RegisterCommandHandler(IIdentityService identity) : IRequestHandler<RegisterCommand, AuthResult>
    {
        public Task<AuthResult> Handle(RegisterCommand r, CancellationToken ct) => identity.RegisterAsync(r.Email, r.Password, r.FirstName, r.LastName);
    }
}

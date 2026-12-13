using AdventureShop.Application.Common.Interfaces;
using AdventureShop.Infrastructure.Identity;
using AdventureShop.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace AdventureShop.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructure(
            this IServiceCollection services, IConfiguration configuration)
        {
            // iş verisi : AdventureWorks
            services.AddDbContext<AdventureWorksContext>(options =>
            options.UseSqlServer(configuration.GetConnectionString("AdventureWorks")));
            services.AddScoped<IApplicationDbContext>(sp =>
            sp.GetRequiredService<AdventureWorksContext>());

            // kimlik: Ayrı Veritabanı
            services.AddDbContext<AppIdentityDbContext>(o =>
            o.UseSqlServer(configuration.GetConnectionString("Identity")));

            services.AddIdentityCore<ApplicationUser>(o =>
            {
                o.Password.RequiredLength = 8;
                o.User.RequireUniqueEmail = true;
            })
                .AddRoles<IdentityRole>()
                .AddEntityFrameworkStores<AppIdentityDbContext>();

            services.Configure<JwtSettings>(configuration.GetSection(JwtSettings.SectionName));
            services.AddScoped<IIdentityService, IdentityService>();

            return services;
        }
    }
}

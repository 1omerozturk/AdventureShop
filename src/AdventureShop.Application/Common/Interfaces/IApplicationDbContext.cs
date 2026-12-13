using AdventureShop.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace AdventureShop.Application.Common.Interfaces
{
    public interface IApplicationDbContext
    {
        DbSet<Product> Products { get; }
        DbSet<ProductCategory> ProductCategories { get; }
        DbSet<ProductSubcategory> ProductSubcategories { get; }
        DbSet<Customer> Customers { get; }
        DbSet<Person> People { get; }
        DbSet<EmailAddress> EmailAddresses { get; }

        Task<int> SaveChangesAsync(CancellationToken cancellationToken);
    }
}

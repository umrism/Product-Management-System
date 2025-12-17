using Microsoft.EntityFrameworkCore;
using SampleApi.Models;

namespace SampleApi.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Product> Products { get; set; }
        public DbSet<UserAccessTable> UserAccessTable { get; set; }
       
        public DbSet<ProductFile> ProductFiles { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // --- RECOMMENDED FIX: Configure decimal precision for Product Price ---
            modelBuilder.Entity<Product>()
                .Property(p => p.Price)
                .HasPrecision(18, 2); // 18 total digits, 2 digits after the decimal point
            // ----
            // Seed initial data for UserAccessTable
            modelBuilder.Entity<UserAccessTable>().HasData(
                new UserAccessTable { Id = 1, NetworkId = "TESTDOMAIN\\userA", Role = "Admin" },
                new UserAccessTable { Id = 2, NetworkId = "TESTDOMAIN\\userB", Role = "User" }
            );

            base.OnModelCreating(modelBuilder);
        }
    }
}
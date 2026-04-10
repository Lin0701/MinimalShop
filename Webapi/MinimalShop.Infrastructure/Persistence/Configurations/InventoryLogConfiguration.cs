using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MinimalShop.Domain.Entities;

namespace MinimalShop.Infrastructure.Persistence.Configurations
{
    public class InventoryLogConfiguration : IEntityTypeConfiguration<InventoryLog>
    {
        public void Configure(EntityTypeBuilder<InventoryLog> builder)
        {
            builder.HasKey(l => l.Id);

            builder.Property(l => l.ProductName)
                .HasMaxLength(200);

            builder.Property(l => l.SkuCode)
                .HasMaxLength(100);

            builder.Property(l => l.Type)
                .HasMaxLength(50);

            builder.Property(l => l.Operator)
                .HasMaxLength(100);
        }
    }
}

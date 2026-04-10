using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MinimalShop.Domain.Entities;

namespace MinimalShop.Infrastructure.Persistence.Configurations
{
    public class SkuConfiguration : IEntityTypeConfiguration<Sku>
    {
        public void Configure(EntityTypeBuilder<Sku> builder)
        {
            builder.HasKey(s => s.Id);

            builder.Property(s => s.SkuCode)
                .HasMaxLength(100)
                .IsRequired();

            builder.Property(s => s.Color)
                .HasMaxLength(50);

            builder.Property(s => s.Size)
                .HasMaxLength(50);
        }
    }
}

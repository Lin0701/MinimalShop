using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MinimalShop.Domain.Entities;

namespace MinimalShop.Infrastructure.Persistence.Configurations
{
    public class OrderItemConfiguration : IEntityTypeConfiguration<OrderItem>
    {
        public void Configure(EntityTypeBuilder<OrderItem> builder)
        {
            builder.HasKey(oi => oi.Id);

            builder.Property(oi => oi.ProductName)
                .HasMaxLength(200)
                .IsRequired();

            builder.Property(oi => oi.Price)
                .HasPrecision(18, 2);

            builder.Property(oi => oi.SkuCode)
                .HasMaxLength(100);

            builder.Property(oi => oi.Color)
                .HasMaxLength(50);

            builder.Property(oi => oi.Size)
                .HasMaxLength(50);
        }
    }
}

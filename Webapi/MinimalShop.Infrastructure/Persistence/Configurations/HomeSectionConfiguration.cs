using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MinimalShop.Domain.Entities;

namespace MinimalShop.Infrastructure.Persistence.Configurations
{
    public class HomeSectionConfiguration : IEntityTypeConfiguration<HomeSection>
    {
        public void Configure(EntityTypeBuilder<HomeSection> builder)
        {
            builder.HasKey(s => s.Id);

            builder.Property(s => s.Type)
                .HasMaxLength(50)
                .IsRequired();

            builder.Property(s => s.Title)
                .HasMaxLength(200);
        }
    }
}

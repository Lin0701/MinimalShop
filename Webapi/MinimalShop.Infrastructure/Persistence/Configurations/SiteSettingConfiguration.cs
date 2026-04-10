using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MinimalShop.Domain.Entities;

namespace MinimalShop.Infrastructure.Persistence.Configurations
{
    public class SiteSettingConfiguration : IEntityTypeConfiguration<SiteSetting>
    {
        public void Configure(EntityTypeBuilder<SiteSetting> builder)
        {
            builder.HasKey(s => s.Id);

            builder.Property(s => s.LogoText)
                .HasMaxLength(50);

            builder.HasMany(s => s.HomeSections)
                .WithOne()
                .HasForeignKey(hs => hs.SiteSettingId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}

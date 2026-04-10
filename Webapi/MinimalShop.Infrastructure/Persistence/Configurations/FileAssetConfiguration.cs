using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MinimalShop.Domain.Entities;

namespace MinimalShop.Infrastructure.Persistence.Configurations
{
    public class FileAssetConfiguration : IEntityTypeConfiguration<FileAsset>
    {
        public void Configure(EntityTypeBuilder<FileAsset> builder)
        {
            builder.HasKey(f => f.Id);

            builder.Property(f => f.FileName)
                .HasMaxLength(255)
                .IsRequired();

            builder.Property(f => f.OriginalFileName)
                .HasMaxLength(255);

            builder.Property(f => f.FilePath)
                .HasMaxLength(500)
                .IsRequired();

            builder.Property(f => f.ContentType)
                .HasMaxLength(100);
        }
    }
}

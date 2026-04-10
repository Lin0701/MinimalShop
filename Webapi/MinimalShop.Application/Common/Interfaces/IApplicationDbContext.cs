using Microsoft.EntityFrameworkCore;
using MinimalShop.Domain.Entities;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Common.Interfaces
{
    public interface IApplicationDbContext
    {
        DbSet<Product> Products { get; set; }
        DbSet<Sku> Skus { get; set; }
        DbSet<Category> Categories { get; set; }
        DbSet<Collection> Collections { get; set; }
        DbSet<Color> Colors { get; set; }
        DbSet<Order> Orders { get; }
        DbSet<OrderItem> OrderItems { get; }
        DbSet<Coupon> Coupons { get; }
        DbSet<User> Users { get; }
        DbSet<InventoryLog> InventoryLogs { get; }
        DbSet<Announcement> Announcements { get; }
        DbSet<UserNotificationStatus> UserNotificationStatuses { get; }
        DbSet<SiteSetting> SiteSettings { get; }
        DbSet<HomeSection> HomeSections { get; }
        DbSet<FileAsset> FileAssets { get; }
        DbSet<Role> Roles { get; }
        DbSet<UserRole> UserRoles { get; }
        DbSet<Size> Sizes { get; }
        DbSet<UserAddress> UserAddresses { get; }

        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);

        Task BeginTransactionAsync(CancellationToken cancellationToken = default);
        Task CommitTransactionAsync(CancellationToken cancellationToken = default);
        Task RollbackTransactionAsync(CancellationToken cancellationToken = default);
    }
}

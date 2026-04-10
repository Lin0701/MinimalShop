using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using MinimalShop.Domain.Constants;
using MinimalShop.Domain.Entities;
using MinimalShop.Infrastructure.Persistence;
using MinimalShop.Application.Common.Security;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace MinimalShop.DbInitializer
{
    class Program
    {
        static async Task Main(string[] args)
        {
            Console.WriteLine("=== MinimalShop 資料庫初始化工具 ===");

            var configuration = new ConfigurationBuilder()
                .SetBasePath(AppDomain.CurrentDomain.BaseDirectory)
                .AddJsonFile("appsettings.json", optional: true)
                .Build();

            var connectionString = configuration.GetConnectionString("DefaultConnection") 
                ?? "Server=(localdb)\\mssqllocaldb;Database=MinimalShopDb;Trusted_Connection=True;MultipleActiveResultSets=true";

            Console.WriteLine($"使用連線字串: {connectionString}");

            var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
            optionsBuilder.UseSqlServer(connectionString);

            using var context = new AppDbContext(optionsBuilder.Options);

            Console.WriteLine("正在刪除現有資料庫...");
            await context.Database.EnsureDeletedAsync();
            
            Console.WriteLine("正在建立新資料庫與結構...");
            await context.Database.EnsureCreatedAsync();

            Console.WriteLine("正在植入初始資料...");
            await SeedData(context);

            Console.WriteLine("=== 初始化完成！ ===");
        }

        private static async Task SeedData(AppDbContext context)
        {
            // 1. 建立角色
            var adminRole = new Role { Name = "admin", Description = "系統管理員" };
            var userRole = new Role { Name = "user", Description = "一般會員" };
            context.Roles.AddRange(adminRole, userRole);

            // 2. 會員
            var adminUser = new User 
            { 
                Name = "系統管理員", 
                Email = "admin@minimal.com", 
                PasswordHash = PasswordHasher.HashPassword("admin123"),
                IsActive = true 
            };
            context.Users.Add(adminUser);

            // 關聯管理員角色
            context.UserRoles.Add(new UserRole { UserId = adminUser.Id, RoleId = adminRole.Id });

            // 3. 分類
            var catTop = new Category { Name = "上衣" };
            var catBottom = new Category { Name = "下身" };
            context.Categories.AddRange(catTop, catBottom, new Category { Name = "外套" }, new Category { Name = "配件" });

            // 4. 尺寸 (新增)
            var sizes = new List<Size>
            {
                new Size { Name = "S", Description = "Small", SortOrder = 1 },
                new Size { Name = "M", Description = "Medium", SortOrder = 2 },
                new Size { Name = "L", Description = "Large", SortOrder = 3 },
                new Size { Name = "XL", Description = "Extra Large", SortOrder = 4 },
                new Size { Name = "F", Description = "Free Size", SortOrder = 5 }
            };
            context.Sizes.AddRange(sizes);

            // 5. 顏色
            var colors = new List<Color>
            {
                new Color { Name = "白色", Code = "WHT" },
                new Color { Name = "黑色", Code = "BLK" },
                new Color { Name = "灰色", Code = "GRY" },
                new Color { Name = "米色", Code = "BGE" },
                new Color { Name = "燕麥色", Code = "OAT" },
                new Color { Name = "炭灰色", Code = "CHR" },
                new Color { Name = "深藍色", Code = "NVY" },
                new Color { Name = "軍綠色", Code = "KHK" },
                new Color { Name = "咖啡色", Code = "BRW" },
                new Color { Name = "酒紅色", Code = "WINE" }
            };
            context.Colors.AddRange(colors);

            // 5. 建立圖片資源
            var imgHero = new FileAsset { FileName = "hero.jpg", FilePath = "/uploads/seed-hero.jpg", ContentType = "image/jpeg" };
            var imgTshirt = new FileAsset { FileName = "tshirt.jpg", FilePath = "/uploads/seed-tshirt.jpg", ContentType = "image/jpeg" };
            var imgAbout = new FileAsset { FileName = "about.jpg", FilePath = "/uploads/seed-about.jpg", ContentType = "image/jpeg" };
            var imgCatTop = new FileAsset { FileName = "cat-top.jpg", FilePath = "/uploads/seed-cat-top.jpg", ContentType = "image/jpeg" };
            context.FileAssets.AddRange(imgHero, imgTshirt, imgAbout, imgCatTop);

            // 6. 產品
            var product = new Product
            {
                Name = "極簡有機棉素面 T-Shirt",
                BaseSku = "TSHIRT-01",
                Price = 590,
                Description = "使用 100% 有機棉製成，透氣舒適。",
                Category = catTop,
                Gender = Genders.Neutral,
                Status = ProductStatus.Active,
                ImageAssetIds = new List<Guid> { imgTshirt.Id },
                Colors = new List<string> { "白色", "黑色" },
                Sizes = new List<string> { "S", "M", "L" }
            };
            
            // 衍生一些 SKU
            foreach(var cObj in colors.Where(x => new[] { "白色", "黑色" }.Contains(x.Name))) {
                foreach(var s in new[] { "S", "M", "L" }) {
                    product.Skus.Add(new Sku { SkuCode = $"TSHIRT-01-{cObj.Code}-{s}", Color = cObj.Name, Size = s, Stock = 50 });
                }
            }
            context.Products.Add(product);

            // 7. 網站設定
            var setting = new SiteSetting 
            { 
                LogoText = "MINIMAL SHOP",
                FreeShippingThreshold = 1000,
                DefaultShippingFee = 100,
                ContactEmail = "service@minimal.com",
                ContactPhone = "02-2345-6789",
                Announcement = "✨ 2026 春夏系列全新上架，全館消費滿 NT$1,000 免運 ✨"
            };
            
            setting.HomeSections.Add(new HomeSection
            {
                SiteSettingId = setting.Id,
                Type = SectionTypes.Hero,
                Title = "2026 春夏系列",
                Subtitle = "探索簡約與舒適的完美結合",
                ImageAssetId = imgHero.Id,
                BtnText = "立即選購",
                IsVisible = true,
                Order = 1
            });
            setting.HomeSections.Add(new HomeSection
            {
                Type = SectionTypes.Featured,
                Title = "本季熱銷精選",
                ConfigurationJson = $"{{\"productIds\": [\"{product.Id}\"]}}",
                Order = 2
            });
            setting.HomeSections.Add(new HomeSection
            {
                Type = SectionTypes.Categories,
                Title = "瀏覽熱門分類",
                ConfigurationJson = "[{\"label\":\"上衣\",\"categoryValue\":\"上衣\",\"imageAssetId\":\"" + imgCatTop.Id + "\"},{\"label\":\"下身\",\"categoryValue\":\"下身\"}]",
                Order = 3
            });
            setting.HomeSections.Add(new HomeSection
            {
                Type = SectionTypes.About,
                Title = "關於我們的美學",
                Content = "追求高品質材質與純粹設計。",
                ImageAssetId = imgAbout.Id,
                Order = 4
            });

            context.SiteSettings.Add(setting);
            await context.SaveChangesAsync();
        }
    }
}

using AutoMapper;
using MinimalShop.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;

namespace MinimalShop.Application.Common.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<Product, ProductDto>()
                .ForMember(d => d.Category, opt => opt.MapFrom(s => s.Category != null ? s.Category.Name : ""))
                .ForMember(d => d.Collections, opt => opt.MapFrom(s => s.Collections));
            
            CreateMap<Sku, SkuDto>();
            CreateMap<Category, CategoryDto>();
            CreateMap<Color, ColorDto>();
            CreateMap<Collection, CollectionDto>();
            CreateMap<Size, SizeDto>();
            CreateMap<Order, OrderDto>();
            CreateMap<OrderItem, OrderItemDto>();
            CreateMap<Coupon, CouponDto>();
            CreateMap<InventoryLog, InventoryLogDto>();
            CreateMap<Announcement, AnnouncementDto>();
            CreateMap<SiteSetting, SiteSettingDto>();
            CreateMap<HomeSection, HomeSectionDto>();
            CreateMap<Role, RoleDto>();
            CreateMap<UserAddress, UserAddressDto>();
            
            CreateMap<User, UserDto>()
                .ForMember(d => d.Roles, opt => opt.MapFrom(s => s.UserRoles.Select(ur => ur.Role)))
                .ForMember(d => d.Addresses, opt => opt.MapFrom(s => s.Addresses));
            
            CreateMap<FileAsset, FileAssetDto>()
                .ForMember(d => d.Url, opt => opt.MapFrom(s => s.FilePath));
        }
    }

    public class UserAddressDto
    {
        public Guid Id { get; set; }
        public Guid UserId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string RecipientName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string FullAddress { get; set; } = string.Empty;
        public bool IsDefault { get; set; }
    }

    public class RoleDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
    }

    public class SizeDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int SortOrder { get; set; }
    }

    public class FileAssetDto
    {
        public Guid Id { get; set; }
        public string FileName { get; set; } = string.Empty;
        public string ContentType { get; set; } = string.Empty;
        public long FileSize { get; set; }
        public string Url { get; set; } = string.Empty;
    }

    public class UserDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public List<RoleDto> Roles { get; set; } = new();
        public List<UserAddressDto> Addresses { get; set; } = new();
        public string? Address { get; set; }
        public bool IsActive { get; set; }
        public decimal TotalSpent { get; set; } // 消費總額
        public DateTime CreatedAt { get; set; }
    }

    public class ProductDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string BaseSku { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public List<Guid> ImageAssetIds { get; set; } = new();
        public List<string> Colors { get; set; } = new();
        public List<string> Sizes { get; set; } = new();
        public string Status { get; set; } = "上架";
        public string Gender { get; set; } = "中性";
        public List<SkuDto> Skus { get; set; } = new();
        public List<CollectionDto> Collections { get; set; } = new();
    }

    public class SkuDto
    {
        public Guid Id { get; set; }
        public string SkuCode { get; set; } = string.Empty;
        public string Color { get; set; } = string.Empty;
        public string Size { get; set; } = string.Empty;
        public int Stock { get; set; }
        public int LowStockThreshold { get; set; }
    }

    public class CategoryDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
    }

    public class ColorDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
    }

    public class CollectionDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int SortOrder { get; set; }
        public bool ShowInNav { get; set; }
        public Guid? BannerImageAssetId { get; set; }
    }

    public class OrderDto
    {
        public Guid Id { get; set; }
        public string OrderNumber { get; set; } = string.Empty;
        public Guid? UserId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = "待處理";
        public DateTime CreatedAt { get; set; }
        public List<OrderItemDto> OrderItems { get; set; } = new();
    }

    public class OrderItemDto
    {
        public Guid Id { get; set; }
        public Guid ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string SkuCode { get; set; } = string.Empty;
        public string Color { get; set; } = string.Empty;
        public string Size { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int Quantity { get; set; }
    }

    public class CouponDto
    {
        public Guid Id { get; set; }
        public string Code { get; set; } = string.Empty;
        public string Type { get; set; } = "percentage";
        public decimal Value { get; set; }
        public decimal MinSpend { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime ExpiryDate { get; set; }
        public bool IsActive { get; set; }
        public int UsageLimit { get; set; }
        public int UsedCount { get; set; }
    }

    public class InventoryLogDto
    {
        public Guid Id { get; set; }
        public Guid ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string SkuCode { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public int ChangeAmount { get; set; }
        public int ResultStock { get; set; }
        public string Operator { get; set; } = string.Empty;
        public string? Reason { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class AnnouncementDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public Guid? ImageAssetId { get; set; }
        public string Type { get; set; } = "news";
        public string Scope { get; set; } = "global";
        public string TargetUserId { get; set; } = "all";
        public string? Link { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public bool IsActive { get; set; }
        public int Priority { get; set; }
    }

    public class SiteSettingDto
    {
        public Guid Id { get; set; }
        public string LogoText { get; set; } = "MINIMAL";
        public decimal FreeShippingThreshold { get; set; }
        public decimal DefaultShippingFee { get; set; }
        public string? ContactEmail { get; set; }
        public string? ContactPhone { get; set; }
        public string? Announcement { get; set; }
        public List<HomeSectionDto> HomeSections { get; set; } = new();
    }

    public class HomeSectionDto
    {
        public Guid Id { get; set; }
        public string Type { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string? Subtitle { get; set; }
        public Guid? ImageAssetId { get; set; }
        public string? Content { get; set; }
        public string? BtnText { get; set; }
        public bool IsVisible { get; set; }
        public int Order { get; set; }
        public string? ConfigurationJson { get; set; }
    }
}

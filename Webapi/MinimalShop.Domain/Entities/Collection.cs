using MinimalShop.Domain.Common;
using System.Collections.Generic;

namespace MinimalShop.Domain.Entities
{
    public class Collection : BaseEntity
    {
        public string Name { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty; // 例如: 2026-new-arrivals
        public string? Description { get; set; }
        public Guid? BannerImageAssetId { get; set; }
        public int SortOrder { get; set; }
        public bool IsVisible { get; set; } = true;
        public bool ShowInNav { get; set; } = false; // 是否顯示在頂部導覽列
        
        // Navigation Properties
        public virtual ICollection<Product> Products { get; set; } = new List<Product>();
    }
}

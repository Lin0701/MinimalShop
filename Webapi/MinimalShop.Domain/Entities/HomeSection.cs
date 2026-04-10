using System;
using MinimalShop.Domain.Common;

namespace MinimalShop.Domain.Entities
{
    public class HomeSection : BaseEntity
    {
        public Guid SiteSettingId { get; set; }
        public string Type { get; set; } = string.Empty; // hero, featured, categories, about
        public string Title { get; set; } = string.Empty;
        public string? Subtitle { get; set; }
        public Guid? ImageAssetId { get; set; }
        public string? Content { get; set; }
        public string? BtnText { get; set; }
        public bool IsVisible { get; set; } = true;
        public int Order { get; set; }
        // JSON 儲存特定配置 (如選中的產品 ID 或分類項目)
        public string? ConfigurationJson { get; set; }
    }
}

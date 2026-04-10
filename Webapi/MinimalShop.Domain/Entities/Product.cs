using System.Collections.Generic;
using MinimalShop.Domain.Common;
using MinimalShop.Domain.Constants;

namespace MinimalShop.Domain.Entities
{
    public class Product : BaseEntity
    {
        public string Name { get; set; } = string.Empty;
        public string BaseSku { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Description { get; set; } = string.Empty;
        
        // 商品結構分類 (上衣、下身)
        public Guid? CategoryId { get; set; }
        public virtual Category? Category { get; set; }
        
        // 主題分類集合 (2026新品、Sale、本週排行)
        public virtual ICollection<Collection> Collections { get; set; } = new List<Collection>();

        public List<Guid> ImageAssetIds { get; set; } = new();
        public List<string> Colors { get; set; } = new();
        public List<string> Sizes { get; set; } = new();
        public string Status { get; set; } = ProductStatus.Active;
        public string Gender { get; set; } = Genders.Neutral;

        // Navigation Properties
        public virtual ICollection<Sku> Skus { get; set; } = new List<Sku>();
    }
}

using System;
using MinimalShop.Domain.Common;

namespace MinimalShop.Domain.Entities
{
    public class Sku : BaseEntity
    {
        public Guid ProductId { get; set; }
        public string SkuCode { get; set; } = string.Empty;
        public string Color { get; set; } = string.Empty;
        public string Size { get; set; } = string.Empty;
        public int Stock { get; set; }
        public int LowStockThreshold { get; set; } = 5;

        // Navigation Properties
        public virtual Product? Product { get; set; }

        // Domain Logic
        public void DeductStock(int amount)
        {
            if (amount <= 0) throw new ArgumentException("扣除庫存數量必須大於 0");
            if (Stock < amount) throw new InvalidOperationException($"庫存不足 (SKU: {SkuCode}, 目前剩餘: {Stock})");
            
            Stock -= amount;
            UpdatedAt = DateTime.UtcNow;
        }

        public void AddStock(int amount)
        {
            if (amount <= 0) throw new ArgumentException("增加庫存數量必須大於 0");
            Stock += amount;
            UpdatedAt = DateTime.UtcNow;
        }
    }
}

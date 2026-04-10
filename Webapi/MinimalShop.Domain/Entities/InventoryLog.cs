using System;
using MinimalShop.Domain.Common;

namespace MinimalShop.Domain.Entities
{
    public class InventoryLog : BaseEntity
    {
        public Guid ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string SkuCode { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty; // 進貨, 銷售, 退貨, 調整
        public int ChangeAmount { get; set; }
        public int ResultStock { get; set; }
        public string Operator { get; set; } = string.Empty;
        public string? Reason { get; set; }
    }
}

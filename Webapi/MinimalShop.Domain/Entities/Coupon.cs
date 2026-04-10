using System;
using MinimalShop.Domain.Common;
using MinimalShop.Domain.Constants;

namespace MinimalShop.Domain.Entities
{
    public class Coupon : BaseEntity
    {
        public string Code { get; set; } = string.Empty;
        public string Type { get; set; } = CouponTypes.Percentage;
        public decimal Value { get; set; }
        public decimal MinSpend { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime ExpiryDate { get; set; }
        public bool IsActive { get; set; } = true;
        public int UsageLimit { get; set; } = 100; // 總張數限制
        public int UsedCount { get; set; } = 0; // 已使用張數

        // Domain Logic
        public bool IsValid(decimal orderTotal)
        {
            var now = DateTime.UtcNow;
            return IsActive && 
                   now >= StartDate && 
                   now <= ExpiryDate && 
                   orderTotal >= MinSpend &&
                   (UsageLimit == 0 || UsedCount < UsageLimit); // 檢查張數是否還有剩 (0 為不限)
        }

        public decimal CalculateDiscount(decimal orderTotal)
        {
            if (!IsValid(orderTotal)) return 0;

            if (Type == CouponTypes.Percentage)
            {
                return orderTotal * (Value / 100);
            }
            return Value;
        }
    }
}

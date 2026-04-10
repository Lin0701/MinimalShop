using System;
using MinimalShop.Domain.Common;

namespace MinimalShop.Domain.Entities
{
    public class UserAddress : BaseEntity
    {
        public Guid UserId { get; set; }
        public string Title { get; set; } = string.Empty; // 如：家裡, 公司
        public string RecipientName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string FullAddress { get; set; } = string.Empty;
        public bool IsDefault { get; set; }

        // Navigation
        public virtual User User { get; set; } = null!;
    }
}

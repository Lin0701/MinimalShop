using System;
using System.Collections.Generic;
using MinimalShop.Domain.Common;
using MinimalShop.Domain.Constants;

namespace MinimalShop.Domain.Entities
{
    public class Order : BaseEntity
    {
        public string OrderNumber { get; set; } = string.Empty; // ORD2026032000001
        public Guid? UserId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public string Status { get; set; } = OrderStatus.Pending;

        // Navigation Properties
        public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    }
}

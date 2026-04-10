using MediatR;
using System;
using System.Collections.Generic;

namespace MinimalShop.Application.Orders.Commands.CreateOrder
{
    public class CreateOrderItemDto
    {
        public Guid SkuId { get; set; }
        public int Quantity { get; set; }
    }

    public class CreateOrderCommand : IRequest<Guid>
    {
        public Guid? UserId { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string? CouponCode { get; set; }
        public List<CreateOrderItemDto> Items { get; set; } = new();
    }
}

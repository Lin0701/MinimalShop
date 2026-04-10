using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using MinimalShop.Domain.Constants;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Orders.Commands.CreateOrder
{
    public class CreateOrderCommandHandler : IRequestHandler<CreateOrderCommand, Guid>
    {
        private readonly IApplicationDbContext _context;

        public CreateOrderCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(CreateOrderCommand request, CancellationToken cancellationToken)
        {
            // 1. 取得所有購買項目的 SkuId
            var requestedSkuIds = request.Items.Select(i => i.SkuId).ToList();

            // 2. 從資料庫查出真實的 SKU 實體 (包含產品名稱)
            var dbSkus = await _context.Skus
                .Include(s => s.Product)
                .Where(s => requestedSkuIds.Contains(s.Id))
                .ToListAsync(cancellationToken);

            if (dbSkus.Count == 0) throw new Exception("找不到指定的商品規格");

            decimal originalTotal = 0;
            var orderItems = new List<OrderItem>();

            // 3. 處理每一個購買項
            foreach (var itemRequest in request.Items)
            {
                // 根據 ID 精確匹配資料庫實體
                var targetSku = dbSkus.FirstOrDefault(s => s.Id == itemRequest.SkuId);
                
                if (targetSku == null) continue;

                // 執行扣庫存領域邏輯
                targetSku.DeductStock(itemRequest.Quantity);

                var itemPrice = targetSku.Product?.Price ?? 0;
                var itemTotal = itemPrice * itemRequest.Quantity;
                originalTotal += itemTotal;

                // 建立訂單明細 (確保資料正確性)
                orderItems.Add(new OrderItem
                {
                    ProductId = targetSku.ProductId,
                    ProductName = targetSku.Product?.Name ?? "未知商品",
                    SkuCode = targetSku.SkuCode, // 這裡要用真實從 DB 抓出來的 Code
                    Color = targetSku.Color,
                    Size = targetSku.Size,
                    Price = itemPrice,
                    Quantity = itemRequest.Quantity
                });

                // 建立庫存異動日誌
                _context.InventoryLogs.Add(new InventoryLog
                {
                    ProductId = targetSku.ProductId,
                    ProductName = targetSku.Product?.Name ?? "未知商品",
                    SkuCode = targetSku.SkuCode, // 這裡要用真實從 DB 抓出來的 Code
                    Type = InventoryLogTypes.Sale,
                    ChangeAmount = -itemRequest.Quantity,
                    ResultStock = targetSku.Stock,
                    Operator = request.CustomerName,
                    Reason = "訂單下單銷售"
                });
            }

            // 4. 優惠券處理
            decimal discount = 0;
            if (!string.IsNullOrEmpty(request.CouponCode))
            {
                var coupon = await _context.Coupons
                    .FirstOrDefaultAsync(c => c.Code == request.CouponCode && c.IsActive, cancellationToken);
                
                if (coupon != null && coupon.IsValid(originalTotal))
                {
                    discount = coupon.CalculateDiscount(originalTotal);
                    coupon.UsedCount++;
                }
            }

            // 5. 生成編號與儲存訂單
            var today = DateTime.UtcNow.Date;
            var dateStr = DateTime.UtcNow.ToString("yyyyMMdd");
            var orderCountToday = await _context.Orders.CountAsync(o => o.CreatedAt >= today, cancellationToken);
            
            var order = new Order
            {
                OrderNumber = $"ORD{dateStr}{(orderCountToday + 1).ToString("D5")}",
                UserId = request.UserId,
                CustomerName = request.CustomerName,
                Email = request.Email,
                Address = request.Address,
                TotalAmount = originalTotal - discount,
                Status = OrderStatus.Pending,
                OrderItems = orderItems
            };

            _context.Orders.Add(order);

            return order.Id;
        }
    }
}

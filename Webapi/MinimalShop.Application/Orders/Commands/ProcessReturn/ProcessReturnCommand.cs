using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using MinimalShop.Domain.Constants;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Orders.Commands.ProcessReturn
{
    public class ProcessReturnCommand : IRequest<bool>
    {
        public Guid OrderId { get; set; }
        public string OperatorName { get; set; } = "管理員";
    }

    public class ProcessReturnCommandHandler : IRequestHandler<ProcessReturnCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public ProcessReturnCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(ProcessReturnCommand request, CancellationToken cancellationToken)
        {
            // 1. 取得訂單與明細
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.Id == request.OrderId, cancellationToken);

            if (order == null) throw new Exception("訂單不存在");
            
            if (order.Status != OrderStatus.Completed && order.Status != OrderStatus.ReturnPending)
            {
                throw new InvalidOperationException("目前的訂單狀態無法進行退貨處理");
            }

            // 2. 遍歷明細進行庫存回充
            foreach (var item in order.OrderItems)
            {
                var sku = await _context.Skus
                    .FirstOrDefaultAsync(s => s.SkuCode == item.SkuCode, cancellationToken);

                if (sku != null)
                {
                    sku.AddStock(item.Quantity);

                    // 3. 寫入退貨日誌
                    _context.InventoryLogs.Add(new InventoryLog
                    {
                        ProductId = item.ProductId,
                        ProductName = item.ProductName,
                        SkuCode = item.SkuCode,
                        Type = InventoryLogTypes.Return,
                        ChangeAmount = item.Quantity,
                        ResultStock = sku.Stock,
                        Operator = request.OperatorName,
                        Reason = $"訂單 {order.OrderNumber} 退貨入庫回充"
                    });
                }
            }

            // 4. 更新訂單狀態
            order.Status = OrderStatus.Returned;
            order.UpdatedAt = DateTime.UtcNow;

            return true;
        }
    }
}

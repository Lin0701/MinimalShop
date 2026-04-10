using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using MinimalShop.Domain.Constants;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Inventory.Commands.AdjustStock
{
    public class AdjustStockCommand : IRequest<bool>
    {
        public Guid SkuId { get; set; }
        public int ChangeAmount { get; set; } 
        public string Type { get; set; } = InventoryLogTypes.Adjustment;
        public string Operator { get; set; } = "管理員";
        public string? Reason { get; set; }
    }

    public class AdjustStockCommandHandler : IRequestHandler<AdjustStockCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public AdjustStockCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(AdjustStockCommand request, CancellationToken cancellationToken)
        {
            var sku = await _context.Skus
                .Include(s => s.Product)
                .FirstOrDefaultAsync(s => s.Id == request.SkuId, cancellationToken);

            if (sku == null) throw new Exception("找不到該商品規格 (SKU)");

            if (request.ChangeAmount > 0)
            {
                sku.AddStock(request.ChangeAmount);
            }
            else if (request.ChangeAmount < 0)
            {
                sku.DeductStock(Math.Abs(request.ChangeAmount));
            }

            _context.InventoryLogs.Add(new InventoryLog
            {
                ProductId = sku.ProductId,
                ProductName = sku.Product?.Name ?? "未知商品",
                SkuCode = sku.SkuCode,
                Type = request.Type,
                ChangeAmount = request.ChangeAmount,
                ResultStock = sku.Stock,
                Operator = request.Operator,
                Reason = request.Reason
            });

            return true;
        }
    }
}

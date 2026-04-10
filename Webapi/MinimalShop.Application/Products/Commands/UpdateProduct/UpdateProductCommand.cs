using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Products.Commands.UpdateProduct
{
    public class UpdateProductCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string BaseSku { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Description { get; set; } = string.Empty;
        public Guid? CategoryId { get; set; }
        public List<Guid> ImageAssetIds { get; set; } = new();
        public List<Guid> CollectionIds { get; set; } = new();
        public string Status { get; set; } = "上架";
        public string Gender { get; set; } = "中性";
    }

    public class UpdateProductCommandHandler : IRequestHandler<UpdateProductCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public UpdateProductCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(UpdateProductCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Products
                .Include(p => p.Skus)
                .Include(p => p.Collections)
                .FirstOrDefaultAsync(p => p.Id == request.Id, cancellationToken);

            if (entity == null) throw new Exception("產品不存在");

            var oldBaseSku = entity.BaseSku;
            entity.Name = request.Name;
            entity.BaseSku = request.BaseSku;
            entity.Price = request.Price;
            entity.Description = request.Description;
            entity.CategoryId = request.CategoryId;
            entity.ImageAssetIds = request.ImageAssetIds;
            entity.Status = request.Status;
            entity.Gender = request.Gender;
            entity.UpdatedAt = DateTime.UtcNow;

            // 更新主題分類關聯 (多對多)
            if (request.CollectionIds != null)
            {
                var collections = await _context.Collections
                    .Where(c => request.CollectionIds.Contains(c.Id))
                    .ToListAsync(cancellationToken);
                
                entity.Collections = collections;
            }

            // 如果基礎 SKU 有變動，同步更新所有衍生 SKU 的編號
            if (oldBaseSku != request.BaseSku)
            {
                // 取得所有顏色以獲取代碼
                var colors = await _context.Colors.ToListAsync(cancellationToken);

                foreach (var sku in entity.Skus)
                {
                    var colorObj = colors.FirstOrDefault(c => c.Name == sku.Color);
                    var colorCode = colorObj?.Code ?? "XXX";
                    // 重新產生 SKU 編碼：{新基礎 SKU}-{顏色代碼}-{尺寸}
                    sku.SkuCode = $"{request.BaseSku}-{colorCode}-{sku.Size}";
                }
            }

            await _context.SaveChangesAsync(cancellationToken);

            return true;
        }
    }
}

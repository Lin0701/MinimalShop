using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Products.Commands.CreateProductWithSkus
{
    public class CreateProductWithSkusCommand : IRequest<Guid>
    {
        public string Name { get; set; } = string.Empty;
        public string BaseSku { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Description { get; set; } = string.Empty;
        public Guid? CategoryId { get; set; }
        public List<Guid> ImageAssetIds { get; set; } = new();
        public List<Guid> CollectionIds { get; set; } = new();
        public List<string> ColorNames { get; set; } = new();
        public List<string> SizeNames { get; set; } = new();
        public string Gender { get; set; } = "中性";
    }

    public class CreateProductWithSkusCommandHandler : IRequestHandler<CreateProductWithSkusCommand, Guid>
    {
        private readonly IApplicationDbContext _context;

        public CreateProductWithSkusCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(CreateProductWithSkusCommand request, CancellationToken cancellationToken)
        {
            // 1. 檢查 BaseSku 是否重複
            var exists = await _context.Products.AnyAsync(p => p.BaseSku == request.BaseSku, cancellationToken);
            if (exists) throw new Exception($"基礎 SKU {request.BaseSku} 已經存在");

            // 2. 取得關聯資料
            var colors = await _context.Colors
                .Where(c => request.ColorNames.Contains(c.Name))
                .ToListAsync(cancellationToken);

            var collections = await _context.Collections
                .Where(c => request.CollectionIds.Contains(c.Id))
                .ToListAsync(cancellationToken);

            // 3. 建立商品實體
            var product = new Product
            {
                Name = request.Name,
                BaseSku = request.BaseSku,
                Price = request.Price,
                Description = request.Description,
                CategoryId = request.CategoryId,
                Collections = collections,
                ImageAssetIds = request.ImageAssetIds,
                Colors = request.ColorNames,
                Sizes = request.SizeNames,
                Gender = request.Gender,
                Status = "上架"
            };

            // 4. 衍生 SKU 規格
            foreach (var colorName in request.ColorNames)
            {
                var colorObj = colors.FirstOrDefault(c => c.Name == colorName);
                var colorCode = colorObj?.Code ?? "XXX";

                foreach (var sizeName in request.SizeNames)
                {
                    product.Skus.Add(new Sku
                    {
                        SkuCode = $"{request.BaseSku}-{colorCode}-{sizeName}",
                        Color = colorName,
                        Size = sizeName,
                        Stock = 0,
                        LowStockThreshold = 5
                    });
                }
            }

            _context.Products.Add(product);
            await _context.SaveChangesAsync(cancellationToken);

            return product.Id;
        }
    }
}

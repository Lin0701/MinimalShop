using AutoMapper;
using AutoMapper.QueryableExtensions;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Application.Common.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Products.Queries.GetProducts
{
    public class GetProductsQuery : IRequest<PaginatedList<ProductDto>>
    {
        public string? Category { get; set; }
        public string? CollectionSlug { get; set; }
        public string? Gender { get; set; }
        public string? Status { get; set; }
        public string? SearchTerm { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class GetProductsQueryHandler : IRequestHandler<GetProductsQuery, PaginatedList<ProductDto>>
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetProductsQueryHandler(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedList<ProductDto>> Handle(GetProductsQuery request, CancellationToken cancellationToken)
        {
            var query = _context.Products
                .Include(p => p.Category) // 確保包含分類資訊以便篩選
                .Include(p => p.Skus)
                .AsQueryable();

            // 1. 分類篩選
            if (!string.IsNullOrEmpty(request.Category) && request.Category != "全部" && request.Category != "All")
            {
                // 支援透過分類名稱或 ID 進行篩選
                query = query.Where(p => (p.Category != null && p.Category.Name == request.Category) || p.CategoryId.ToString() == request.Category);
            }

            // 2. 主題專區篩選
            if (!string.IsNullOrEmpty(request.CollectionSlug))
            {
                query = query.Where(p => p.Collections.Any(c => c.Slug == request.CollectionSlug));
            }

            // 3. 性別篩選 (包含中性商品)
            if (!string.IsNullOrEmpty(request.Gender) && request.Gender != "全部" && request.Gender != "All")
            {
                if (request.Gender == "男裝" || request.Gender == "女裝")
                {
                    // 關鍵修復：男裝/女裝篩選時，自動包含標記為中性的商品
                    query = query.Where(p => p.Gender == request.Gender || p.Gender == "中性");
                }
                else
                {
                    query = query.Where(p => p.Gender == request.Gender);
                }
            }

            // 4. 狀態篩選
            if (!string.IsNullOrEmpty(request.Status) && request.Status != "全部")
            {
                query = query.Where(p => p.Status == request.Status);
            }

            // 5. 關鍵字搜尋
            if (!string.IsNullOrEmpty(request.SearchTerm))
            {
                query = query.Where(p => p.Name.Contains(request.SearchTerm) || p.BaseSku.Contains(request.SearchTerm));
            }

            return await query
                .OrderByDescending(p => p.CreatedAt) // 最新上架排前面
                .ProjectTo<ProductDto>(_mapper.ConfigurationProvider)
                .PaginatedListAsync(request.PageNumber, request.PageSize, cancellationToken);
        }
    }
}

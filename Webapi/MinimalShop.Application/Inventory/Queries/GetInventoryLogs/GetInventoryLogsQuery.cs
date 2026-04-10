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

namespace MinimalShop.Application.Inventory.Queries.GetInventoryLogs
{
    public class GetInventoryLogsQuery : IRequest<PaginatedList<InventoryLogDto>>
    {
        public Guid? ProductId { get; set; }
        public string? Type { get; set; }
        public string? SearchTerm { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class GetInventoryLogsQueryHandler : IRequestHandler<GetInventoryLogsQuery, PaginatedList<InventoryLogDto>>
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetInventoryLogsQueryHandler(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedList<InventoryLogDto>> Handle(GetInventoryLogsQuery request, CancellationToken cancellationToken)
        {
            var query = _context.InventoryLogs
                .OrderByDescending(l => l.CreatedAt)
                .AsQueryable();

            if (request.ProductId.HasValue)
            {
                query = query.Where(l => l.ProductId == request.ProductId.Value);
            }

            if (!string.IsNullOrEmpty(request.Type))
            {
                query = query.Where(l => l.Type == request.Type);
            }

            if (!string.IsNullOrEmpty(request.SearchTerm))
            {
                query = query.Where(l => l.ProductName.Contains(request.SearchTerm) || l.SkuCode.Contains(request.SearchTerm));
            }

            return await query
                .ProjectTo<InventoryLogDto>(_mapper.ConfigurationProvider)
                .PaginatedListAsync(request.PageNumber, request.PageSize, cancellationToken);
        }
    }
}

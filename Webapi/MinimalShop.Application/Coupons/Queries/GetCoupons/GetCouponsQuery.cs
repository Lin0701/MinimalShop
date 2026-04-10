using AutoMapper;
using AutoMapper.QueryableExtensions;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Interfaces;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Coupons.Queries.GetCoupons
{
    public class GetCouponsQuery : IRequest<List<CouponDto>>
    {
        public bool? IsActive { get; set; }
    }

    public class GetCouponsQueryHandler : IRequestHandler<GetCouponsQuery, List<CouponDto>>
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetCouponsQueryHandler(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<CouponDto>> Handle(GetCouponsQuery request, CancellationToken cancellationToken)
        {
            var query = _context.Coupons.AsQueryable();

            if (request.IsActive.HasValue)
            {
                query = query.Where(c => c.IsActive == request.IsActive.Value);
            }

            return await query
                .OrderByDescending(c => c.CreatedAt)
                .ProjectTo<CouponDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);
        }
    }
}

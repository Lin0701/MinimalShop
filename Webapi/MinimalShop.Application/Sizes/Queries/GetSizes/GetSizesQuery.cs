using AutoMapper;
using AutoMapper.QueryableExtensions;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Interfaces;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Sizes.Queries.GetSizes
{
    public class GetSizesQuery : IRequest<List<SizeDto>>
    {
    }

    public class GetSizesQueryHandler : IRequestHandler<GetSizesQuery, List<SizeDto>>
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetSizesQueryHandler(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<SizeDto>> Handle(GetSizesQuery request, CancellationToken cancellationToken)
        {
            return await _context.Sizes
                .OrderBy(s => s.SortOrder) // 依照 SortOrder 升序排列
                .ProjectTo<SizeDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);
        }
    }
}

using AutoMapper;
using AutoMapper.QueryableExtensions;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Application.Common.Mappings;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Collections.Queries.GetCollections
{
    public class GetCollectionsQuery : IRequest<List<CollectionDto>> { }

    public class GetCollectionsQueryHandler : IRequestHandler<GetCollectionsQuery, List<CollectionDto>>
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetCollectionsQueryHandler(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<CollectionDto>> Handle(GetCollectionsQuery request, CancellationToken cancellationToken)
        {
            return await _context.Collections
                .Where(c => c.IsVisible)
                .OrderBy(c => c.SortOrder)
                .ProjectTo<CollectionDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);
        }
    }
}

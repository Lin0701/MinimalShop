using AutoMapper;
using AutoMapper.QueryableExtensions;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Interfaces;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Colors.Queries.GetColors
{
    public class GetColorsQuery : IRequest<List<ColorDto>>
    {
    }

    public class GetColorsQueryHandler : IRequestHandler<GetColorsQuery, List<ColorDto>>
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetColorsQueryHandler(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<List<ColorDto>> Handle(GetColorsQuery request, CancellationToken cancellationToken)
        {
            return await _context.Colors
                .ProjectTo<ColorDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);
        }
    }
}

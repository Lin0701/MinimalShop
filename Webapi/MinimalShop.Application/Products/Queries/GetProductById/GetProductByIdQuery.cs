using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Products.Queries.GetProductById
{
    public class GetProductByIdQuery : IRequest<ProductDto>
    {
        public Guid Id { get; set; }
    }

    public class GetProductByIdQueryHandler : IRequestHandler<GetProductByIdQuery, ProductDto>
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetProductByIdQueryHandler(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<ProductDto> Handle(GetProductByIdQuery request, CancellationToken cancellationToken)
        {
            var product = await _context.Products
                .Include(p => p.Skus)
                .FirstOrDefaultAsync(p => p.Id == request.Id, cancellationToken);

            if (product == null) throw new Exception("產品不存在");

            return _mapper.Map<ProductDto>(product);
        }
    }
}

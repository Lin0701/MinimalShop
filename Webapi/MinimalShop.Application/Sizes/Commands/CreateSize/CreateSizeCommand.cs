using MediatR;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Sizes.Commands.CreateSize
{
    public class CreateSizeCommand : IRequest<Guid>
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int SortOrder { get; set; }
    }

    public class CreateSizeCommandHandler : IRequestHandler<CreateSizeCommand, Guid>
    {
        private readonly IApplicationDbContext _context;

        public CreateSizeCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(CreateSizeCommand request, CancellationToken cancellationToken)
        {
            var entity = new Size 
            { 
                Name = request.Name, 
                Description = request.Description,
                SortOrder = request.SortOrder
            };
            _context.Sizes.Add(entity);
            await _context.SaveChangesAsync(cancellationToken);
            return entity.Id;
        }
    }
}

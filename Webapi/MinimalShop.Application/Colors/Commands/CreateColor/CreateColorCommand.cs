using MediatR;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Colors.Commands.CreateColor
{
    public class CreateColorCommand : IRequest<Guid>
    {
        public string Name { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
    }

    public class CreateColorCommandHandler : IRequestHandler<CreateColorCommand, Guid>
    {
        private readonly IApplicationDbContext _context;

        public CreateColorCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(CreateColorCommand request, CancellationToken cancellationToken)
        {
            var entity = new Color { Name = request.Name, Code = request.Code };
            _context.Colors.Add(entity);
            await _context.SaveChangesAsync(cancellationToken);
            return entity.Id;
        }
    }
}

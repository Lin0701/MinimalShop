using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Collections.Commands.DeleteCollection
{
    public class DeleteCollectionCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
    }

    public class DeleteCollectionCommandHandler : IRequestHandler<DeleteCollectionCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public DeleteCollectionCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(DeleteCollectionCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Collections
                .FirstOrDefaultAsync(c => c.Id == request.Id, cancellationToken);

            if (entity == null) throw new Exception("主題專區不存在");

            _context.Collections.Remove(entity);
            await _context.SaveChangesAsync(cancellationToken);

            return true;
        }
    }
}

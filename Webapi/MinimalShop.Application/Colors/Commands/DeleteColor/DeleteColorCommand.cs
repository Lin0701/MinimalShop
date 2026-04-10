using MediatR;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Colors.Commands.DeleteColor
{
    public class DeleteColorCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
    }

    public class DeleteColorCommandHandler : IRequestHandler<DeleteColorCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public DeleteColorCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(DeleteColorCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Colors.FindAsync(new object[] { request.Id }, cancellationToken);
            if (entity == null) throw new Exception("色彩不存在");

            _context.Colors.Remove(entity);
            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}

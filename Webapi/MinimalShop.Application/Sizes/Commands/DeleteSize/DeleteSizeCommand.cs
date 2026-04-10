using MediatR;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Sizes.Commands.DeleteSize
{
    public class DeleteSizeCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
    }

    public class DeleteSizeCommandHandler : IRequestHandler<DeleteSizeCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public DeleteSizeCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(DeleteSizeCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Sizes.FindAsync(new object[] { request.Id }, cancellationToken);
            if (entity == null) throw new Exception("尺寸不存在");

            _context.Sizes.Remove(entity);
            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}

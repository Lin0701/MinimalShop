using MediatR;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Users.Commands.DeleteAddress
{
    public class DeleteAddressCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
    }

    public class DeleteAddressCommandHandler : IRequestHandler<DeleteAddressCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public DeleteAddressCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(DeleteAddressCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.UserAddresses.FindAsync(new object[] { request.Id }, cancellationToken);
            if (entity == null) return false;

            _context.UserAddresses.Remove(entity);
            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}

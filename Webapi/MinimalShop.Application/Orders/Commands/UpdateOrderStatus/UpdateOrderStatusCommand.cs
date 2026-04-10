using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Orders.Commands.UpdateOrderStatus
{
    public class UpdateOrderStatusCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
        public string Status { get; set; } = string.Empty;
    }

    public class UpdateOrderStatusCommandHandler : IRequestHandler<UpdateOrderStatusCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public UpdateOrderStatusCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(UpdateOrderStatusCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Orders.FindAsync(new object[] { request.Id }, cancellationToken);

            if (entity == null) return false;

            entity.Status = request.Status;
            entity.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}

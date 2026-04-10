using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Colors.Commands.UpdateColor
{
    public class UpdateColorCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
    }

    public class UpdateColorCommandHandler : IRequestHandler<UpdateColorCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public UpdateColorCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(UpdateColorCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Colors.FindAsync(new object[] { request.Id }, cancellationToken);
            if (entity == null) throw new Exception("色彩不存在");

            entity.Name = request.Name;
            entity.Code = request.Code;
            entity.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}

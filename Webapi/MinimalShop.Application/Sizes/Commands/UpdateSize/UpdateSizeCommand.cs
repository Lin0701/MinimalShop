using MediatR;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Sizes.Commands.UpdateSize
{
    public class UpdateSizeCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int SortOrder { get; set; }
    }

    public class UpdateSizeCommandHandler : IRequestHandler<UpdateSizeCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public UpdateSizeCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(UpdateSizeCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Sizes.FindAsync(new object[] { request.Id }, cancellationToken);
            if (entity == null) throw new Exception("尺寸不存在");

            entity.Name = request.Name;
            entity.Description = request.Description;
            entity.SortOrder = request.SortOrder;
            entity.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}

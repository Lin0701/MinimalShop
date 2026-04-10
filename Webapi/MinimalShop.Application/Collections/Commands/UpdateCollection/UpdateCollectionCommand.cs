using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Collections.Commands.UpdateCollection
{
    public class UpdateCollectionCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int SortOrder { get; set; }
        public bool ShowInNav { get; set; }
        public Guid? BannerImageAssetId { get; set; }
    }

    public class UpdateCollectionCommandHandler : IRequestHandler<UpdateCollectionCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public UpdateCollectionCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(UpdateCollectionCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Collections
                .FirstOrDefaultAsync(c => c.Id == request.Id, cancellationToken);

            if (entity == null) throw new Exception("主題專區不存在");

            entity.Name = request.Name;
            entity.Slug = request.Slug;
            entity.Description = request.Description;
            entity.SortOrder = request.SortOrder;
            entity.ShowInNav = request.ShowInNav;
            entity.BannerImageAssetId = request.BannerImageAssetId;
            entity.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync(cancellationToken);

            return true;
        }
    }
}

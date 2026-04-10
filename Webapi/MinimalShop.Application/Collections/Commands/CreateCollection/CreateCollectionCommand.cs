using MediatR;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Collections.Commands.CreateCollection
{
    public class CreateCollectionCommand : IRequest<Guid>
    {
        public string Name { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int SortOrder { get; set; }
        public bool ShowInNav { get; set; }
        public Guid? BannerImageAssetId { get; set; }
    }

    public class CreateCollectionCommandHandler : IRequestHandler<CreateCollectionCommand, Guid>
    {
        private readonly IApplicationDbContext _context;

        public CreateCollectionCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(CreateCollectionCommand request, CancellationToken cancellationToken)
        {
            var entity = new Collection
            {
                Name = request.Name,
                Slug = request.Slug,
                Description = request.Description,
                SortOrder = request.SortOrder,
                ShowInNav = request.ShowInNav,
                BannerImageAssetId = request.BannerImageAssetId,
                IsVisible = true
            };

            _context.Collections.Add(entity);
            await _context.SaveChangesAsync(cancellationToken);

            return entity.Id;
        }
    }
}

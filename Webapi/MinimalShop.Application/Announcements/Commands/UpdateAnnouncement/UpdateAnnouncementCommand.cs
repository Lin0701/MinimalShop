using MediatR;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Announcements.Commands.UpdateAnnouncement
{
    public class UpdateAnnouncementCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string? ImageAssetId { get; set; }
        public string Type { get; set; } = "news";
        public string Scope { get; set; } = "global";
        public string TargetUserId { get; set; } = "all";
        public string? Link { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public bool IsActive { get; set; } = true;
        public int Priority { get; set; }
    }

    public class UpdateAnnouncementCommandHandler : IRequestHandler<UpdateAnnouncementCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public UpdateAnnouncementCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(UpdateAnnouncementCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Announcements.FindAsync(new object[] { request.Id }, cancellationToken);

            if (entity == null)
            {
                return false;
            }

            Guid? imageId = null;
            if (!string.IsNullOrEmpty(request.ImageAssetId) && Guid.TryParse(request.ImageAssetId, out var parsedGuid))
            {
                imageId = parsedGuid;
            }

            entity.Title = request.Title;
            entity.Content = request.Content;
            entity.ImageAssetId = imageId;
            entity.Type = request.Type;
            entity.Scope = request.Scope;
            entity.TargetUserId = request.TargetUserId;
            entity.Link = request.Link;
            entity.StartDate = request.StartDate;
            entity.EndDate = request.EndDate;
            entity.IsActive = request.IsActive;
            entity.Priority = request.Priority;

            await _context.SaveChangesAsync(cancellationToken);

            return true;
        }
    }
}

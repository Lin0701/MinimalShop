using MediatR;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Announcements.Commands.CreateAnnouncement
{
    public class CreateAnnouncementCommand : IRequest<Guid>
    {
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

    public class CreateAnnouncementCommandHandler : IRequestHandler<CreateAnnouncementCommand, Guid>
    {
        private readonly IApplicationDbContext _context;

        public CreateAnnouncementCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(CreateAnnouncementCommand request, CancellationToken cancellationToken)
        {
            Guid? imageId = null;
            if (!string.IsNullOrEmpty(request.ImageAssetId) && Guid.TryParse(request.ImageAssetId, out var parsedGuid))
            {
                imageId = parsedGuid;
            }

            var entity = new Announcement
            {
                Title = request.Title,
                Content = request.Content,
                ImageAssetId = imageId,
                Type = request.Type,
                Scope = request.Scope,
                TargetUserId = request.TargetUserId,
                Link = request.Link,
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                IsActive = request.IsActive,
                Priority = request.Priority
            };

            _context.Announcements.Add(entity);
            await _context.SaveChangesAsync(cancellationToken);
            return entity.Id;
        }
    }
}

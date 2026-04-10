using MediatR;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Announcements.Commands.DeleteAnnouncement
{
    public class DeleteAnnouncementCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
    }

    public class DeleteAnnouncementCommandHandler : IRequestHandler<DeleteAnnouncementCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public DeleteAnnouncementCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(DeleteAnnouncementCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.Announcements.FindAsync(new object[] { request.Id }, cancellationToken);

            if (entity == null)
            {
                return false;
            }

            _context.Announcements.Remove(entity);
            await _context.SaveChangesAsync(cancellationToken);

            return true;
        }
    }
}

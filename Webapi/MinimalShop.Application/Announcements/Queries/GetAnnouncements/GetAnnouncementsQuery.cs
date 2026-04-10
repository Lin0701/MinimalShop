using AutoMapper;
using AutoMapper.QueryableExtensions;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Application.Common.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Announcements.Queries.GetAnnouncements
{
    public class GetAnnouncementsQuery : IRequest<PaginatedList<AnnouncementDto>>
    {
        public bool? IsActive { get; set; }
        public string? Type { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class GetAnnouncementsQueryHandler : IRequestHandler<GetAnnouncementsQuery, PaginatedList<AnnouncementDto>>
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetAnnouncementsQueryHandler(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedList<AnnouncementDto>> Handle(GetAnnouncementsQuery request, CancellationToken cancellationToken)
        {
            var query = _context.Announcements.AsQueryable();

            if (request.IsActive.HasValue)
            {
                query = query.Where(a => a.IsActive == request.IsActive.Value);
            }

            if (!string.IsNullOrEmpty(request.Type))
            {
                query = query.Where(a => a.Type == request.Type);
            }

            return await query
                .OrderByDescending(a => a.Priority)
                .ThenByDescending(a => a.CreatedAt)
                .Select(a => new AnnouncementDto
                {
                    Id = a.Id,
                    Title = a.Title,
                    Content = a.Content,
                    ImageAssetId = a.ImageAssetId,
                    Type = a.Type,
                    Scope = a.Scope,
                    TargetUserId = a.TargetUserId,
                    Link = a.Link,
                    StartDate = a.StartDate,
                    EndDate = a.EndDate,
                    IsActive = a.IsActive,
                    Priority = a.Priority
                })
                .PaginatedListAsync(request.PageNumber, request.PageSize, cancellationToken);
        }
    }
}

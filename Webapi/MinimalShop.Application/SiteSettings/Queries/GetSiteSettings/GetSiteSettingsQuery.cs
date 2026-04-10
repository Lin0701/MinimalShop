using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Interfaces;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.SiteSettings.Queries.GetSiteSettings
{
    public class GetSiteSettingsQuery : IRequest<SiteSettingDto>
    {
    }

    public class GetSiteSettingsQueryHandler : IRequestHandler<GetSiteSettingsQuery, SiteSettingDto>
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetSiteSettingsQueryHandler(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<SiteSettingDto> Handle(GetSiteSettingsQuery request, CancellationToken cancellationToken)
        {
            var setting = await _context.SiteSettings
                .Include(s => s.HomeSections.OrderBy(hs => hs.Order)) // 依照 Order 排序
                .FirstOrDefaultAsync(cancellationToken);

            if (setting == null)
            {
                // 如果沒有設定，回傳預設值
                return new SiteSettingDto { LogoText = "MINIMAL" };
            }

            return _mapper.Map<SiteSettingDto>(setting);
        }
    }
}

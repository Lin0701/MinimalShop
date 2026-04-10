using MediatR;
using Microsoft.AspNetCore.Mvc;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.SiteSettings.Commands.UpdateSiteSettings;
using MinimalShop.Application.SiteSettings.Queries.GetSiteSettings;
using System.Threading.Tasks;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SiteSettingsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public SiteSettingsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<SiteSettingDto>> Get()
        {
            return await _mediator.Send(new GetSiteSettingsQuery());
        }

        [HttpPost]
        public async Task<ActionResult<bool>> Update(UpdateSiteSettingsCommand command)
        {
            return await _mediator.Send(command);
        }
    }
}

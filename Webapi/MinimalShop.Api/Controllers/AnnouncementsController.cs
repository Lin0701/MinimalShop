using MediatR;
using Microsoft.AspNetCore.Mvc;
using MinimalShop.Application.Announcements.Commands.CreateAnnouncement;
using MinimalShop.Application.Announcements.Commands.DeleteAnnouncement;
using MinimalShop.Application.Announcements.Commands.UpdateAnnouncement;
using MinimalShop.Application.Announcements.Queries.GetAnnouncements;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AnnouncementsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public AnnouncementsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<PaginatedList<AnnouncementDto>>> GetAll([FromQuery] GetAnnouncementsQuery query)
        {
            return await _mediator.Send(query);
        }

        [HttpPost]
        public async Task<ActionResult<Guid>> Create(CreateAnnouncementCommand command)
        {
            return await _mediator.Send(command);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<bool>> Update(Guid id, UpdateAnnouncementCommand command)
        {
            if (id != command.Id) return BadRequest();
            return await _mediator.Send(command);
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult<bool>> Delete(Guid id)
        {
            return await _mediator.Send(new DeleteAnnouncementCommand { Id = id });
        }
    }
}

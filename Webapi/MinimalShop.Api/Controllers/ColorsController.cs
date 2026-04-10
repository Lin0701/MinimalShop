using MediatR;
using Microsoft.AspNetCore.Mvc;
using MinimalShop.Application.Colors.Commands.CreateColor;
using MinimalShop.Application.Colors.Commands.UpdateColor;
using MinimalShop.Application.Colors.Commands.DeleteColor;
using MinimalShop.Application.Colors.Queries.GetColors;
using MinimalShop.Application.Common.Mappings;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ColorsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ColorsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<List<ColorDto>>> GetAll()
        {
            return await _mediator.Send(new GetColorsQuery());
        }

        [HttpPost]
        public async Task<ActionResult<Guid>> Create(CreateColorCommand command)
        {
            return await _mediator.Send(command);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<bool>> Update(Guid id, UpdateColorCommand command)
        {
            if (id != command.Id) return BadRequest();
            return await _mediator.Send(command);
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult<bool>> Delete(Guid id)
        {
            return await _mediator.Send(new DeleteColorCommand { Id = id });
        }
    }
}

using MediatR;
using Microsoft.AspNetCore.Mvc;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Sizes.Commands.CreateSize;
using MinimalShop.Application.Sizes.Commands.UpdateSize;
using MinimalShop.Application.Sizes.Commands.DeleteSize;
using MinimalShop.Application.Sizes.Queries.GetSizes;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SizesController : ControllerBase
    {
        private readonly IMediator _mediator;

        public SizesController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<List<SizeDto>>> GetAll()
        {
            return await _mediator.Send(new GetSizesQuery());
        }

        [HttpPost]
        public async Task<ActionResult<Guid>> Create(CreateSizeCommand command)
        {
            return await _mediator.Send(command);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<bool>> Update(Guid id, UpdateSizeCommand command)
        {
            if (id != command.Id) return BadRequest();
            return await _mediator.Send(command);
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult<bool>> Delete(Guid id)
        {
            return await _mediator.Send(new DeleteSizeCommand { Id = id });
        }
    }
}

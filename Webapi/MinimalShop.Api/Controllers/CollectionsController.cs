using MediatR;
using Microsoft.AspNetCore.Mvc;
using MinimalShop.Application.Collections.Commands.CreateCollection;
using MinimalShop.Application.Collections.Commands.UpdateCollection;
using MinimalShop.Application.Collections.Commands.DeleteCollection;
using MinimalShop.Application.Collections.Queries.GetCollections;
using MinimalShop.Application.Common.Mappings;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CollectionsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public CollectionsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<List<CollectionDto>>> GetAll()
        {
            return await _mediator.Send(new GetCollectionsQuery());
        }

        [HttpPost]
        public async Task<ActionResult<Guid>> Create(CreateCollectionCommand command)
        {
            return await _mediator.Send(command);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<bool>> Update(Guid id, UpdateCollectionCommand command)
        {
            if (id != command.Id) return BadRequest();
            return await _mediator.Send(command);
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult<bool>> Delete(Guid id)
        {
            return await _mediator.Send(new DeleteCollectionCommand { Id = id });
        }
    }
}

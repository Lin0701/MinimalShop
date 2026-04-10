using MediatR;
using Microsoft.AspNetCore.Mvc;
using MinimalShop.Application.Categories.Commands.CreateCategory;
using MinimalShop.Application.Categories.Queries.GetCategories;
using MinimalShop.Application.Common.Mappings;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoriesController : ControllerBase
    {
        private readonly IMediator _mediator;

        public CategoriesController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<List<CategoryDto>>> GetAll()
        {
            return await _mediator.Send(new GetCategoriesQuery());
        }

        [HttpPost]
        public async Task<ActionResult<Guid>> Create(CreateCategoryCommand command)
        {
            return await _mediator.Send(command);
        }
    }
}

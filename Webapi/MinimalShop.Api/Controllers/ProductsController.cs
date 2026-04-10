using MediatR;
using Microsoft.AspNetCore.Mvc;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Models;
using MinimalShop.Application.Products.Commands.CreateProductWithSkus;
using MinimalShop.Application.Products.Commands.UpdateProduct;
using MinimalShop.Application.Products.Commands.DeleteProduct;
using MinimalShop.Application.Products.Queries.GetProducts;
using MinimalShop.Application.Products.Queries.GetProductById;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public ProductsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<PaginatedList<ProductDto>>> GetAll([FromQuery] GetProductsQuery query)
        {
            return await _mediator.Send(query);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ProductDto>> GetById(Guid id)
        {
            return await _mediator.Send(new GetProductByIdQuery { Id = id });
        }

        [HttpPost]
        public async Task<ActionResult<Guid>> Create(CreateProductWithSkusCommand command)
        {
            var id = await _mediator.Send(command);
            return Ok(id);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<bool>> Update(Guid id, UpdateProductCommand command)
        {
            if (id != command.Id) return BadRequest();
            return await _mediator.Send(command);
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult<bool>> Delete(Guid id)
        {
            return await _mediator.Send(new DeleteProductCommand { Id = id });
        }
    }
}

using MediatR;
using Microsoft.AspNetCore.Mvc;
using MinimalShop.Application.Orders.Commands.CreateOrder;
using MinimalShop.Application.Orders.Commands.UpdateOrderStatus;
using MinimalShop.Application.Orders.Queries.GetOrders;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly IMediator _mediator;

        public OrdersController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost]
        public async Task<ActionResult<Guid>> Create(CreateOrderCommand command)
        {
            return await _mediator.Send(command);
        }

        [HttpGet]
        public async Task<ActionResult<PaginatedList<OrderDto>>> GetAll([FromQuery] GetOrdersQuery query)
        {
            return await _mediator.Send(query);
        }

        [HttpPut("{id}/status")]
        public async Task<ActionResult<bool>> UpdateStatus(Guid id, UpdateOrderStatusCommand command)
        {
            if (id != command.Id) return BadRequest();
            return await _mediator.Send(command);
        }
    }
}

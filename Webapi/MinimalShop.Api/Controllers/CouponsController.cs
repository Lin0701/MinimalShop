using MediatR;
using Microsoft.AspNetCore.Mvc;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Coupons.Commands.CreateCoupon;
using MinimalShop.Application.Coupons.Queries.GetCoupons;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CouponsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public CouponsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<ActionResult<List<CouponDto>>> GetAll([FromQuery] GetCouponsQuery query)
        {
            return await _mediator.Send(query);
        }

        [HttpPost]
        public async Task<ActionResult<Guid>> Create(CreateCouponCommand command)
        {
            return await _mediator.Send(command);
        }
    }
}

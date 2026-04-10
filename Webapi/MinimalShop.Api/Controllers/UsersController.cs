using MediatR;
using Microsoft.AspNetCore.Mvc;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Models;
using MinimalShop.Application.Users.Commands.UpdateUser;
using MinimalShop.Application.Users.Commands.Login;
using MinimalShop.Application.Users.Commands.Register;
using MinimalShop.Application.Users.Commands.AddAddress;
using MinimalShop.Application.Users.Commands.UpdateAddress;
using MinimalShop.Application.Users.Commands.DeleteAddress;
using MinimalShop.Application.Users.Queries.GetUsers;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly IMediator _mediator;

        public UsersController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpPost("login")]
        public async Task<ActionResult<UserDto>> Login(LoginCommand command)
        {
            return await _mediator.Send(command);
        }

        [HttpPost("register")]
        public async Task<ActionResult<Guid>> Register(RegisterCommand command)
        {
            return await _mediator.Send(command);
        }

        [HttpPost("{userId}/addresses")]
        public async Task<ActionResult<Guid>> AddAddress(Guid userId, AddAddressCommand command)
        {
            if (userId != command.UserId) return BadRequest();
            return await _mediator.Send(command);
        }

        [HttpPut("{userId}/addresses/{id}")]
        public async Task<ActionResult<bool>> UpdateAddress(Guid userId, Guid id, UpdateAddressCommand command)
        {
            if (userId != command.UserId || id != command.Id) return BadRequest();
            return await _mediator.Send(command);
        }

        [HttpDelete("addresses/{id}")]
        public async Task<ActionResult<bool>> DeleteAddress(Guid id)
        {
            return await _mediator.Send(new DeleteAddressCommand { Id = id });
        }

        [HttpGet]
        public async Task<ActionResult<PaginatedList<UserDto>>> GetAll([FromQuery] GetUsersQuery query)
        {
            return await _mediator.Send(query);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<bool>> Update(Guid id, UpdateUserCommand command)
        {
            if (id != command.Id) return BadRequest();
            return await _mediator.Send(command);
        }
    }
}

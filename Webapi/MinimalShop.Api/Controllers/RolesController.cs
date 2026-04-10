using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Application.Common.Mappings;
using AutoMapper;
using System.Collections.Generic;
using System.Threading.Tasks;
using AutoMapper.QueryableExtensions;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class RolesController : ControllerBase
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public RolesController(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpGet]
        public async Task<ActionResult<List<RoleDto>>> GetAll()
        {
            return await _context.Roles
                .ProjectTo<RoleDto>(_mapper.ConfigurationProvider)
                .ToListAsync();
        }
    }
}

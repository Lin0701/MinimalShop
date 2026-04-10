using MediatR;
using Microsoft.AspNetCore.Mvc;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Models;
using MinimalShop.Application.Inventory.Commands.AdjustStock;
using MinimalShop.Application.Inventory.Queries.GetInventoryLogs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MinimalShop.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class InventoryController : ControllerBase
    {
        private readonly IMediator _mediator;

        public InventoryController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet("logs")]
        public async Task<ActionResult<PaginatedList<InventoryLogDto>>> GetLogs([FromQuery] GetInventoryLogsQuery query)
        {
            return await _mediator.Send(query);
        }

        [HttpPost("adjust")]
        public async Task<ActionResult<bool>> AdjustStock(AdjustStockCommand command)
        {
            return await _mediator.Send(command);
        }
    }
}

using AutoMapper;
using AutoMapper.QueryableExtensions;
using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Application.Common.Models;
using MinimalShop.Domain.Constants;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Users.Queries.GetUsers
{
    public class GetUsersQuery : IRequest<PaginatedList<UserDto>>
    {
        public string? RoleName { get; set; }
        public bool? IsActive { get; set; }
        public string? SearchTerm { get; set; }
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class GetUsersQueryHandler : IRequestHandler<GetUsersQuery, PaginatedList<UserDto>>
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public GetUsersQueryHandler(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedList<UserDto>> Handle(GetUsersQuery request, CancellationToken cancellationToken)
        {
            var query = _context.Users.AsQueryable();

            if (!string.IsNullOrEmpty(request.RoleName))
            {
                query = query.Where(u => u.UserRoles.Any(ur => ur.Role.Name == request.RoleName));
            }

            if (request.IsActive.HasValue)
            {
                query = query.Where(u => u.IsActive == request.IsActive.Value);
            }

            if (!string.IsNullOrEmpty(request.SearchTerm))
            {
                query = query.Where(u => u.Name.Contains(request.SearchTerm) || u.Email.Contains(request.SearchTerm));
            }

            return await query
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new UserDto
                {
                    Id = u.Id,
                    Name = u.Name,
                    Email = u.Email,
                    IsActive = u.IsActive,
                    CreatedAt = u.CreatedAt,
                    TotalSpent = u.Orders
                        .Where(o => o.Status != OrderStatus.Cancelled && o.Status != OrderStatus.Returned)
                        .Sum(o => (decimal?)o.TotalAmount) ?? 0,
                    
                    Roles = u.UserRoles.Select(ur => new RoleDto 
                    { 
                        Id = ur.Role.Id, 
                        Name = ur.Role.Name, 
                        Description = ur.Role.Description 
                    }).ToList(),
                    
                    Addresses = u.Addresses.Select(a => new UserAddressDto
                    {
                        Id = a.Id,
                        Title = a.Title,
                        RecipientName = a.RecipientName,
                        PhoneNumber = a.PhoneNumber,
                        FullAddress = a.FullAddress,
                        IsDefault = a.IsDefault
                    }).ToList()
                })
                .PaginatedListAsync(request.PageNumber, request.PageSize, cancellationToken);
        }
    }
}

using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Users.Commands.UpdateUser
{
    public class UpdateUserCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Address { get; set; }
        public bool IsActive { get; set; }
        public List<Guid> RoleIds { get; set; } = new(); // 接收一組角色 ID
    }

    public class UpdateUserCommandHandler : IRequestHandler<UpdateUserCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public UpdateUserCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(UpdateUserCommand request, CancellationToken cancellationToken)
        {
            var user = await _context.Users
                .Include(u => u.UserRoles)
                .FirstOrDefaultAsync(u => u.Id == request.Id, cancellationToken);

            if (user == null) throw new Exception("會員不存在");

            user.Name = request.Name;
            user.Address = request.Address;
            user.IsActive = request.IsActive;
            user.UpdatedAt = DateTime.UtcNow;

            // --- 更新角色關聯 ---
            
            // 1. 移除不再需要的角色
            var rolesToRemove = user.UserRoles
                .Where(ur => !request.RoleIds.Contains(ur.RoleId))
                .ToList();
            
            foreach (var ur in rolesToRemove)
            {
                _context.UserRoles.Remove(ur);
            }

            // 2. 新增原本沒有的角色
            var existingRoleIds = user.UserRoles.Select(ur => ur.RoleId).ToList();
            var roleIdsToAdd = request.RoleIds.Except(existingRoleIds).ToList();

            foreach (var roleId in roleIdsToAdd)
            {
                _context.UserRoles.Add(new UserRole
                {
                    UserId = user.Id,
                    RoleId = roleId
                });
            }

            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}

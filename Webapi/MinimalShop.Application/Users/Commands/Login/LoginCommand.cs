using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Application.Common.Mappings;
using MinimalShop.Application.Common.Security;
using AutoMapper;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Users.Commands.Login
{
    public class LoginCommand : IRequest<UserDto>
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class LoginCommandHandler : IRequestHandler<LoginCommand, UserDto>
    {
        private readonly IApplicationDbContext _context;
        private readonly IMapper _mapper;

        public LoginCommandHandler(IApplicationDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<UserDto> Handle(LoginCommand request, CancellationToken cancellationToken)
        {
            var user = await _context.Users
                .Include(u => u.UserRoles)
                .ThenInclude(ur => ur.Role)
                .Include(u => u.Addresses) // 新增：包含地址
                .FirstOrDefaultAsync(u => u.Email == request.Email, cancellationToken);

            if (user == null || !user.IsActive)
            {
                throw new Exception("帳號不存在或已被停用");
            }

            // 驗證雜湊密碼
            if (!PasswordHasher.VerifyPassword(request.Password, user.PasswordHash))
            {
                throw new Exception("電子郵件或密碼錯誤");
            }

            return _mapper.Map<UserDto>(user);
        }
    }
}

using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Users.Commands.UpdateAddress
{
    public class UpdateAddressCommand : IRequest<bool>
    {
        public Guid Id { get; set; }
        public Guid UserId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string RecipientName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string FullAddress { get; set; } = string.Empty;
        public bool IsDefault { get; set; }
    }

    public class UpdateAddressCommandHandler : IRequestHandler<UpdateAddressCommand, bool>
    {
        private readonly IApplicationDbContext _context;

        public UpdateAddressCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(UpdateAddressCommand request, CancellationToken cancellationToken)
        {
            var entity = await _context.UserAddresses
                .FirstOrDefaultAsync(a => a.Id == request.Id && a.UserId == request.UserId, cancellationToken);

            if (entity == null) return false;

            // 如果設為預設，將該用戶其他地址設為非預設
            if (request.IsDefault && !entity.IsDefault)
            {
                var otherAddresses = await _context.UserAddresses
                    .Where(a => a.UserId == request.UserId && a.Id != request.Id && a.IsDefault)
                    .ToListAsync(cancellationToken);
                
                foreach (var addr in otherAddresses)
                {
                    addr.IsDefault = false;
                }
            }

            entity.Title = request.Title;
            entity.RecipientName = request.RecipientName;
            entity.PhoneNumber = request.PhoneNumber;
            entity.FullAddress = request.FullAddress;
            entity.IsDefault = request.IsDefault;
            entity.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
    }
}

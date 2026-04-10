using MediatR;
using Microsoft.EntityFrameworkCore;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Users.Commands.AddAddress
{
    public class AddAddressCommand : IRequest<Guid>
    {
        public Guid UserId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string RecipientName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string FullAddress { get; set; } = string.Empty;
        public bool IsDefault { get; set; }
    }

    public class AddAddressCommandHandler : IRequestHandler<AddAddressCommand, Guid>
    {
        private readonly IApplicationDbContext _context;

        public AddAddressCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(AddAddressCommand request, CancellationToken cancellationToken)
        {
            // 如果設為預設，將該用戶其他地址設為非預設
            if (request.IsDefault)
            {
                var otherAddresses = await _context.UserAddresses
                    .Where(a => a.UserId == request.UserId && a.IsDefault)
                    .ToListAsync(cancellationToken);
                
                foreach (var addr in otherAddresses)
                {
                    addr.IsDefault = false;
                }
            }

            var address = new UserAddress
            {
                UserId = request.UserId,
                Title = request.Title,
                RecipientName = request.RecipientName,
                PhoneNumber = request.PhoneNumber,
                FullAddress = request.FullAddress,
                IsDefault = request.IsDefault
            };

            _context.UserAddresses.Add(address);
            await _context.SaveChangesAsync(cancellationToken);

            return address.Id;
        }
    }
}

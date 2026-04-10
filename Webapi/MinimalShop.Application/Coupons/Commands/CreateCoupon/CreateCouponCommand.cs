using MediatR;
using MinimalShop.Application.Common.Interfaces;
using MinimalShop.Domain.Entities;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace MinimalShop.Application.Coupons.Commands.CreateCoupon
{
    public class CreateCouponCommand : IRequest<Guid>
    {
        public string Code { get; set; } = string.Empty;
        public string Type { get; set; } = "percentage";
        public decimal Value { get; set; }
        public decimal MinSpend { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime ExpiryDate { get; set; }
        public bool IsActive { get; set; } = true;
        public int UsageLimit { get; set; } = 100;
    }

    public class CreateCouponCommandHandler : IRequestHandler<CreateCouponCommand, Guid>
    {
        private readonly IApplicationDbContext _context;

        public CreateCouponCommandHandler(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(CreateCouponCommand request, CancellationToken cancellationToken)
        {
            var entity = new Coupon
            {
                Code = request.Code.ToUpper(),
                Type = request.Type,
                Value = request.Value,
                MinSpend = request.MinSpend,
                StartDate = request.StartDate,
                ExpiryDate = request.ExpiryDate,
                IsActive = request.IsActive,
                UsageLimit = request.UsageLimit,
                UsedCount = 0
            };

            _context.Coupons.Add(entity);
            await _context.SaveChangesAsync(cancellationToken);

            return entity.Id;
        }
    }
}

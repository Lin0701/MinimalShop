using FluentValidation;
using System.Collections.Generic;

namespace MinimalShop.Application.Orders.Commands.CreateOrder
{
    public class CreateOrderCommandValidator : AbstractValidator<CreateOrderCommand>
    {
        public CreateOrderCommandValidator()
        {
            RuleFor(v => v.CustomerName)
                .MaximumLength(100).NotEmpty();

            RuleFor(v => v.Email)
                .NotEmpty().EmailAddress();

            RuleFor(v => v.Address)
                .NotEmpty();

            RuleFor(v => v.Items)
                .NotEmpty().WithMessage("訂單必須包含至少一個商品項目");

            RuleForEach(v => v.Items).SetValidator(new CreateOrderItemDtoValidator());
        }
    }

    public class CreateOrderItemDtoValidator : AbstractValidator<CreateOrderItemDto>
    {
        public CreateOrderItemDtoValidator()
        {
            RuleFor(v => v.SkuId).NotEmpty();
            RuleFor(v => v.Quantity).GreaterThan(0).WithMessage("商品數量必須大於 0");
        }
    }
}

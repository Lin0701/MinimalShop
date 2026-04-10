using FluentValidation;

namespace MinimalShop.Application.Products.Commands.CreateProductWithSkus
{
    public class CreateProductWithSkusCommandValidator : AbstractValidator<CreateProductWithSkusCommand>
    {
        public CreateProductWithSkusCommandValidator()
        {
            RuleFor(v => v.Name).NotEmpty().MaximumLength(200);
            RuleFor(v => v.BaseSku).NotEmpty().MaximumLength(50);
            RuleFor(v => v.Price).GreaterThan(0);
            RuleFor(v => v.CategoryId).NotEmpty().WithMessage("請選擇產品分類");
            RuleFor(v => v.ColorNames).NotEmpty().WithMessage("請至少選擇一種顏色");
            RuleFor(v => v.SizeNames).NotEmpty().WithMessage("請至少選擇一種尺寸");
        }
    }
}

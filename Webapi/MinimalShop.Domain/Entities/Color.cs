using MinimalShop.Domain.Common;

namespace MinimalShop.Domain.Entities
{
    public class Color : BaseEntity
    {
        public string Name { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
    }
}

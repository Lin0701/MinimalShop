using MinimalShop.Domain.Common;

namespace MinimalShop.Domain.Entities
{
    public class Size : BaseEntity
    {
        public string Name { get; set; } = string.Empty; // 如：S, M, L, XL, 單一尺寸
        public string Description { get; set; } = string.Empty; // 如：小號, 中號
        public int SortOrder { get; set; } = 0; // 排序權重
    }
}

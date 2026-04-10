using System.Collections.Generic;
using MinimalShop.Domain.Common;

namespace MinimalShop.Domain.Entities
{
    public class SiteSetting : BaseEntity
    {
        public string LogoText { get; set; } = "MINIMAL";
        
        // 網站營運參數
        public decimal FreeShippingThreshold { get; set; } = 1000; // 免運門檻
        public decimal DefaultShippingFee { get; set; } = 100; // 基本運費
        public string? ContactEmail { get; set; }
        public string? ContactPhone { get; set; }
        public string? Announcement { get; set; } // 網站頂部跑馬燈文字
        
        public virtual ICollection<HomeSection> HomeSections { get; set; } = new List<HomeSection>();
    }
}

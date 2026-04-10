using System;
using MinimalShop.Domain.Common;
using MinimalShop.Domain.Constants;

namespace MinimalShop.Domain.Entities
{
    public class Announcement : BaseEntity
    {
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public Guid? ImageAssetId { get; set; }
        public string Type { get; set; } = AnnouncementTypes.News;
        public string Scope { get; set; } = "global";
        public string TargetUserId { get; set; } = "all";
        public string? Link { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public bool IsActive { get; set; } = true;
        public int Priority { get; set; }
    }
}

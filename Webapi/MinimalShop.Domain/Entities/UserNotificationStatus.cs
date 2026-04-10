using System;
using MinimalShop.Domain.Common;

namespace MinimalShop.Domain.Entities
{
    public class UserNotificationStatus : BaseEntity
    {
        public Guid UserId { get; set; }
        public Guid AnnouncementId { get; set; }
        public bool IsRead { get; set; }
        public bool IsDeleted { get; set; }
        public DateTime? ReadAt { get; set; }
        public DateTime? DeletedAt { get; set; }
    }
}

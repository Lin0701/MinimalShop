using System;
using MinimalShop.Domain.Common;

namespace MinimalShop.Domain.Entities
{
    public class UserRole : BaseEntity
    {
        public Guid UserId { get; set; }
        public Guid RoleId { get; set; }

        // Navigation
        public virtual User User { get; set; } = null!;
        public virtual Role Role { get; set; } = null!;
    }
}

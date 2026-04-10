export interface Announcement {
  id: string;
  title: string;
  content: string;
  imageAssetId?: string; // 改為 ID 關聯
  type: 'news' | 'promo' | 'alert';
  scope: 'global' | 'private';
  targetUserId: string;
  link?: string;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  priority: number;
  createdAt: string;
}

export interface UserNotificationStatus {
  id: string;
  userId: string;
  announcementId: string;
  isRead: boolean;
  isDeleted: boolean;
  readAt?: string;
  deletedAt?: string;
}

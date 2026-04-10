export interface Role {
  id: string;
  name: string;
  description: string;
}

export interface UserAddress {
  id: string;
  userId: string;
  title: string;
  recipientName: string;
  phoneNumber: string;
  fullAddress: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  addresses: UserAddress[]; // 新增：地址列表
  address?: string; // Legacy
  createdAt: string;
  isActive: boolean;
  totalSpent: number;
}

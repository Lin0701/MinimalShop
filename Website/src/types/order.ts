import { CartItem } from './cart';

export type OrderStatus = '待處理' | '已出貨' | '已完成' | '已取消' | '退貨申請中' | '已退貨';

export interface Order {
  id: string;
  orderNumber: string; // 自定義編號
  userId?: string;
  createdAt: string;
  items: CartItem[];
  totalAmount: number;
  customerName: string;
  email: string;
  address: string;
  status: OrderStatus;
}

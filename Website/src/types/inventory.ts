export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  skuCode: string;
  type: '進貨' | '銷售' | '退貨' | '調整';
  changeAmount: number; // 正數增加，負數減少
  resultStock: number; // 變動後剩餘
  operator: string;
  reason?: string;
  timestamp: string;
}

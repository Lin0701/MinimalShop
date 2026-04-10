export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minSpend: number;
  startDate: string; // 新增開始日期
  expiryDate: string;
  isActive: boolean;
}

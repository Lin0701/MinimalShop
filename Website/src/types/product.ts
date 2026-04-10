export interface SKU {
  id: string;
  productId: string;
  skuCode: string; // 唯一編號，如 TSHIRT-WHT-S
  color: string;
  size: string;
  stock: number;
  lowStockThreshold: number;
}

export interface Product {
  id: string;
  name: string;
  baseSku: string; // 基礎編號，如 TSHIRT
  price: number;
  description: string;
  category: string;
  images: string[];
  colors: string[];
  sizes: string[];
  skus: SKU[];
  status: '上架' | '下架';
  gender: '男裝' | '女裝' | '中性';
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description?: string;
  bannerImageAssetId?: string;
  sortOrder: number;
  showInNav: boolean;
}

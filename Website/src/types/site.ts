export interface HomeSection {
  id: string;
  type: string;
  title: string;
  subtitle?: string;
  imageAssetId?: string;
  content?: string;
  btnText?: string;
  isVisible: boolean;
  order: number;
  configurationJson?: string;
  // 以下為前端輔助欄位 (Legacy 或 解析後使用)
  productIds?: string[];
  items?: { label: string; image?: string; imageAssetId?: string; categoryValue: string }[];
}

export interface SiteConfig {
  header: {
    logoText: string;
    navLinks: { label: string; path: string }[];
  };
  freeShippingThreshold: number;
  defaultShippingFee: number;
  contactEmail?: string;
  contactPhone?: string;
  announcement?: string;
  homeSections: HomeSection[];
  footer: {
    links: { label: string; url: string }[];
    copyright: string;
  };
}

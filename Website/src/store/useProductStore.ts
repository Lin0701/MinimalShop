import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, SKU, Order, OrderStatus, SiteConfig, Coupon, Color, Size, User, HomeSection, InventoryLog, Announcement, Collection } from '../types/index';
import { productsApi, categoriesApi, colorsApi, sizesApi, ordersApi, couponsApi, inventoryApi, announcementsApi, siteSettingsApi, collectionsApi } from '../api/api';

interface ProductState {
  products: Product[];
  categories: { id: string, name: string }[];
  collections: Collection[];
  availableSizes: Size[];
  availableColors: Color[];
  orders: Order[];
  coupons: Coupon[];
  inventoryLogs: InventoryLog[];
  announcements: Announcement[];
  siteConfig: SiteConfig;
  isLoading: boolean;
  error: string | null;

  // Pagination states
  pagination: {
    products: { currentPage: number; totalPages: number; totalCount: number };
    orders: { currentPage: number; totalPages: number; totalCount: number };
    inventoryLogs: { currentPage: number; totalPages: number; totalCount: number };
    announcements: { currentPage: number; totalPages: number; totalCount: number };
  };
  
  // Actions
  fetchProducts: (params?: any) => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchCollections: () => Promise<void>;
  fetchColors: () => Promise<void>;
  fetchSizes: () => Promise<void>;
  fetchOrders: (params?: any) => Promise<void>;
  fetchCoupons: () => Promise<void>;
  fetchInventoryLogs: (params?: any) => Promise<void>;
  fetchAnnouncements: (params?: any) => Promise<void>;
  fetchSiteConfig: () => Promise<void>;

  getProductsByCategory: (category: string, gender?: string) => Product[];
  getProductById: (id: string) => Product | undefined;
  addProduct: (product: any) => Promise<void>;
  updateProduct: (id: string, updates: any) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addCategory: (name: string) => Promise<void>;
  addCollection: (collection: any) => Promise<void>;
  updateCollection: (id: string, updates: any) => Promise<void>;
  deleteCollection: (id: string) => Promise<void>;
  addColor: (color: Omit<Color, 'id'>) => Promise<void>;
  updateColor: (id: string, updates: Partial<Color>) => Promise<void>;
  deleteColor: (id: string) => Promise<void>;
  addSize: (size: Omit<Size, 'id'>) => Promise<void>;
  updateSize: (id: string, updates: Partial<Size>) => Promise<void>;
  deleteSize: (id: string) => Promise<void>;
  restockSKU: (skuId: string, amount: number, type: string, operator?: string, reason?: string) => Promise<void>;
  processReturn: (orderId: string, operator: string) => Promise<void>;
  updateOrderStatus: (id: string, status: OrderStatus) => Promise<void>;
  createOrder: (orderData: any) => Promise<any>;
  addCoupon: (coupon: any) => Promise<void>;
  validateCoupon: (code: string, total: number) => Coupon | null;
  addAnnouncement: (ann: any) => Promise<void>;
  updateAnnouncement: (id: string, ann: any) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  updateSiteConfig: (updates: any) => Promise<void>;
}

const INITIAL_SITE_CONFIG: SiteConfig = {
  header: {
    logoText: 'MINIMAL',
    navLinks: [
      { label: '男裝系列', path: '/products?gender=男裝' },
      { label: '女裝系列', path: '/products?gender=女裝' },
      { label: '精選系列', path: '/products' },
    ]
  },
  freeShippingThreshold: 1000,
  defaultShippingFee: 100,
  homeSections: [],
  footer: {
    links: [
      { label: '關於我們', url: '#' },
      { label: '購物指南', url: '#' },
      { label: '隱私政策', url: '#' },
      { label: '聯絡我們', url: '#' },
    ],
    copyright: '2026 MINIMAL CLOTHING. 保留所有權利。'
  }
};

const INITIAL_PAGINATION = {
  products: { currentPage: 1, totalPages: 1, totalCount: 0 },
  orders: { currentPage: 1, totalPages: 1, totalCount: 0 },
  inventoryLogs: { currentPage: 1, totalPages: 1, totalCount: 0 },
  announcements: { currentPage: 1, totalPages: 1, totalCount: 0 },
};

export const useProductStore = create<ProductState>()(
  persist(
    (set, get) => ({
      products: [],
      categories: [],
      collections: [],
      availableSizes: [],
      availableColors: [],
      orders: [],
      coupons: [],
      inventoryLogs: [],
      announcements: [],
      siteConfig: INITIAL_SITE_CONFIG,
      pagination: INITIAL_PAGINATION,
      isLoading: false,
      error: null,

      fetchProducts: async (params) => {
        set({ isLoading: true });
        try {
          const res = await productsApi.getAll(params);
          set({ 
            products: res.data.items, 
            pagination: {
              ...get().pagination,
              products: {
                currentPage: res.data.pageNumber,
                totalPages: res.data.totalPages,
                totalCount: res.data.totalCount
              }
            },
            isLoading: false 
          });
        } catch (err: any) {
          set({ error: err.message, isLoading: false });
        }
      },

      fetchCategories: async () => {
        try {
          const res = await categoriesApi.getAll();
          set({ categories: res.data });
        } catch (err) {}
      },

      fetchCollections: async () => {
        try {
          const res = await collectionsApi.getAll();
          set({ collections: res.data });
        } catch (err) {}
      },

      fetchColors: async () => {
        try {
          const res = await colorsApi.getAll();
          set({ availableColors: res.data });
        } catch (err) {}
      },

      fetchSizes: async () => {
        try {
          const res = await sizesApi.getAll();
          set({ availableSizes: res.data });
        } catch (err) {}
      },

      fetchOrders: async (params) => {
        try {
          const res = await ordersApi.getAll(params);
          set({ 
            orders: res.data.items,
            pagination: {
              ...get().pagination,
              orders: {
                currentPage: res.data.pageNumber,
                totalPages: res.data.totalPages,
                totalCount: res.data.totalCount
              }
            }
          });
        } catch (err) {}
      },

      fetchCoupons: async () => {
        try {
          const res = await couponsApi.getAll();
          set({ coupons: res.data });
        } catch (err) {}
      },

      fetchInventoryLogs: async (params) => {
        try {
          const res = await inventoryApi.getLogs(params);
          set({ 
            inventoryLogs: res.data.items,
            pagination: {
              ...get().pagination,
              inventoryLogs: {
                currentPage: res.data.pageNumber,
                totalPages: res.data.totalPages,
                totalCount: res.data.totalCount
              }
            }
          });
        } catch (err) {}
      },

      fetchAnnouncements: async (params) => {
        try {
          const res = await announcementsApi.getAll(params);
          set({ 
            announcements: res.data.items,
            pagination: {
              ...get().pagination,
              announcements: {
                currentPage: res.data.pageNumber,
                totalPages: res.data.totalPages,
                totalCount: res.data.totalCount
              }
            }
          });
        } catch (err) {}
      },

      fetchSiteConfig: async () => {
        try {
          const res = await siteSettingsApi.get();
          if (!res.data) return;

          const homeSections = res.data.homeSections || [];
          const processedSections = homeSections.map((s: any) => {
            let extra = {};
            try {
              if (s.type === 'featured') {
                extra = { productIds: JSON.parse(s.configurationJson || '{}').productIds || [] };
              } else if (s.type === 'categories') {
                extra = { items: JSON.parse(s.configurationJson || '[]') };
              }
            } catch (e) {}
            return { ...s, ...extra };
          });

          set(state => ({ 
            siteConfig: { 
              ...state.siteConfig, 
              header: { ...state.siteConfig.header, logoText: res.data.logoText || 'MINIMAL' },
              freeShippingThreshold: res.data.freeShippingThreshold ?? 1000,
              defaultShippingFee: res.data.defaultShippingFee ?? 100,
              contactEmail: res.data.contactEmail,
              contactPhone: res.data.contactPhone,
              announcement: res.data.announcement,
              homeSections: processedSections 
            } 
          }));
        } catch (err) {
          console.error("Failed to fetch site config:", err);
        }
      },

      getProductsByCategory: (category, gender) => {
        let visibleProducts = get().products.filter((p) => {
          if (p.status !== '上架') return false;
          return true;
        });
        
        if (gender && gender !== '全部' && gender !== 'All') {
          // 修改處：如果篩選男裝或女裝，也要包含中性商品
          visibleProducts = visibleProducts.filter(p => p.gender === gender || p.gender === '中性');
        }
        
        if (category === '全部' || category === 'All') return visibleProducts;
        return visibleProducts.filter((p) => p.category === category);
      },

      getProductById: (id) => get().products.find((p) => p.id === id),

      addProduct: async (product) => {
        await productsApi.create(product);
        get().fetchProducts();
      },

      updateProduct: async (id, updates) => {
        await productsApi.update(id, updates);
        get().fetchProducts();
      },

      deleteProduct: async (id) => {
        await productsApi.delete(id);
        get().fetchProducts();
      },

      addCategory: async (name) => {
        await categoriesApi.create({ name });
        get().fetchCategories();
      },

      addCollection: async (collection) => {
        await collectionsApi.create(collection);
        get().fetchCollections();
      },

      updateCollection: async (id, updates) => {
        await collectionsApi.update(id, updates);
        get().fetchCollections();
      },

      deleteCollection: async (id) => {
        await collectionsApi.delete(id);
        get().fetchCollections();
      },

      addColor: async (color) => {
        await colorsApi.create(color);
        get().fetchColors();
      },

      updateColor: async (id, updates) => {
        await colorsApi.update(id, updates);
        get().fetchColors();
      },

      deleteColor: async (id) => {
        await colorsApi.delete(id);
        get().fetchColors();
      },

      addSize: async (size) => {
        await sizesApi.create(size);
        get().fetchSizes();
      },

      updateSize: async (id, updates) => {
        await sizesApi.update(id, updates);
        get().fetchSizes();
      },

      deleteSize: async (id) => {
        await sizesApi.delete(id);
        get().fetchSizes();
      },

      restockSKU: async (skuId, amount, type, operator = '管理員', reason) => {
        await inventoryApi.adjustStock({ skuId, changeAmount: amount, type, operator, reason });
        get().fetchInventoryLogs();
        get().fetchProducts();
      },

      processReturn: async (orderId, operator) => {
        await ordersApi.processReturn(orderId, { orderId, operatorName: operator });
        get().fetchOrders();
        get().fetchProducts();
      },

      updateOrderStatus: async (id, status) => {
        await ordersApi.updateStatus(id, { id, status });
        get().fetchOrders();
      },

      createOrder: async (orderData) => {
        const res = await ordersApi.create(orderData);
        get().fetchOrders();
        return res.data;
      },

      addCoupon: async (coupon) => {
        await couponsApi.create(coupon);
        get().fetchCoupons();
      },

      validateCoupon: (code, total) => {
        const coupon = get().coupons.find((c) => c.code.toUpperCase() === code.toUpperCase() && c.isActive);
        if (!coupon) return null;
        const now = new Date();
        const start = new Date(coupon.startDate);
        const expiry = new Date(coupon.expiryDate);
        if (now < start || now > expiry || (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) || total < coupon.minSpend) return null;
        return coupon;
      },

      addAnnouncement: async (ann) => {
        await announcementsApi.create(ann);
        get().fetchAnnouncements();
      },

      updateAnnouncement: async (id, ann) => {
        await announcementsApi.update(id, ann);
        get().fetchAnnouncements();
      },

      deleteAnnouncement: async (id) => {
        await announcementsApi.delete(id);
        get().fetchAnnouncements();
      },

      updateSiteConfig: async (updates) => {
        await siteSettingsApi.update(updates);
        get().fetchSiteConfig();
      }
    }),
    { name: 'shop-storage' }
  )
);

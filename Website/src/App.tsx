import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useProductStore } from './store/useProductStore';
import Header from './components/Header';
import AnnouncementBar from './components/AnnouncementBar';
import Home from './pages/Home';
import ProductList from './pages/ProductList';
import CollectionProducts from './pages/CollectionProducts';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Checkout from './pages/Checkout';

// Admin Components
import AdminRoute from './components/AdminRoute';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import ProductManagement from './pages/admin/ProductManagement';
import CollectionManagement from './pages/admin/CollectionManagement';
import CategoryManagement from './pages/admin/CategoryManagement';
import ColorManagement from './pages/admin/ColorManagement';
import OrderManagement from './pages/admin/OrderManagement';
import SiteSettings from './pages/admin/SiteSettings';
import CouponManagement from './pages/admin/CouponManagement';
import SizeManagement from './pages/admin/SizeManagement';
import InventoryLogs from './pages/admin/InventoryLogs';
import MemberManagement from './pages/admin/MemberManagement';
import AnnouncementManagement from './pages/admin/AnnouncementManagement';

// 前台佈局組件：包含 Header, Footer 和公告欄
const ClientLayout = () => {
  const { siteConfig } = useProductStore();
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main>
        <Outlet />
      </main>
      <footer className="container footer-desktop-only" style={{padding: '4rem 0', marginTop: '4rem', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-light)', fontSize: '0.8rem', textAlign: 'center', letterSpacing: '0.1em'}}>
        <div style={{marginBottom: '1rem', display: 'flex', justifyContent: 'center', gap: '2rem'}}>
          {siteConfig.footer.links.map((link, idx) => (
            <span key={idx} style={{cursor: 'pointer'}}>{link.label}</span>
          ))}
        </div>
        &copy; {siteConfig.footer.copyright}
      </footer>
    </>
  );
};

const App: React.FC = () => {
  const { fetchProducts, fetchCategories, fetchColors, fetchSizes, fetchAnnouncements, fetchSiteConfig } = useProductStore();

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchColors();
    fetchSizes();
    fetchAnnouncements();
    fetchSiteConfig();
  }, []);

  return (
    <Router>
      <Toaster position="top-center" richColors />
      <div className="app">
        <Routes>
          {/* 前台路由組 */}
          <Route element={<ClientLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<ProductList />} />
            <Route path="/collection/:slug" element={<CollectionProducts />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* 後台登入 */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* 後台管理路由組 */}
          <Route path="/admin" element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="products" element={<ProductManagement />} />
              <Route path="collections" element={<CollectionManagement />} />
              <Route path="categories" element={<CategoryManagement />} />
              <Route path="colors" element={<ColorManagement />} />
              <Route path="sizes" element={<SizeManagement />} />
              <Route path="orders" element={<OrderManagement />} />
              <Route path="coupons" element={<CouponManagement />} />
              <Route path="members" element={<MemberManagement />} />
              <Route path="announcements" element={<AnnouncementManagement />} />
              <Route path="logs" element={<InventoryLogs />} />
              <Route path="settings" element={<SiteSettings />} />
            </Route>
          </Route>

          {/* 404 處理 (選擇性) */}
          <Route path="*" element={<div style={{padding: '5rem', textAlign: 'center'}}><h1>404</h1><p>頁面不存在</p></div>} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;

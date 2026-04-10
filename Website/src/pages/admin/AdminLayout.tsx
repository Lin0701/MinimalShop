import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Package, LogOut, Home, ClipboardList, Settings, TicketPercent, Ruler, Palette, ArrowUpRight, Users, Megaphone } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { toast } from 'sonner';
import '../../styles/admin/Admin.css';

const AdminLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    toast.success('已安全登出管理系統');
    navigate('/admin/login');
  };

  const menuItems = [
    { path: '/admin', icon: <LayoutDashboard size={20} />, label: '總覽' },
    { path: '/admin/products', icon: <Package size={20} />, label: '商品管理' },
    { path: '/admin/collections', icon: <LayoutDashboard size={20} />, label: '主題管理' },
    { path: '/admin/categories', icon: <ShoppingCart size={20} />, label: '分類管理' },
    { path: '/admin/colors', icon: <Palette size={20} />, label: '顏色管理' },
    { path: '/admin/sizes', icon: <Ruler size={20} />, label: '尺寸管理' },
    { path: '/admin/orders', icon: <ClipboardList size={20} />, label: '訂單管理' },
    { path: '/admin/coupons', icon: <TicketPercent size={20} />, label: '優惠券管理' },
    { path: '/admin/members', icon: <Users size={20} />, label: '會員管理' },
    { path: '/admin/announcements', icon: <Megaphone size={20} />, label: '消息公告' },
    { path: '/admin/logs', icon: <ArrowUpRight size={20} />, label: '庫存異動' },
    { path: '/admin/settings', icon: <Settings size={20} />, label: '首頁設定' },
  ];

  const currentLabel = menuItems.find(i => i.path === location.pathname)?.label || '管理中心';

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__logo">
          MINIMAL <span>ADMIN</span>
        </div>
        <nav className="admin-sidebar__nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`admin-nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>
      
      <main className="admin-main">
        <header className="admin-header">
          <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
            <h1 style={{margin: 0}}>{currentLabel}</h1>
          </div>
          
          <div className="admin-top-actions" style={{display: 'flex', alignItems: 'center', gap: '1.5rem'}}>
            <div className="admin-user" style={{display: 'flex', alignItems: 'center', gap: '8px', paddingRight: '1.5rem', borderRight: '1px solid #eee'}}>
              <div style={{width: '32px', height: '32px', backgroundColor: '#1A1A1A', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold'}}>
                {currentUser?.name?.charAt(0)}
              </div>
              <div style={{display: 'flex', flexDirection: 'column'}}>
                <span style={{fontSize: '0.85rem', fontWeight: 'bold'}}>{currentUser?.name}</span>
                <span style={{color: '#999', fontSize: '0.7rem'}}>系統管理員</span>
              </div>
            </div>

            <div style={{display: 'flex', gap: '0.5rem'}}>
              <Link 
                to="/" 
                className="btn-icon" 
                title="回到前台商店"
                style={{display: 'flex', alignItems: 'center', gap: '6px', padding: '0.5rem 1rem', fontSize: '0.8rem', textDecoration: 'none', color: '#666'}}
              >
                <Home size={18} />
                <span>商店首頁</span>
              </Link>
              
              <button 
                className="btn-icon logout" 
                onClick={handleLogout}
                title="登出系統"
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px', padding: '0.5rem 1rem', 
                  fontSize: '0.8rem', color: '#d9534f', border: 'none', background: 'none', cursor: 'pointer'
                }}
              >
                <LogOut size={18} />
                <span>安全登出</span>
              </button>
            </div>
          </div>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default AdminLayout;

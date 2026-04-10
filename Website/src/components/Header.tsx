import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Search, Menu, User, X, Bell, LogOut } from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useProductStore } from '../store/useProductStore';
import { useAuthStore } from '../store/useAuthStore';
import NotificationCenter from './NotificationCenter';
import { toast } from 'sonner';
import '../styles/components/Header.css';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const cartCount = useCartStore((state) => state.getCartCount());
  const { siteConfig, collections, fetchCollections } = useProductStore();
  const { currentUser, logout } = useAuthStore();
  
  const isAuthenticated = !!currentUser;
  const isAdmin = currentUser?.roles?.some(r => r.name === 'admin') || false;

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const handleLogout = () => {
    logout();
    toast.success('已登出帳號');
    navigate('/');
  };

  // 合併靜態連結與動態主題分類
  const dynamicCollections = collections
    .filter(c => c.showInNav)
    .map(c => ({ label: c.name, path: `/collection/${c.slug}`, isNew: true }));

  const allNavLinks = [...siteConfig.header.navLinks, ...dynamicCollections];

  return (
    <header className="header">
      <div className="container header__container">
        <button className="header__menu-btn" onClick={toggleMenu}>
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <Link to="/" className="header__logo">
          {siteConfig.header.logoText}
        </Link>

        <nav className={`header__nav ${isMenuOpen ? 'is-open' : ''}`}>
          {allNavLinks.map((link: any, index) => (
            <Link 
              key={index} 
              to={link.path} 
              className={`header__nav-link ${link.isNew ? 'header__nav-link--new' : ''}`}
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
              {link.isNew && <span className="header__new-dot"></span>}
            </Link>
          ))}
          
          <div className="header__mobile-only">
            {!isAuthenticated ? (
              <Link to="/login" className="header__nav-link" onClick={() => setIsMenuOpen(false)}>LOGIN / JOIN</Link>
            ) : (
              <>
                <Link to="/profile" className="header__nav-link" onClick={() => setIsMenuOpen(false)}>個人中心</Link>
                {isAdmin && (
                  <Link to="/admin" className="header__nav-link" onClick={() => setIsMenuOpen(false)} style={{color: 'var(--color-accent)'}}>
                    管理系統
                  </Link>
                )}
                <button onClick={handleLogout} className="header__nav-link" style={{textAlign: 'left', color: '#d9534f'}}>
                  登出帳號
                </button>
              </>
            )}
          </div>
        </nav>

        <div className="header__actions">
          <button className="header__action-btn desktop-only">
            <Search size={20} />
          </button>
          
          <button className="header__action-btn" onClick={() => setIsNotifOpen(true)}>
            <Bell size={20} />
          </button>

          <Link to={isAuthenticated ? "/profile" : "/login"} className="header__action-btn">
            <User size={20} />
            {isAuthenticated && <span className="header__user-name desktop-only">{currentUser.name}</span>}
          </Link>

          {isAuthenticated && (
            <button onClick={handleLogout} className="header__action-btn desktop-only" title="登出">
              <LogOut size={20} />
            </button>
          )}

          <Link to="/cart" className="header__action-btn header__cart-btn">
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className="header__cart-count">{cartCount}</span>}
          </Link>
        </div>
      </div>
      <NotificationCenter isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
    </header>
  );
};

export default Header;

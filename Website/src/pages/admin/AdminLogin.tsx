import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { toast } from 'sonner';
import { Lock } from 'lucide-react';

const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isAuthenticated, currentUser } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const success = await login(email, password);
    const user = useAuthStore.getState().currentUser;

    // 修正：檢查 roles 陣列中是否有 admin
    const isAdmin = user?.roles?.some(r => r.name === 'admin');

    if (success && isAdmin) {
      toast.success('管理員歡迎回來');
      navigate('/admin');
    } else if (success) {
      toast.error('權限不足：您不是管理員');
      useAuthStore.getState().logout();
    } else {
      toast.error('登入失敗，請檢查帳號或密碼');
    }
  };

  // 如果已經是管理員且已登入，直接導向後台
  React.useEffect(() => {
    const isAdmin = currentUser?.roles?.some(r => r.name === 'admin');
    if (isAdmin) {
      navigate('/admin');
    }
  }, [currentUser, navigate]);

  return (
    <div className="admin-login-page" style={{
      height: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      backgroundColor: 'var(--color-bg)'
    }}>
      <div className="fade-in" style={{
        width: '100%', 
        maxWidth: '400px', 
        padding: '3rem', 
        backgroundColor: 'white', 
        border: '1px solid var(--color-border)',
        borderRadius: '2px'
      }}>
        <div style={{textAlign: 'center', marginBottom: '2rem'}}>
          <div style={{
            width: '50px', 
            height: '50px', 
            backgroundColor: '#1A1A1A', 
            borderRadius: '50%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            <Lock size={24} color="white" />
          </div>
          <h1 style={{fontSize: '1.25rem', letterSpacing: '0.2em'}}>管理員登入</h1>
          <p style={{fontSize: '0.8rem', color: '#888', marginTop: '0.5rem'}}>MINIMAL CLOTHING ADMIN</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-group">
            <label>帳號 (Email)</label>
            <input 
              type="email" 
              required 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="admin@example.com"
            />
          </div>
          <div className="form-group">
            <label>密碼</label>
            <input 
              type="password" 
              required 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="btn-primary" style={{width: '100%', marginTop: '1rem', padding: '1rem'}}>
            ENTER SYSTEM
          </button>
        </form>
        
        <p style={{textAlign: 'center', marginTop: '2rem'}}>
          <button onClick={() => navigate('/')} style={{fontSize: '0.85rem', color: '#888', textDecoration: 'underline'}}>
            返回前台首頁
          </button>
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;

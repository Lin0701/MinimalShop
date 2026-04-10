import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from 'sonner';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
      toast.success('登入成功');
      navigate('/');
    } else {
      toast.error('登入失敗，請檢查電子郵件或密碼');
    }
  };

  return (
    <div className="container" style={{maxWidth: '400px', padding: '6rem 0'}}>
      <div className="fade-in">
        <h1 style={{fontSize: '1.5rem', marginBottom: '2rem', textAlign: 'center', letterSpacing: '0.2em'}}>登入</h1>
        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-group">
            <label>電子郵件</label>
            <input 
              type="email" 
              required 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="your@email.com"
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
          <button type="submit" className="btn-primary" style={{width: '100%', marginTop: '1rem'}}>
            SIGN IN
          </button>
        </form>
        <p style={{textAlign: 'center', marginTop: '2rem', fontSize: '0.85rem', color: '#888'}}>
          還沒有帳號？ <Link to="/register" style={{textDecoration: 'underline', color: '#333'}}>立即註冊</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

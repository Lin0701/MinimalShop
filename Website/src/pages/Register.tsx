import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from 'sonner';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const register = useAuthStore((state) => state.register);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('密碼與確認密碼不符');
      return;
    }
    
    const success = await register(formData.name, formData.email, formData.password);
    
    if (success) {
      toast.success('註冊成功！歡迎加入');
      navigate('/');
    } else {
      toast.error('註冊失敗，該 Email 可能已被使用');
    }
  };

  return (
    <div className="container" style={{maxWidth: '400px', padding: '6rem 0'}}>
      <div className="fade-in">
        <h1 style={{fontSize: '1.5rem', marginBottom: '2rem', textAlign: 'center', letterSpacing: '0.2em'}}>註冊帳號</h1>
        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-group">
            <label>姓名</label>
            <input 
              type="text" 
              required 
              value={formData.name} 
              onChange={(e) => setFormData({...formData, name: e.target.value})} 
              placeholder="您的姓名"
            />
          </div>
          <div className="form-group">
            <label>電子郵件</label>
            <input 
              type="email" 
              required 
              value={formData.email} 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
              placeholder="your@email.com"
            />
          </div>
          <div className="form-group">
            <label>密碼</label>
            <input 
              type="password" 
              required 
              value={formData.password} 
              onChange={(e) => setFormData({...formData, password: e.target.value})} 
              placeholder="至少 8 位字元"
            />
          </div>
          <div className="form-group">
            <label>確認密碼</label>
            <input 
              type="password" 
              required 
              value={formData.confirmPassword} 
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})} 
              placeholder="再次輸入密碼"
            />
          </div>
          <button type="submit" className="btn-primary" style={{width: '100%', marginTop: '1rem'}}>
            CREATE ACCOUNT
          </button>
        </form>
        <p style={{textAlign: 'center', marginTop: '2rem', fontSize: '0.85rem', color: '#888'}}>
          已經有帳號了？ <Link to="/login" style={{textDecoration: 'underline', color: '#333'}}>登入</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

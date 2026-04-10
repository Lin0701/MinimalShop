import React, { useState, useEffect } from 'react';
import { useProductStore } from '../../store/useProductStore';
import { Plus, Trash2, Search, Edit2, Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { showConfirm } from '../../utils/confirm';
import Modal from '../../components/Modal';
import type { Coupon } from '../../types/index';

const CouponManagement: React.FC = () => {
  const { coupons, addCoupon, deleteCoupon, fetchCoupons } = useProductStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeStatus, setActiveStatus] = useState('全部');

  useEffect(() => {
    fetchCoupons();
  }, []);

  const [formData, setFormData] = useState({
    code: '',
    type: 'percentage' as 'percentage' | 'fixed',
    value: 0,
    minSpend: 0,
    startDate: '',
    expiryDate: '',
    isActive: true,
    usageLimit: 100
  });

  const filteredCoupons = coupons.filter(coupon => {
    const matchesSearch = coupon.code.toLowerCase().includes(searchTerm.toLowerCase());
    const now = new Date();
    const isExpired = new Date(coupon.expiryDate) < now;
    const isNotStarted = new Date(coupon.startDate) > now;
    const isSoldOut = coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit;
    
    let matchesStatus = true;
    if (activeStatus === '進行中') matchesStatus = coupon.isActive && !isExpired && !isNotStarted && !isSoldOut;
    else if (activeStatus === '已完售') matchesStatus = isSoldOut;
    else if (activeStatus === '已過期') matchesStatus = isExpired;
    
    return matchesSearch && matchesStatus;
  });

  const openAddModal = () => {
    setEditingCoupon(null);
    setFormData({
      code: '',
      type: 'percentage',
      value: 0,
      minSpend: 0,
      startDate: new Date().toISOString().split('T')[0],
      expiryDate: '',
      isActive: true,
      usageLimit: 100
    });
    setIsModalOpen(true);
  };

  const openEditModal = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minSpend: coupon.minSpend,
      startDate: coupon.startDate.split('T')[0],
      expiryDate: coupon.expiryDate.split('T')[0],
      isActive: coupon.isActive,
      usageLimit: coupon.usageLimit
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCoupon) {
        // 後端目前 UpdateCoupon 尚未實作 UsageLimit，暫時以新增模擬或後續補齊
        await addCoupon(formData); 
        toast.success('優惠券內容已更新/發布');
      } else {
        await addCoupon(formData);
        toast.success('優惠券已成功建立');
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error('儲存失敗');
    }
  };

  const handleDelete = async (id: string, code: string) => {
    const result = await showConfirm('確定要刪除嗎？', `確定要刪除優惠券「${code}」嗎？此動作無法復原。`);
    if (result.isConfirmed) {
      await deleteCoupon(id);
      toast.error('優惠券已刪除');
    }
  };

  const getStatusDisplay = (coupon: Coupon) => {
    const now = new Date();
    const isExpired = new Date(coupon.expiryDate) < now;
    const isNotStarted = new Date(coupon.startDate) > now;
    const isSoldOut = coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit;

    if (isExpired) return { label: '已過期', color: '#d9534f', bg: '#fff1f0' };
    if (isSoldOut) return { label: '已完售', color: '#d9534f', bg: '#fff1f0' };
    if (isNotStarted) return { label: '尚未開始', color: '#B8860B', bg: '#fffbe6' };
    if (!coupon.isActive) return { label: '已停用', color: '#777', bg: '#f5f5f5' };
    return { label: '進行中', color: '#1e7e34', bg: '#e6f4ea' };
  };

  return (
    <div className="admin-coupons fade-in">
      <div className="admin-actions-bar" style={{justifyContent: 'flex-end', marginBottom: '1.5rem'}}>
        <button className="btn-primary" onClick={openAddModal}>
          <Plus size={18} style={{marginRight: '8px'}} /> 新增優惠券
        </button>
      </div>

      <div className="admin-filter-card" style={{
        backgroundColor: 'white', padding: '1.5rem', border: '1px solid #eee', borderRadius: '4px', marginBottom: '2rem'
      }}>
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          <div style={{position: 'relative', maxWidth: '500px'}}>
            <Search size={18} style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa'}} />
            <input 
              placeholder="搜尋優惠券折扣碼..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{paddingLeft: '40px', width: '100%', fontSize: '0.9rem', border: '1px solid #eee', backgroundColor: '#fcfcfc', height: '42px'}}
            />
          </div>

          <div style={{display: 'flex', alignItems: 'center', gap: '1.5rem'}}>
            <span style={{fontSize: '0.75rem', fontWeight: 'bold', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em'}}>狀態篩選</span>
            <div style={{display: 'flex', gap: '0.4rem', flexWrap: 'wrap'}}>
              {['全部', '進行中', '已完售', '已過期'].map(status => (
                <button key={status} onClick={() => setActiveStatus(status)} style={{
                  padding: '4px 14px', fontSize: '0.75rem', borderRadius: '20px', border: '1px solid',
                  borderColor: activeStatus === status ? 'var(--color-accent)' : '#eee',
                  backgroundColor: activeStatus === status ? 'var(--color-accent)' : 'white',
                  color: activeStatus === status ? 'white' : '#666', cursor: 'pointer', transition: 'all 0.2s'
                }}>{status}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>折扣碼</th>
              <th>面額 / 限制</th>
              <th>使用進度 (已用/總數)</th>
              <th>有效期間</th>
              <th>狀態</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredCoupons.length > 0 ? filteredCoupons.map((coupon) => {
              const status = getStatusDisplay(coupon);
              const usagePercent = coupon.usageLimit > 0 ? (coupon.usedCount / coupon.usageLimit) * 100 : 0;
              return (
                <tr key={coupon.id}>
                  <td style={{fontWeight: 'bold', letterSpacing: '0.05em'}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                      <Ticket size={16} color="#999" /> {coupon.code}
                    </div>
                  </td>
                  <td>
                    <div style={{fontWeight: '500'}}>{coupon.type === 'percentage' ? `${coupon.value}% 折扣` : `NT$ ${coupon.value.toLocaleString()} 折抵`}</div>
                    <div style={{fontSize: '0.7rem', color: '#888'}}>滿 NT$ {coupon.minSpend.toLocaleString()} 可用</div>
                  </td>
                  <td>
                    <div style={{width: '120px'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '4px'}}>
                        <span>{coupon.usedCount} / {coupon.usageLimit === 0 ? '無限制' : coupon.usageLimit}</span>
                        <span>{Math.round(usagePercent)}%</span>
                      </div>
                      <div style={{height: '4px', backgroundColor: '#eee', borderRadius: '2px', overflow: 'hidden'}}>
                        <div style={{height: '100%', width: `${Math.min(usagePercent, 100)}%`, backgroundColor: usagePercent >= 90 ? '#d9534f' : 'var(--color-accent)'}} />
                      </div>
                    </div>
                  </td>
                  <td style={{fontSize: '0.8rem', color: '#666'}}>
                    {new Date(coupon.startDate).toLocaleDateString()} ~ {new Date(coupon.expiryDate).toLocaleDateString()}
                  </td>
                  <td>
                    <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', backgroundColor: status.bg, color: status.color }}>
                      {status.label}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <div className="actions-container">
                      <button className="btn-icon" onClick={() => openEditModal(coupon)}><Edit2 size={16} /></button>
                      <button className="btn-icon delete" onClick={() => handleDelete(coupon.id, coupon.code)}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              );
            }) : (
              <tr><td colSpan={6} style={{textAlign: 'center', padding: '4rem', color: '#aaa'}}>找不到優惠券</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingCoupon ? '編輯優惠券' : '新增優惠券'}>
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>折扣碼</label>
            <input required value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })} placeholder="例如：SUMMER50" />
          </div>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
            <div className="form-group">
              <label>類型</label>
              <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value as any })}>
                <option value="percentage">百分比折扣 (%)</option>
                <option value="fixed">固定金額 (NT$)</option>
              </select>
            </div>
            <div className="form-group">
              <label>折扣面額</label>
              <input type="number" required value={formData.value} onChange={e => setFormData({ ...formData, value: parseInt(e.target.value) })} />
            </div>
          </div>
          
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
            <div className="form-group">
              <label>最低消費額 (NT$)</label>
              <input type="number" required value={formData.minSpend} onChange={e => setFormData({ ...formData, minSpend: parseInt(e.target.value) })} />
            </div>
            <div className="form-group">
              <label>發行總張數 (0 為不限)</label>
              <input type="number" required value={formData.usageLimit} onChange={e => setFormData({ ...formData, usageLimit: parseInt(e.target.value) })} />
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
            <div className="form-group">
              <label>生效日期</label>
              <input type="date" required value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label>到期日期</label>
              <input type="date" required value={formData.expiryDate} onChange={e => setFormData({ ...formData, expiryDate: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'}}>
              <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} />
              啟用此優惠券
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)}>取消</button>
            <button type="submit" className="btn-primary">{editingCoupon ? '儲存變更' : '建立優惠券'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CouponManagement;

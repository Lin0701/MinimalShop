import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useProductStore } from '../store/useProductStore';
import { User, Package, MapPin, LogOut, Plus, Trash2, Edit2, ChevronRight, Clock, MapPinned, CreditCard, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import Modal from '../components/Modal';
import type { UserAddress, Order } from '../types/index';

const Profile: React.FC = () => {
  const { currentUser, logout, updateProfile, addAddress, updateAddress, deleteAddress, refreshCurrentUser } = useAuthStore();
  const { orders, fetchOrders } = useProductStore();
  
  const [activeTab, setActiveTab] = useState<'orders' | 'settings' | 'addresses'>('orders');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingAddress, setEditingAddress] = useState<UserAddress | null>(null);
  
  const [profileForm, setProfileForm] = useState({ name: currentUser?.name || '' });
  const [addressForm, setAddressForm] = useState({
    title: '', recipientName: '', phoneNumber: '', fullAddress: '', isDefault: false
  });

  useEffect(() => {
    fetchOrders();
    refreshCurrentUser();
  }, []);

  useEffect(() => {
    if (currentUser) setProfileForm({ name: currentUser.name });
  }, [currentUser]);

  if (!currentUser) return <div className="container" style={{padding: '4rem 0', textAlign: 'center'}}>請先登入</div>;

  const userOrders = orders.filter(o => o.email === currentUser.email || o.userId === currentUser.id);

  const handleOpenAdd = () => {
    setEditingAddress(null);
    setAddressForm({ title: '', recipientName: currentUser.name, phoneNumber: '', fullAddress: '', isDefault: false });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (addr: UserAddress) => {
    setEditingAddress(addr);
    setAddressForm({ title: addr.title, recipientName: addr.recipientName, phoneNumber: addr.phoneNumber, fullAddress: addr.fullAddress, isDefault: addr.isDefault });
    setIsModalOpen(true);
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsOrderModalOpen(true);
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingAddress) {
        await updateAddress(editingAddress.id, addressForm);
        toast.success('收件地址已更新');
      } else {
        await addAddress(addressForm);
        toast.success('收件地址已新增');
      }
      setIsModalOpen(false);
    } catch (e) {
      toast.error('儲存失敗');
    }
  };

  return (
    <div className="profile-container">
      <div className="container">
        <div className="profile-layout">
          {/* Sidebar */}
          <aside className="profile-nav-wrapper">
            <div className="user-brief desktop-only">
              <div className="avatar-large">{currentUser.name.charAt(0)}</div>
              <h3>{currentUser.name}</h3>
              <p>{currentUser.email}</p>
            </div>
            
            <nav className="profile-tabs">
              <button className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}>
                <Package size={18} /> <span>訂單紀錄</span>
              </button>
              <button className={activeTab === 'addresses' ? 'active' : ''} onClick={() => setActiveTab('addresses')}>
                <MapPin size={18} /> <span>收件地址</span>
              </button>
              <button className={activeTab === 'settings' ? 'active' : ''} onClick={() => setActiveTab('settings')}>
                <User size={18} /> <span>帳號設定</span>
              </button>
            </nav>
          </aside>

          {/* Main Area */}
          <main className="profile-main-content">
            {activeTab === 'orders' && (
              <div className="tab-pane fade-in">
                <h2 className="pane-title desktop-only">訂單紀錄</h2>
                <div className="order-list">
                  {userOrders.length > 0 ? userOrders.map(order => (
                    <div key={order.id} className="order-card">
                      <div className="order-card__header">
                        <span className="order-number">{order.orderNumber}</span>
                        <span className={`status-badge ${order.status}`}>{order.status}</span>
                      </div>
                      <div className="order-card__body">
                        <div className="order-meta"><Clock size={14} /> {new Date(order.createdAt).toLocaleDateString()}</div>
                        <div className="order-price">NT$ {order.totalAmount.toLocaleString()}</div>
                      </div>
                      <div className="order-card__footer">
                        <button className="btn-text" onClick={() => handleViewOrder(order)}>查看詳情 <ChevronRight size={14} /></button>
                      </div>
                    </div>
                  )) : (
                    <div className="empty-box">目前尚無訂單紀錄</div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="tab-pane fade-in">
                <div className="address-page-header">
                  <h2 className="pane-title">常用收件地址</h2>
                  <button className="add-address-btn" onClick={handleOpenAdd}>
                    <Plus size={18} /> <span>新增地址</span>
                  </button>
                </div>

                <div className="address-grid">
                  {currentUser.addresses?.map(addr => (
                    <div key={addr.id} className={`addr-card ${addr.isDefault ? 'is-default' : ''}`}>
                      <div className="addr-card__top">
                        <span className="addr-tag">{addr.title}</span>
                        <div className="addr-actions">
                          <button onClick={() => handleOpenEdit(addr)} title="編輯"><Edit2 size={16} /></button>
                          <button onClick={() => deleteAddress(addr.id)} className="delete" title="刪除"><Trash2 size={16} /></button>
                        </div>
                      </div>
                      <div className="addr-card__info">
                        <strong>{addr.recipientName}</strong>
                        <span>{addr.phoneNumber}</span>
                      </div>
                      <p className="addr-full">{addr.fullAddress}</p>
                      {addr.isDefault && <div className="default-indicator">預設地址</div>}
                    </div>
                  ))}
                  {(!currentUser.addresses || currentUser.addresses.length === 0) && (
                    <div className="empty-box" style={{gridColumn: '1/-1'}}>尚未建立常用地址</div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="tab-pane fade-in">
                <h2 className="pane-title">帳號設定</h2>
                <form className="settings-form" onSubmit={async (e) => { e.preventDefault(); await updateProfile(profileForm); toast.success('更新成功'); }}>
                  <div className="form-group">
                    <label>真實姓名</label>
                    <input value={profileForm.name} onChange={e => setProfileForm({name: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>電子郵件</label>
                    <input value={currentUser.email} disabled className="disabled-input" />
                  </div>
                  <button type="submit" className="btn-primary" style={{width: '100%', marginTop: '1rem'}}>儲存變更</button>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>

      <style>{`
        .profile-container { background-color: #fcfcfc; min-height: calc(100vh - 80px); padding: 4rem 0; overflow-x: hidden; }
        .profile-layout { display: grid; grid-template-columns: 280px 1fr; gap: 4rem; align-items: flex-start; }
        
        .profile-nav-wrapper { background: white; border: 1px solid #eee; padding: 2.5rem 1.5rem; position: sticky; top: 120px; z-index: 10; height: fit-content; }
        
        .user-brief { text-align: center; margin-bottom: 2rem; display: flex; flex-direction: column; align-items: center; }
        .avatar-large { 
          width: 64px; height: 64px; background: #1a1a1a; color: white; border-radius: 50%; 
          display: flex; align-items: center; justify-content: center; margin-bottom: 1rem; 
          font-size: 1.25rem; font-weight: bold; text-transform: uppercase; 
        }
        .user-brief h3 { font-size: 1rem; margin: 0 0 0.25rem 0; color: #1a1a1a; }
        .user-brief p { font-size: 0.75rem; color: #999; margin: 0; }
        
        .profile-tabs { display: flex; flex-direction: column; gap: 0.5rem; }
        .profile-tabs button { 
          display: flex; align-items: center; gap: 1rem; padding: 1rem; font-size: 0.9rem; color: #666; 
          border-radius: 4px; transition: all 0.2s; text-align: left; border: none; background: none; cursor: pointer;
        }
        .profile-tabs button.active { background: #1a1a1a; color: white; }

        .address-page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2.5rem; }
        .add-address-btn { display: flex; align-items: center; gap: 8px; background: #1a1a1a; color: white; padding: 0.75rem 1.5rem; font-size: 0.85rem; border-radius: 4px; border: none; cursor: pointer; }
        .address-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
        .addr-card { background: white; border: 1px solid #eee; padding: 1.5rem; transition: all 0.2s; position: relative; }
        .addr-card.is-default { border-color: #1a1a1a; border-width: 2px; }
        .addr-card__top { display: flex; justify-content: space-between; margin-bottom: 1rem; }
        .addr-tag { font-size: 0.7rem; background: #f5f5f5; padding: 2px 8px; font-weight: bold; }
        .addr-actions { display: flex; gap: 1rem; color: #ccc; }
        .addr-actions button { background: none; border: none; cursor: pointer; color: inherit; padding: 0; }
        .addr-actions button:hover { color: #1a1a1a; }
        .addr-actions .delete:hover { color: #d9534f; }
        .addr-card__info { margin-bottom: 0.5rem; display: flex; gap: 10px; align-items: center; }
        .addr-full { font-size: 0.85rem; color: #666; line-height: 1.6; }
        .default-indicator { margin-top: 1rem; font-size: 0.7rem; color: #1a1a1a; font-weight: bold; }

        .pane-title { font-size: 1.5rem; font-weight: 300; letter-spacing: 0.1em; }
        .empty-box { padding: 4rem; text-align: center; background: #fafafa; border: 1px dashed #ddd; color: #888; }
        
        .order-card { background: white; border: 1px solid #eee; padding: 1.5rem; margin-bottom: 1rem; }
        .order-card__header { display: flex; justify-content: space-between; margin-bottom: 0.75rem; }
        .status-badge { font-size: 0.7rem; padding: 2px 8px; border-radius: 10px; background: #eee; }

        .settings-form { max-width: 500px; background: white; padding: 2rem; border: 1px solid #eee; }
        .disabled-input { background: #f9f9f9; color: #999; cursor: not-allowed; border: 1px solid #eee; padding: 0.75rem; width: 100%; box-sizing: border-box; }

        /* Order Detail Modal Styles */
        .order-detail { display: flex; flex-direction: column; gap: 2rem; }
        .detail-section { border-bottom: 1px solid #eee; padding-bottom: 1.5rem; }
        .detail-section:last-child { border: none; }
        .detail-section h4 { font-size: 0.9rem; margin-bottom: 1rem; display: flex; align-items: center; gap: 8px; color: #1a1a1a; }
        .detail-row { display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 0.5rem; color: #666; }
        .detail-row .value { color: #1a1a1a; font-weight: 500; text-align: right; }
        
        .item-list { display: flex; flex-direction: column; gap: 1rem; }
        .order-item-row { display: flex; gap: 1rem; align-items: center; }
        .order-item-row img { width: 50px; height: 66px; object-fit: cover; background: #fafafa; }
        .order-item-info { flex: 1; }
        .order-item-info .name { font-size: 0.85rem; font-weight: 500; display: block; }
        .order-item-info .spec { font-size: 0.75rem; color: #999; }
        .order-item-price { font-size: 0.85rem; font-weight: 500; }

        @media (max-width: 1024px) {
          .profile-layout { grid-template-columns: 1fr; gap: 0; }
          .profile-container { padding: 0; background: white; }
          .profile-nav-wrapper { position: sticky; top: 10px; width: 100%; padding: 0; border: none; z-index: 10; background: white; }
          .profile-tabs { flex-direction: row; overflow-x: auto; padding: 0 1rem; scrollbar-width: none; }
          .profile-tabs button { padding: 1.25rem 1rem; flex-shrink: 0; border-radius: 0; border-bottom: 2px solid transparent; }
          .profile-tabs button.active { background: transparent !important; color: #1a1a1a; border-bottom-color: #1a1a1a; }
          .desktop-only { display: none !important; }
          .profile-main-content { padding: 2rem 1.25rem; }
          .address-page-header { flex-direction: column; align-items: flex-start; gap: 1.5rem; margin-bottom: 2rem; }
          .add-address-btn { width: 100%; justify-content: center; padding: 1rem; }
          .pane-title { font-size: 1.25rem; }
          .address-grid { grid-template-columns: 1fr; }
          .settings-form { border: none; padding: 0; max-width: none; }
        }
      `}</style>

      {/* Modals... */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingAddress ? '編輯地址' : '新增地址'}>
        <form className="admin-form" onSubmit={handleAddressSubmit}>
          <div className="form-group"><label>地址標籤 (如：家)</label><input required value={addressForm.title} onChange={e => setAddressForm({...addressForm, title: e.target.value})} /></div>
          <div className="form-group"><label>收件人</label><input required value={addressForm.recipientName} onChange={e => setAddressForm({...addressForm, recipientName: e.target.value})} /></div>
          <div className="form-group"><label>電話</label><input required value={addressForm.phoneNumber} onChange={e => setAddressForm({...addressForm, phoneNumber: e.target.value})} /></div>
          <div className="form-group"><label>地址</label><input required value={addressForm.fullAddress} onChange={e => setAddressForm({...addressForm, fullAddress: e.target.value})} /></div>
          <div className="form-group"><label style={{display: 'flex', alignItems: 'center', gap: '8px'}}><input type="checkbox" checked={addressForm.isDefault} onChange={e => setAddressForm({...addressForm, isDefault: e.target.checked})} /> 設為預設</label></div>
          <div className="form-actions"><button type="submit" className="btn-primary" style={{width: '100%'}}>儲存</button></div>
        </form>
      </Modal>

      <Modal isOpen={isOrderModalOpen} onClose={() => setIsOrderModalOpen(false)} title="訂單詳情" maxWidth="500px">
        {selectedOrder && (
          <div className="order-detail">
            <div className="detail-section">
              <h4><Package size={16} /> 訂單資訊</h4>
              <div className="detail-row"><span>訂單編號</span><span className="value">{selectedOrder.orderNumber}</span></div>
              <div className="detail-row"><span>下單日期</span><span className="value">{new Date(selectedOrder.createdAt).toLocaleString()}</span></div>
              <div className="detail-row"><span>目前狀態</span><span className="value">{selectedOrder.status}</span></div>
            </div>
            <div className="detail-section">
              <h4><MapPinned size={16} /> 收件資訊</h4>
              <div className="detail-row"><span>收件人</span><span className="value">{selectedOrder.customerName}</span></div>
              <div className="detail-row"><span>配送地址</span><span className="value">{selectedOrder.address}</span></div>
            </div>
            <div className="detail-section">
              <h4><ShoppingBag size={16} /> 商品明細</h4>
              <div className="item-list">
                {selectedOrder.items?.map((item, idx) => (
                  <div key={idx} className="order-item-row">
                    <img src={item.imageUrl ? `http://localhost:5016/api/fileassets/${item.imageUrl}/preview` : ''} alt={item.productName} />
                    <div className="order-item-info">
                      <span className="name">{item.productName}</span>
                      <span className="spec">{item.color} / {item.size} x {item.quantity}</span>
                    </div>
                    <div className="order-item-price">NT$ {item.unitPrice.toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="detail-section">
              <div className="detail-row" style={{fontSize: '1rem', marginTop: '1rem'}}>
                <span style={{fontWeight: 'bold'}}>訂單總計</span>
                <span style={{fontWeight: 'bold', color: 'var(--color-accent)'}}>NT$ {selectedOrder.totalAmount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Profile;

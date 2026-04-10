import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';
import { useProductStore } from '../store/useProductStore';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from 'sonner';
import { ChevronLeft, CreditCard, Truck, MapPin, Check } from 'lucide-react';
import '../styles/pages/Checkout.css';

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { cart, getCartTotal, clearCart } = useCartStore();
  const { products, createOrder, siteConfig } = useProductStore();
  const { currentUser, refreshCurrentUser } = useAuthStore();
  
  const cartTotal = getCartTotal();
  
  // 取得動態運費參數
  const shippingThreshold = siteConfig.freeShippingThreshold ?? 1000;
  const defaultShippingFee = siteConfig.defaultShippingFee ?? 100;
  const currentShippingFee = cartTotal >= shippingThreshold ? 0 : defaultShippingFee;
  
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: '',
    address: '',
    shippingMethod: 'home' as 'home' | 'cvs',
    paymentMethod: 'card' as 'card' | 'linepay'
  });

  useEffect(() => { refreshCurrentUser(); }, []);

  useEffect(() => {
    const defaultAddr = currentUser?.addresses.find(a => a.isDefault);
    if (defaultAddr) {
      setFormData(prev => ({ ...prev, name: defaultAddr.recipientName, phone: defaultAddr.phoneNumber, address: defaultAddr.fullAddress }));
    }
  }, [currentUser]);

  if (cart.length === 0) { navigate('/cart'); return null; }

  const handleSelectAddress = (addr: any) => {
    setFormData({ ...formData, name: addr.recipientName, phone: addr.phoneNumber, address: addr.fullAddress });
    toast.info(`已載入地址：${addr.title}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const orderPayload = {
      userId: currentUser?.id || null,
      customerName: formData.name,
      email: formData.email,
      address: `${formData.shippingMethod === 'cvs' ? '[超商取貨] ' : ''}${formData.address}`,
      items: cart.map(item => {
        const product = products.find(p => p.id === item.id);
        const sku = product?.skus?.find(s => s.color === item.selectedColor && s.size === item.selectedSize);
        return { skuId: sku?.id, quantity: item.quantity };
      }),
      couponCode: null 
    };

    try {
      await createOrder(orderPayload);
      toast.success('訂單成立');
      clearCart();
      navigate('/profile');
    } catch (err) { toast.error('建立訂單失敗'); }
  };

  // 如果是超商取貨，通常有固定金額(如60)，但我們這裡讓他統一遵循免運門檻與預設運費(或您可自訂)
  const appliedShippingFee = formData.shippingMethod === 'cvs' ? (cartTotal >= shippingThreshold ? 0 : 60) : currentShippingFee;
  const displayTotal = cartTotal + appliedShippingFee;

  return (
    <div className="checkout">
      <div className="container">
        <button onClick={() => navigate('/cart')} className="back-btn" style={{padding: '1.5rem 0', display: 'flex', alignItems: 'center', gap: '8px', border: 'none', background: 'none', cursor: 'pointer', color: '#666'}}>
          <ChevronLeft size={20} /> 返回購物袋
        </button>

        <div className="checkout__grid">
          <div className="checkout__main">
            <form id="checkout-form" onSubmit={handleSubmit}>
              {currentUser && currentUser.addresses.length > 0 && (
                <section className="checkout-section">
                  <h2 className="checkout-section__title"><MapPin size={20} /> 快速選取地址</h2>
                  <div className="address-scroll-container">
                    {currentUser.addresses.map(addr => {
                      const isSelected = formData.address === addr.fullAddress;
                      return (
                        <div key={addr.id} onClick={() => handleSelectAddress(addr)} className={`address-mini-card ${isSelected ? 'active' : ''}`} style={{ border: isSelected ? '2px solid #1a1a1a' : '1px solid #eee', position: 'relative' }}>
                          {isSelected && <Check size={16} style={{position: 'absolute', top: '10px', right: '10px'}} />}
                          <div style={{fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '0.5rem'}}>{addr.title}</div>
                          <div style={{fontSize: '0.75rem', color: '#666'}}>{addr.recipientName}</div>
                          <div style={{fontSize: '0.7rem', color: '#999', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{addr.fullAddress}</div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              <section className="checkout-section">
                <h2 className="checkout-section__title">收件資訊</h2>
                <div className="admin-form">
                  <div className="form-group"><label>收件人姓名</label><input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
                  <div className="form-group"><label>電子郵件</label><input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
                  <div className="form-group"><label>聯絡電話</label><input type="tel" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} /></div>
                  <div className="form-group"><label>配送地址</label><input required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="詳細地址或門市資訊" /></div>
                </div>
              </section>

              <section className="checkout-section">
                <h2 className="checkout-section__title"><Truck size={20} /> 物流方式</h2>
                <div className="selection-group">
                  <label className={`selection-card ${formData.shippingMethod === 'home' ? 'active' : ''}`}>
                    <input type="radio" name="ship" checked={formData.shippingMethod === 'home'} onChange={() => setFormData({...formData, shippingMethod: 'home'})} style={{display: 'none'}} />
                    <span className="selection-card__info"><span className="title">宅配到府</span><span className="desc">2-3 天送達</span></span>
                    <span className="price">{currentShippingFee === 0 ? '免運' : `NT$ ${currentShippingFee}`}</span>
                  </label>
                  <label className={`selection-card ${formData.shippingMethod === 'cvs' ? 'active' : ''}`}>
                    <input type="radio" name="ship" checked={formData.shippingMethod === 'cvs'} onChange={() => setFormData({...formData, shippingMethod: 'cvs'})} style={{display: 'none'}} />
                    <span className="selection-card__info"><span className="title">超商取貨</span><span className="desc">7-11/全家</span></span>
                    <span className="price">{ (cartTotal >= shippingThreshold ? 0 : 60) === 0 ? '免運' : 'NT$ 60' }</span>
                  </label>
                </div>
              </section>

              <section className="checkout-section" style={{borderBottom: 'none'}}>
                <h2 className="checkout-section__title"><CreditCard size={20} /> 支付方式</h2>
                <div className="selection-group">
                  <label className={`selection-card ${formData.paymentMethod === 'card' ? 'active' : ''}`}>
                    <input type="radio" name="pay" checked={formData.paymentMethod === 'card'} onChange={() => setFormData({...formData, paymentMethod: 'card'})} style={{display: 'none'}} />
                    <span className="selection-card__info"><span className="title">信用卡</span><span className="desc">一次付清</span></span>
                  </label>
                  <label className={`selection-card ${formData.paymentMethod === 'linepay' ? 'active' : ''}`}>
                    <input type="radio" name="pay" checked={formData.paymentMethod === 'linepay'} onChange={() => setFormData({...formData, paymentMethod: 'linepay'})} style={{display: 'none'}} />
                    <span className="selection-card__info"><span className="title">LINE Pay</span><span className="desc">快速支付</span></span>
                  </label>
                </div>
              </section>
            </form>
          </div>

          <aside className="checkout__summary">
            <div className="summary-card">
              <h2 className="summary-title">訂單明細</h2>
              <div className="checkout-items">
                {cart.map(item => (
                  <div key={`${item.id}-${item.selectedSize}`} className="checkout-item">
                    <img src={item.imageAssetIds?.[0] ? `http://localhost:5016/api/fileassets/${item.imageAssetIds[0]}/preview` : ''} alt={item.name} />
                    <div className="checkout-item__info">
                      <span className="name">{item.name}</span>
                      <span className="meta">{item.selectedColor}/{item.selectedSize} x {item.quantity}</span>
                      <span className="price">NT$ {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{borderTop: '1px solid #eee', paddingTop: '1.5rem'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem'}}><span>商品小計</span><span>NT$ {cartTotal.toLocaleString()}</span></div>
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '0.9rem'}}><span>運費</span><span>NT$ {appliedShippingFee.toLocaleString()}</span></div>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid #eee'}}>
                  <span style={{fontWeight: 'bold'}}>總計</span>
                  <span style={{fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-accent)'}}>NT$ {displayTotal.toLocaleString()}</span>
                </div>
              </div>
              <button type="submit" form="checkout-form" className="btn-primary checkout-submit desktop-only">確認下單</button>
            </div>
          </aside>
        </div>
      </div>

      <div className="checkout-submit-fixed">
        <button type="submit" form="checkout-form" className="btn-primary" style={{width: '100%', padding: '1rem', letterSpacing: '0.1em'}}>
          確認下單 NT$ {displayTotal.toLocaleString()}
        </button>
      </div>
    </div>
  );
};

export default Checkout;

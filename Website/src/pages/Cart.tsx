import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useCartStore } from '../store/useCartStore';
import { useProductStore } from '../store/useProductStore';
import { Trash2, Minus, Plus, Ticket } from 'lucide-react';
import '../styles/pages/Cart.css';
import type { Coupon } from '../types/index';

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateQuantity, getCartTotal } = useCartStore();
  const { validateCoupon, products, siteConfig } = useProductStore();
  const cartTotal = getCartTotal();

  // 取得動態運費參數
  const shippingThreshold = siteConfig.freeShippingThreshold ?? 1000;
  const defaultShippingFee = siteConfig.defaultShippingFee ?? 100;
  const shippingFee = cartTotal >= shippingThreshold ? 0 : defaultShippingFee;

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  const handleApplyCoupon = () => {
    const coupon = validateCoupon(couponCode, cartTotal);
    if (coupon) {
      setAppliedCoupon(coupon);
      toast.success('已套用折扣碼：' + coupon.code);
    } else {
      toast.error('無效的折扣碼或未達最低消費門檻');
    }
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === 'percentage') {
      return Math.round(cartTotal * (appliedCoupon.value / 100));
    }
    return appliedCoupon.value;
  };

  const discountAmount = calculateDiscount();
  const finalTotal = cartTotal - discountAmount;

  const handleCheckout = () => {
    for (const item of cart) {
      const latestProduct = products.find(p => p.id === item.id);
      if (!latestProduct) {
        toast.error(`商品「${item.name}」已下架或不存在`);
        return;
      }
      const targetSku = latestProduct.skus?.find(s => s.color === item.selectedColor && s.size === item.selectedSize);
      const availableStock = targetSku ? targetSku.stock : 0;
      if (availableStock < item.quantity) {
        toast.error(`規格「${item.selectedColor}/${item.selectedSize}」目前庫存不足 (剩餘 ${availableStock} 件)`);
        return;
      }
    }
    navigate('/checkout');
  };

  const handleUpdateQty = (id: string, color: string, size: string, currentQty: number, change: number) => {
    const item = cart.find(i => i.id === id && i.selectedColor === color && i.selectedSize === size);
    if (!item) return;
    const latestProduct = products.find(p => p.id === id);
    if (!latestProduct) return;
    const targetSku = latestProduct.skus?.find(s => s.color === color && s.size === size);
    const availableStock = targetSku ? targetSku.stock : 0;
    if (change > 0 && currentQty + change > availableStock) {
      toast.error(`已達規格 ${color}/${size} 的庫存上限`);
      return;
    }
    if (currentQty + change < 1) return;
    updateQuantity(id, color, size, currentQty + change);
  };

  const handleRemove = (id: string, color: string, size: string, name: string) => {
    removeFromCart(id, color, size);
    toast.error(`${name} 已從購物袋移除`);
  };

  if (cart.length === 0) {
    return (
      <div className="cart-empty container fade-in">
        <h2>購物袋內目前沒有商品</h2>
        <p>探索我們的系列，找到適合您的簡約風格。</p>
        <Link to="/products" className="cart-empty__btn">前往精選系列</Link>
      </div>
    );
  }

  return (
    <div className="cart container fade-in">
      <h1 className="cart__title">您的購物袋</h1>
      
      <div className="cart__grid">
        <div className="cart__items">
          {cart.map(item => {
            const itemImageUrl = item.imageAssetIds?.[0] 
              ? `http://localhost:5016/api/fileassets/${item.imageAssetIds[0]}/preview`
              : 'https://via.placeholder.com/150?text=No+Image';

            return (
              <div key={`${item.id}-${item.selectedColor}-${item.selectedSize}`} className="cart-item">
                <div className="cart-item__image">
                  <img src={itemImageUrl} alt={item.name} />
                </div>
                
                <div className="cart-item__info">
                  <div className="cart-item__header">
                    <h3 className="cart-item__name">{item.name}</h3>
                    <button 
                      onClick={() => handleRemove(item.id, item.selectedColor, item.selectedSize, item.name)}
                      className="cart-item__remove"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  
                  <p className="cart-item__options">
                    {item.selectedColor} / {item.selectedSize}
                  </p>
                  
                  <div className="cart-item__footer">
                    <div className="quantity-controls">
                      <button onClick={() => handleUpdateQty(item.id, item.selectedColor, item.selectedSize, item.quantity, -1)}>
                        <Minus size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => handleUpdateQty(item.id, item.selectedColor, item.selectedSize, item.quantity, 1)}>
                        <Plus size={14} />
                      </button>
                    </div>
                    <p className="cart-item__price">NT$ {(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="cart__summary">
          <div className="summary-card">
            <h2 className="summary-title">訂單摘要</h2>
            
            <div className="summary-row">
              <span>商品小計</span>
              <span>NT$ {cartTotal.toLocaleString()}</span>
            </div>
            
            <div className="summary-row">
              <span>運費</span>
              <span>{shippingFee === 0 ? '免運費' : `NT$ ${shippingFee.toLocaleString()}`}</span>
            </div>

            <div className="summary-coupon" style={{margin: '1.5rem 0', padding: '1rem 0', borderTop: '1px solid #eee', borderBottom: '1px solid #eee'}}>
              <div style={{display: 'flex', gap: '0.5rem'}}>
                <input 
                  type="text" 
                  placeholder="輸入折扣碼" 
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  style={{flex: 1, padding: '0.5rem', border: '1px solid #ddd', fontSize: '0.85rem'}}
                />
                <button 
                  onClick={handleApplyCoupon}
                  style={{padding: '0.5rem 1rem', backgroundColor: '#333', color: 'white', fontSize: '0.8rem'}}
                >
                  套用
                </button>
              </div>
              {appliedCoupon && (
                <div style={{marginTop: '0.5rem', fontSize: '0.8rem', color: '#28a745', display: 'flex', alignItems: 'center', gap: '4px'}}>
                  <Ticket size={14} /> 已套用: {appliedCoupon.code} (-NT$ {discountAmount.toLocaleString()})
                </div>
              )}
            </div>
            
            {appliedCoupon && (
              <div className="summary-row" style={{color: '#28a745', fontWeight: 'bold'}}>
                <span>折扣折抵</span>
                <span>- NT$ {discountAmount.toLocaleString()}</span>
              </div>
            )}
            
            <div className="summary-total">
              <span>總計</span>
              <span>NT$ {(finalTotal + shippingFee).toLocaleString()}</span>
            </div>
            
            <button className="checkout-btn" onClick={handleCheckout}>前往結帳</button>
            <p className="summary-note">訂單滿 NT$ {shippingThreshold.toLocaleString()} 即享免運優惠。</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

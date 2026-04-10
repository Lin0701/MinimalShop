import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, X, Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '../store/useCartStore';
import Modal from './Modal';
import type { Product } from '../types/index';
import '../styles/components/ProductCard.css';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || '');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  
  const addToCart = useCartStore((state) => state.addToCart);

  const imageUrl = product.imageAssetIds?.[0] 
    ? `http://localhost:5016/api/fileassets/${product.imageAssetIds[0]}/preview`
    : 'https://via.placeholder.com/600x800?text=No+Image';

  const currentSku = product.skus?.find(s => s.color === selectedColor && s.size === selectedSize);
  const currentStock = currentSku?.stock || 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // 初始化預設尺寸 (找第一個有庫存的)
    const firstAvailable = product.skus?.find(s => s.color === selectedColor && s.stock > 0);
    setSelectedSize(firstAvailable?.size || product.sizes[0] || '');
    setIsQuickAddOpen(true);
  };

  const onConfirmAdd = () => {
    if (!selectedSize) {
      toast.error('請選擇尺寸');
      return;
    }
    const success = addToCart(product, selectedColor, selectedSize, quantity);
    if (success) {
      toast.success(`已加入購物袋：${product.name}`);
      setIsQuickAddOpen(false);
      setQuantity(1);
    } else {
      toast.error('庫存不足');
    }
  };

  return (
    <div className="product-card fade-in">
      <div className="product-card__image-container">
        <Link to={`/product/${product.id}`}>
          <img src={imageUrl} alt={product.name} className="product-card__image" />
        </Link>
        <div className="product-card__actions-overlay">
          <button className="quick-add-btn" onClick={handleQuickAdd} title="快速加入購物車">
            <ShoppingCart size={18} />
          </button>
        </div>
      </div>
      
      <div className="product-card__info">
        <span className="product-card__category">{product.category}</span>
        <h3 className="product-card__name">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="product-card__price">NT$ {product.price.toLocaleString()}</p>
      </div>

      {/* 快速選購 Modal */}
      <Modal 
        isOpen={isQuickAddOpen} 
        onClose={() => setIsQuickAddOpen(false)} 
        title="快速加入購物袋"
        maxWidth="400px"
      >
        <div className="quick-add-form">
          <div className="quick-add-info">
            <img src={imageUrl} alt={product.name} />
            <div>
              <h4>{product.name}</h4>
              <p className="price">NT$ {product.price.toLocaleString()}</p>
            </div>
          </div>

          <div className="option-group">
            <label>顏色</label>
            <div className="option-chips">
              {product.colors.map(c => (
                <button key={c} className={`chip ${selectedColor === c ? 'active' : ''}`} onClick={() => setSelectedColor(c)}>{c}</button>
              ))}
            </div>
          </div>

          <div className="option-group">
            <label>尺寸 {currentStock > 0 ? <span className="stock-tag">庫存: {currentStock}</span> : <span className="stock-tag out">缺貨</span>}</label>
            <div className="option-chips">
              {product.sizes.map(s => {
                const sku = product.skus?.find(item => item.color === selectedColor && item.size === s);
                const hasStock = (sku?.stock || 0) > 0;
                return (
                  <button 
                    key={s} 
                    disabled={!hasStock}
                    className={`chip ${selectedSize === s ? 'active' : ''} ${!hasStock ? 'disabled' : ''}`} 
                    onClick={() => setSelectedSize(s)}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="option-group">
            <label>數量</label>
            <div className="quantity-controls">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={14} /></button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}><Plus size={14} /></button>
            </div>
          </div>

          <button 
            className="btn-primary" 
            style={{width: '100%', marginTop: '1rem'}} 
            onClick={onConfirmAdd}
            disabled={currentStock <= 0}
          >
            {currentStock > 0 ? '加入購物袋' : '暫無庫存'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default ProductCard;

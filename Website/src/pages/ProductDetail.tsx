import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { useProductStore } from '../store/useProductStore';
import { useCartStore } from '../store/useCartStore';
import '../styles/pages/ProductDetail.css';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const addToCart = useCartStore((state) => state.addToCart);
  const { getProductById, siteConfig } = useProductStore();
  
  const product = getProductById(id || '');
  const isVisible = product && product.status === '上架';
  const shippingThreshold = siteConfig.freeShippingThreshold ?? 1000;

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [activeImage, setActiveImage] = useState('');

  useEffect(() => {
    if (product) {
      const initialColor = product.colors[0] || '';
      setSelectedColor(initialColor);
      
      const availableSku = product.skus?.find(s => s.color === initialColor && s.stock > 0);
      setSelectedSize(availableSku?.size || product.sizes[0] || '');
      
      const firstUrl = product.imageAssetIds?.[0] 
        ? `http://localhost:5016/api/fileassets/${product.imageAssetIds[0]}/preview`
        : '';
      setActiveImage(firstUrl);
    }
  }, [product]);

  if (!product || !isVisible) {
    return (
      <div className="container" style={{padding: '4rem 0', textAlign: 'center'}}>
        <h2>商品不存在或已下架</h2>
        <Link to="/products" style={{textDecoration: 'underline', marginTop: '1rem', display: 'inline-block'}}>回到精選系列</Link>
      </div>
    );
  }

  const currentSku = product.skus?.find(s => s.color === selectedColor && s.size === selectedSize);
  const currentStock = currentSku ? currentSku.stock : 0;

  const handleAddToCart = () => {
    if (!product) return;
    if (currentStock <= 0) {
      toast.error('抱歉，此規格目前庫存不足');
      return;
    }
    const success = addToCart(product, selectedColor, selectedSize);
    if (success) {
      toast.success(`${product.name} (${selectedColor}/${selectedSize}) 已加入購物袋`);
    } else {
      toast.error('購物車內的數量已達庫存上限');
    }
  };

  return (
    <div className="product-detail container fade-in">
      <button onClick={() => navigate(-1)} className="back-btn">
        <ChevronLeft size={20} /> 返回
      </button>
      
      <div className="product-detail__grid">
        <div className="product-detail__gallery">
          <div className="product-detail__main-image">
            <AnimatePresence mode="wait">
              <motion.img 
                key={activeImage}
                src={activeImage || 'https://via.placeholder.com/600x800?text=No+Image'} 
                alt={product.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              />
            </AnimatePresence>
          </div>
          <div className="product-detail__thumbnails">
            {product.imageAssetIds?.map((assetId, idx) => {
              const url = `http://localhost:5016/api/fileassets/${assetId}/preview`;
              return (
                <div 
                  key={assetId} 
                  className={`thumbnail ${activeImage === url ? 'active' : ''}`}
                  onClick={() => setActiveImage(url)}
                >
                  <img src={url} alt={`Thumb ${idx}`} />
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="product-detail__info">
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <span className="product-detail__category">{product.category}</span>
            <span style={{fontSize: '0.75rem', color: currentStock === 0 ? '#d9534f' : '#888', fontWeight: 'bold'}}>
              {currentSku?.skuCode} 剩餘: {currentStock} 件
            </span>
          </div>
          <h1 className="product-detail__name">{product.name}</h1>
          <p className="product-detail__price">NT$ {product.price.toLocaleString()}</p>
          
          <div className="product-detail__description">
            <p>{product.description}</p>
          </div>
          
          <div className="product-detail__options">
            <div className="option-group">
              <span className="option-label">顏色</span>
              <div className="option-chips">
                {product.colors?.map(color => (
                  <button 
                    key={color}
                    className={`chip ${selectedColor === color ? 'active' : ''}`}
                    onClick={() => setSelectedColor(color)}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="option-group">
              <span className="option-label">尺寸</span>
              <div className="option-chips">
                {product.sizes?.map(size => {
                  const skuForSize = product.skus?.find(s => s.color === selectedColor && s.size === size);
                  const hasStock = (skuForSize?.stock || 0) > 0;
                  return (
                    <button 
                      key={size}
                      disabled={!hasStock}
                      className={`chip ${selectedSize === size ? 'active' : ''} ${!hasStock ? 'disabled' : ''}`}
                      onClick={() => setSelectedSize(size)}
                      style={{
                        opacity: hasStock ? 1 : 0.4,
                        textDecoration: hasStock ? 'none' : 'line-through',
                        cursor: hasStock ? 'pointer' : 'not-allowed'
                      }}
                    >
                      {size} {!hasStock && '(缺貨)'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          
          <button 
            className="add-to-cart-btn" 
            onClick={handleAddToCart}
            disabled={currentStock === 0}
            style={{opacity: currentStock === 0 ? 0.5 : 1, cursor: currentStock === 0 ? 'not-allowed' : 'pointer'}}
          >
            {currentStock === 0 ? '目前缺貨' : '加入購物袋'}
          </button>
          
          <div className="product-detail__meta">
            <p>免運費 (訂單滿 NT$ {shippingThreshold.toLocaleString()})</p>
            <p>7 天鑑賞期，退貨無負擔</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProductStore } from '../store/useProductStore';
import ProductCard from '../components/ProductCard';
import Skeleton from '../components/Skeleton';
import '../styles/pages/ProductList.css'; // 複用產品列表樣式

const CollectionProducts: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, collections, fetchProducts, isLoading } = useProductStore();
  const [currentCollection, setCurrentCollection] = useState<any>(null);

  useEffect(() => {
    if (slug) {
      // 1. 取得主題資訊
      const collection = collections.find(c => c.slug === slug);
      setCurrentCollection(collection);

      // 2. 抓取該主題下的產品
      fetchProducts({ collectionSlug: slug, pageSize: 50 });
    }
  }, [slug, collections, fetchProducts]);

  if (isLoading && products.length === 0) {
    return (
      <div className="container" style={{ padding: '4rem 0' }}>
        <div style={{ marginBottom: '2rem' }}>
          <Skeleton width="300px" height="40px" />
        </div>
        <div className="product-grid">
          {[...Array(8)].map((_, i) => <Skeleton key={i} height="400px" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="collection-page">
      {/* 主題看板 */}
      <div className="collection-hero" style={{ 
        backgroundColor: '#f9f9f9', 
        height: '400px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '3rem',
        textAlign: 'center',
        borderBottom: '1px solid var(--color-border)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {currentCollection?.bannerImageAssetId && (
          <img 
            src={`http://localhost:5016/api/fileassets/${currentCollection.bannerImageAssetId}/preview`}
            alt=""
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              zIndex: 0,
              opacity: 0.9
            }}
          />
        )}
        
        <div className="container" style={{ position: 'relative', zIndex: 1, backgroundColor: currentCollection?.bannerImageAssetId ? 'rgba(255,255,255,0.8)' : 'transparent', padding: '2rem', borderRadius: '4px' }}>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: 300, 
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            marginBottom: '1rem',
            color: '#1a1a1a'
          }}>
            {currentCollection?.name || '專屬系列'}
          </h1>
          {currentCollection?.description && (
            <p style={{ 
              color: '#666', 
              fontSize: '0.9rem',
              letterSpacing: '0.1em',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              {currentCollection.description}
            </p>
          )}
        </div>
      </div>

      <div className="container">
        <div className="product-list__header" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--color-text-light)', letterSpacing: '0.1em' }}>
            共計 {products.length} 件商品
          </span>
        </div>

        {products.length > 0 ? (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '10rem 0', color: 'var(--color-text-light)' }}>
            <p>此專區目前尚無商品，敬請期待。</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CollectionProducts;

import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useProductStore } from '../store/useProductStore';
import ProductCard from '../components/ProductCard';
import AnimatedPage from '../components/AnimatedPage';
import Skeleton from '../components/Skeleton';
import { ChevronLeft, ChevronRight, Tag } from 'lucide-react';
import '../styles/pages/Home.css';

const Home: React.FC = () => {
  const { products, siteConfig, collections, isLoading } = useProductStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const { scrollLeft, clientWidth } = scrollContainerRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollContainerRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  // 手機版主題專區快速導覽
  const MobileThemeNav = () => {
    const navCollections = collections.filter(c => c.showInNav);
    if (navCollections.length === 0) return null;

    return (
      <div className="mobile-theme-nav">
        <div className="mobile-theme-nav__container">
          {navCollections.map(c => (
            <Link key={c.id} to={`/collection/${c.slug}`} className="mobile-theme-nav__item">
              <span className="dot"></span>
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    );
  };

  const renderSection = (section: any) => {
    if (!section.isVisible) return null;

    const getUrl = (assetId: string) => assetId ? `http://localhost:5016/api/fileassets/${assetId}/preview` : '';

    switch (section.type) {
      case 'hero':
        return (
          <section key={section.id} className="hero">
            <div className="hero__content">
              <span className="hero__subtitle">{section.subtitle}</span>
              <h1 className="hero__title">{section.title}</h1>
              <p className="hero__description">
                追求極致的純粹，在日常的穿搭中尋找寧靜的美學。
              </p>
              <Link to="/products" className="hero__btn">{section.btnText}</Link>
            </div>
            <div className="hero__image-container">
              <img src={getUrl(section.imageAssetId)} alt={section.title} className="hero__image" />
            </div>
          </section>
        );

      case 'featured':
        let productIds: string[] = [];
        try {
          const config = JSON.parse(section.configurationJson || '{}');
          productIds = config.productIds || [];
        } catch (e) {}
        const featuredProducts = products.filter(p => productIds.includes(p.id));
        return (
          <section key={section.id} className="featured container">
            <div className="section-header">
              <h2 className="section-title">{section.title}</h2>
              <Link to="/products" className="section-link">查看全部</Link>
            </div>
            <div className="product-grid">
              {featuredProducts.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        );

      case 'categories':
        let categoryItems: any[] = [];
        try {
          categoryItems = JSON.parse(section.configurationJson || '[]');
        } catch (e) {}
        const showSlider = categoryItems.length > 3;
        return (
          <section key={section.id} className={`categories container ${showSlider ? 'has-slider' : ''}`}>
            <div className="section-header">
              <h2 className="section-title">{section.title}</h2>
              {showSlider && (
                <div className="slider-controls">
                  <button onClick={() => scroll('left')} className="slider-btn"><ChevronLeft size={20} /></button>
                  <button onClick={() => scroll('right')} className="slider-btn"><ChevronRight size={20} /></button>
                </div>
              )}
            </div>
            <div className={`category-grid ${showSlider ? 'category-slider' : ''}`} ref={showSlider ? scrollContainerRef : null}>
              {categoryItems.map((item: any, idx: number) => {
                const itemImageUrl = item.imageAssetId 
                  ? `http://localhost:5016/api/fileassets/${item.imageAssetId}/preview`
                  : `https://via.placeholder.com/600x400?text=${encodeURIComponent(item.label)}`;
                return (
                  <Link key={idx} to={`/products?category=${encodeURIComponent(item.categoryValue)}`} className="category-card">
                    <img src={itemImageUrl} alt={item.label} />
                    <div className="category-card__overlay"><h3>{item.label}</h3></div>
                  </Link>
                );
              })}
            </div>
          </section>
        );

      case 'about':
        return (
          <section key={section.id} className="about container">
            <div className="about__image"><img src={getUrl(section.imageAssetId)} alt={section.title} /></div>
            <div className="about__content"><h2>{section.title}</h2><p>{section.content}</p></div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <AnimatedPage>
      <div className="home">
        {/* 手機版專屬主題導覽：移到最上方 */}
        <MobileThemeNav />

        {isLoading ? (
          <div className="container" style={{padding: '2rem 0'}}>
            <Skeleton height="500px" borderRadius="0" />
            <div style={{marginTop: '4rem'}}>
              <Skeleton width="200px" height="2rem" className="mb-4" />
              <div className="product-grid">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                    <Skeleton height="300px" />
                    <Skeleton width="70%" height="1.2rem" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          siteConfig.homeSections
            .sort((a, b) => a.order - b.order)
            .map(section => renderSection(section))
        )}
      </div>
    </AnimatedPage>
  );
};

export default Home;

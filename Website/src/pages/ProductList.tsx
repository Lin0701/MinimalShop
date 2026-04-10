import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useProductStore } from '../store/useProductStore';
import ProductCard from '../components/ProductCard';
import Skeleton from '../components/Skeleton';
import AnimatedPage from '../components/AnimatedPage';
import Pagination from '../components/Pagination';
import '../styles/pages/ProductList.css';

const ProductList: React.FC = () => {
  const { search } = useLocation();
  const query = new URLSearchParams(search);
  const categoryFilter = query.get('category');
  const genderFilter = query.get('gender');
  const searchFilter = query.get('search');
  
  const { categories, fetchProducts, products, pagination, isLoading } = useProductStore();
  const [activeCategory, setActiveCategory] = useState(categoryFilter || '全部');
  const [activeGender, setActiveGender] = useState(genderFilter || '全部');
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 12;

  useEffect(() => {
    const params: any = {
      pageNumber: currentPage,
      pageSize: pageSize,
      status: '上架'
    };

    if (activeCategory !== '全部') params.category = activeCategory;
    if (activeGender !== '全部') params.gender = activeGender;
    if (searchFilter) params.searchTerm = searchFilter;

    fetchProducts(params);
  }, [activeCategory, activeGender, searchFilter, currentPage, fetchProducts]);

  useEffect(() => {
    if (categoryFilter) setActiveCategory(categoryFilter);
    else setActiveCategory('全部');
    
    if (genderFilter) setActiveGender(genderFilter);
    else setActiveGender('全部');

    setCurrentPage(1);
  }, [categoryFilter, genderFilter, searchFilter]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 修正：處理物件類型的 categories
  const categoryNames = categories.map(c => c.name);
  const displayCategories = ['全部', ...categoryNames];
  const genders = ['全部', '男裝', '女裝'];

  return (
    <AnimatedPage>
      <div className="product-list container">
        <header className="product-list__header">
          <h1 className="product-list__title">
            {searchFilter ? `搜尋結果: "${searchFilter}"` : (
              <>
                {activeGender !== '全部' ? `${activeGender} ` : ''}
                {activeCategory === '全部' ? '精選全系列' : activeCategory.toUpperCase()}
              </>
            )}
          </h1>
          
          <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center'}}>
            <div className="product-list__filters">
              <span style={{fontSize: '0.7rem', color: '#999', marginRight: '1rem'}}>性別：</span>
              {genders.map(g => (
                <button 
                  key={g}
                  className={`filter-btn ${activeGender === g ? 'active' : ''}`}
                  onClick={() => {
                    setActiveGender(g);
                    setCurrentPage(1);
                    if (searchFilter) window.history.pushState({}, '', window.location.pathname);
                  }}
                >
                  {g}
                </button>
              ))}
            </div>

            <div className="product-list__filters">
              <span style={{fontSize: '0.7rem', color: '#999', marginRight: '1rem'}}>分類：</span>
              {displayCategories.map(cat => (
                <button 
                  key={cat}
                  className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => {
                    setActiveCategory(cat);
                    setCurrentPage(1);
                    if (searchFilter) window.history.pushState({}, '', window.location.pathname);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </header>

        {isLoading ? (
          <div className="product-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                <Skeleton height="350px" />
                <div style={{padding: '0.5rem 0'}}>
                  <Skeleton width="60%" height="1rem" className="mb-2" />
                  <Skeleton width="40%" height="0.8rem" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="product-grid">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            
            {products.length === 0 && (
              <div className="product-list__empty">
                <p>找不到符合條件的商品。</p>
              </div>
            )}

            <Pagination 
              currentPage={pagination.products.currentPage}
              totalPages={pagination.products.totalPages}
              totalCount={pagination.products.totalCount}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </AnimatedPage>
  );
};

export default ProductList;

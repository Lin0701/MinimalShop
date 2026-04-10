import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalCount?: number;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, onPageChange, totalCount }) => {
  if (totalPages <= 1) return null;

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => onPageChange(i)}
          className={`pagination-btn ${currentPage === i ? 'active' : ''}`}
          style={{
            padding: '8px 14px',
            margin: '0 4px',
            border: '1px solid #eee',
            borderRadius: '4px',
            backgroundColor: currentPage === i ? 'var(--color-accent)' : 'white',
            color: currentPage === i ? 'white' : 'var(--color-text)',
            cursor: 'pointer',
            fontSize: '0.85rem',
            transition: 'all 0.2s'
          }}
        >
          {i}
        </button>
      );
    }
    return pages;
  };

  return (
    <div className="pagination-container" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: '2rem',
      padding: '1rem 0',
      borderTop: '1px solid #eee'
    }}>
      <div style={{ fontSize: '0.85rem', color: '#888' }}>
        {totalCount !== undefined && `總計 ${totalCount} 筆資料 · `}
        第 {currentPage} 頁 / 共 {totalPages} 頁
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '8px',
            border: '1px solid #eee',
            borderRadius: '4px',
            backgroundColor: 'white',
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            opacity: currentPage === 1 ? 0.5 : 1,
            marginRight: '8px'
          }}
        >
          <ChevronLeft size={16} />
        </button>
        
        {renderPageNumbers()}
        
        <button
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '8px',
            border: '1px solid #eee',
            borderRadius: '4px',
            backgroundColor: 'white',
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            opacity: currentPage === totalPages ? 0.5 : 1,
            marginLeft: '8px'
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;

import React, { useState, useEffect } from 'react';
import { useProductStore } from '../../store/useProductStore';
import { Search, ArrowUpRight, ArrowDownLeft, RotateCcw, Settings2 } from 'lucide-react';
import Pagination from '../../components/Pagination';

const InventoryLogs: React.FC = () => {
  const { inventoryLogs, pagination, fetchInventoryLogs } = useProductStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeType, setActiveType] = useState('全部');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const params: any = {
      pageNumber: currentPage,
      pageSize: 15
    };
    if (searchTerm) params.searchTerm = searchTerm;
    if (activeType !== '全部') params.type = activeType;

    fetchInventoryLogs(params);
  }, [currentPage, searchTerm, activeType, fetchInventoryLogs]);

  const logTypes = ['全部', '進貨', '銷售', '退貨', '調整'];

  const getLogIcon = (type: string) => {
    switch (type) {
      case '進貨': return <ArrowUpRight size={16} color="#28a745" />;
      case '銷售': return <ArrowDownLeft size={16} color="#d9534f" />;
      case '退貨': return <RotateCcw size={16} color="#0056b3" />;
      case '調整': return <Settings2 size={16} color="#B8860B" />;
      default: return null;
    }
  };

  return (
    <div className="admin-logs fade-in">
      <div className="admin-filter-card" style={{
        backgroundColor: 'white', 
        padding: '1.5rem', 
        border: '1px solid #eee', 
        borderRadius: '4px',
        marginBottom: '2rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
      }}>
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          <div style={{position: 'relative', maxWidth: '500px'}}>
            <Search size={18} style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa'}} />
            <input 
              placeholder="搜尋商品名稱或 SKU 編號..." 
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              style={{
                paddingLeft: '40px', 
                width: '100%', 
                fontSize: '0.9rem',
                border: '1px solid #eee',
                backgroundColor: '#fcfcfc',
                height: '42px'
              }}
            />
          </div>

          <div style={{display: 'flex', alignItems: 'center', gap: '1.5rem'}}>
            <span style={{fontSize: '0.75rem', fontWeight: 'bold', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em'}}>異動類型</span>
            <div style={{display: 'flex', gap: '0.5rem', flexWrap: 'wrap'}}>
              {logTypes.map(type => (
                <button
                  key={type}
                  onClick={() => { setActiveType(type); setCurrentPage(1); }}
                  style={{
                    padding: '6px 18px',
                    fontSize: '0.8rem',
                    borderRadius: '20px',
                    border: '1px solid',
                    borderColor: activeType === type ? 'var(--color-accent)' : '#eee',
                    backgroundColor: activeType === type ? 'var(--color-accent)' : 'white',
                    color: activeType === type ? 'white' : '#666',
                    transition: 'all 0.2s',
                    cursor: 'pointer'
                  }}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>時間</th>
              <th>類型</th>
              <th>商品 / SKU</th>
              <th>變動量</th>
              <th>異動後庫存</th>
              <th>操作人</th>
              <th>備註</th>
            </tr>
          </thead>
          <tbody>
            {inventoryLogs.length > 0 ? (
              inventoryLogs.map(log => (
                <tr key={log.id}>
                  <td style={{fontSize: '0.8rem', whiteSpace: 'nowrap'}}>
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <div style={{display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem'}}>
                      {getLogIcon(log.type)}
                      {log.type}
                    </div>
                  </td>
                  <td>
                    <div style={{fontWeight: '500'}}>{log.productName}</div>
                    <code style={{fontSize: '0.7rem', color: '#999'}}>{log.skuCode}</code>
                  </td>
                  <td style={{
                    fontWeight: 'bold',
                    color: log.changeAmount > 0 ? '#28a745' : '#d9534f'
                  }}>
                    {log.changeAmount > 0 ? `+${log.changeAmount}` : log.changeAmount}
                  </td>
                  <td style={{fontWeight: 'bold'}}>{log.resultStock}</td>
                  <td>{log.operator}</td>
                  <td style={{fontSize: '0.8rem', color: '#888'}}>{log.reason || '-'}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} style={{textAlign: 'center', padding: '4rem', color: '#aaa'}}>尚無異動紀錄</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination 
        currentPage={pagination.inventoryLogs.currentPage}
        totalPages={pagination.inventoryLogs.totalPages}
        totalCount={pagination.inventoryLogs.totalCount}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default InventoryLogs;

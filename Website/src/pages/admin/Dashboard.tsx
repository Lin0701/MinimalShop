import React, { useEffect } from 'react';
import { useProductStore } from '../../store/useProductStore';

const Dashboard: React.FC = () => {
  const { products, orders, fetchOrders, fetchProducts } = useProductStore();
  
  useEffect(() => {
    // 進入儀表板時確保數據是最新的
    fetchOrders();
    fetchProducts();
  }, []);

  // 1. 計算低庫存商品
  const lowStockProducts = products.filter(p => 
    p.skus?.some(sku => sku.stock <= sku.lowStockThreshold)
  );

  // 2. 計算今日營收與待處理訂單
  const now = new Date();
  const todayStr = now.toLocaleDateString();
  
  const todayOrders = orders.filter(o => new Date(o.createdAt).toLocaleDateString() === todayStr);
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingOrdersCount = orders.filter(o => o.status === '待處理').length;

  // 3. 最近動態 (取最新 5 筆訂單)
  const recentActivities = orders.slice(0, 5);

  const stats = [
    { label: '今日營收', value: `NT$ ${todayRevenue.toLocaleString()}` },
    { label: '待處理訂單', value: pendingOrdersCount.toString() },
    { label: '架上商品數', value: products.length.toString() },
    { label: '庫存警示', value: lowStockProducts.length.toString() },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case '待處理': return '#B8860B';
      case '已出貨': return '#0056b3';
      case '已完成': return '#28a745';
      case '已取消': return '#d9534f';
      default: return '#777';
    }
  };

  return (
    <div className="admin-dashboard fade-in">
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card" style={{
            borderColor: stat.label === '庫存警示' && lowStockProducts.length > 0 ? '#d9534f' : 'var(--color-border)'
          }}>
            <span className="stat-label">{stat.label}</span>
            <div className="stat-value" style={{
              color: stat.label === '庫存警示' && lowStockProducts.length > 0 ? '#d9534f' : 'inherit'
            }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem'}}>
        <div className="admin-section">
          <h2 className="section-title" style={{marginBottom: '1rem', fontSize: '1rem'}}>最近訂單</h2>
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>時間</th>
                  <th>客戶 / 金額</th>
                  <th>狀態</th>
                </tr>
              </thead>
              <tbody>
                {recentActivities.length > 0 ? recentActivities.map(order => (
                  <tr key={order.id}>
                    <td style={{fontSize: '0.8rem'}}>{new Date(order.createdAt).toLocaleString()}</td>
                    <td>
                      <div style={{fontWeight: '500'}}>{order.customerName}</div>
                      <div style={{fontSize: '0.75rem', color: '#888'}}>NT$ {order.totalAmount.toLocaleString()}</div>
                    </td>
                    <td style={{color: getStatusColor(order.status), fontWeight: '500'}}>{order.status}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={3} style={{textAlign: 'center', padding: '2rem', color: '#aaa'}}>尚無訂單紀錄</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="admin-section">
          <h2 className="section-title" style={{marginBottom: '1rem', fontSize: '1rem', color: lowStockProducts.length > 0 ? '#d9534f' : 'inherit'}}>
            庫存警示 ({lowStockProducts.length})
          </h2>
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>商品</th>
                  <th>低庫存規格</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.length > 0 ? (
                  lowStockProducts.map(p => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>
                        <div style={{display: 'flex', flexWrap: 'wrap', gap: '4px'}}>
                          {p.skus
                            ?.filter(sku => sku.stock <= sku.lowStockThreshold)
                            .map(sku => (
                              <span key={sku.id} style={{fontSize: '0.7rem', padding: '2px 6px', backgroundColor: '#fff1f0', color: '#d9534f', borderRadius: '2px'}}>
                                {sku.color}/{sku.size} ({sku.stock})
                              </span>
                            ))}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} style={{textAlign: 'center', padding: '2rem', color: 'var(--color-text-light)'}}>庫存充足</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

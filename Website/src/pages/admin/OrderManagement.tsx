import React, { useState, useEffect } from 'react';
import { useProductStore } from '../../store/useProductStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Eye, Search } from 'lucide-react';
import { toast } from 'sonner';
import { showConfirm } from '../../utils/confirm';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import type { Order, OrderStatus } from '../../types/index';

const OrderManagement: React.FC = () => {
  const { orders, pagination, updateOrderStatus, processReturn, fetchOrders } = useProductStore();
  const { currentUser } = useAuthStore();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  
  // Search/Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [activeStatus, setActiveStatus] = useState('全部');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const params: any = {
      pageNumber: currentPage,
      pageSize: 10
    };
    if (searchTerm) params.searchTerm = searchTerm;
    if (activeStatus !== '全部') params.status = activeStatus;

    fetchOrders(params);
  }, [currentPage, searchTerm, activeStatus, fetchOrders]);

  const orderStatuses = ['全部', '待處理', '已出貨', '已完成', '已取消', '退貨申請中', '已退貨'];

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(id, status);
      toast.success(`訂單狀態已更新為 ${status}`);
      // 重新整理當前頁面
      fetchOrders({ pageNumber: currentPage, pageSize: 10, searchTerm, status: activeStatus !== '全部' ? activeStatus : undefined });
    } catch (e) {
      toast.error('更新狀態失敗');
    }
  };

  const handleProcessReturn = async (orderId: string) => {
    const result = await showConfirm('確定要處理退貨嗎？', '系統將會自動將此訂單的所有商品庫存回充，並將狀態改為「已退貨」。');
    if (result.isConfirmed) {
      await processReturn(orderId, currentUser?.name || '管理員');
      toast.success(`訂單已完成退貨回充`);
      setSelectedOrder(null);
      fetchOrders({ pageNumber: currentPage, pageSize: 10, searchTerm, status: activeStatus !== '全部' ? activeStatus : undefined });
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case '待處理': return '#B8860B';
      case '已出貨': return '#0056b3';
      case '已完成': return '#28a745';
      case '已取消': return '#d9534f';
      case '退貨申請中': return '#f0ad4e';
      case '已退貨': return '#777';
      default: return 'inherit';
    }
  };

  return (
    <div className="admin-orders fade-in">
      <div className="admin-filter-card" style={{
        backgroundColor: 'white', padding: '1.5rem', border: '1px solid #eee', borderRadius: '4px', marginBottom: '2rem'
      }}>
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          <div style={{position: 'relative', maxWidth: '500px'}}>
            <Search size={18} style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa'}} />
            <input 
              placeholder="搜尋訂單編號或客戶姓名..." 
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              style={{paddingLeft: '40px', width: '100%', fontSize: '0.9rem', border: '1px solid #eee', backgroundColor: '#fcfcfc', height: '42px'}}
            />
          </div>

          <div style={{display: 'flex', alignItems: 'center', gap: '1.5rem'}}>
            <span style={{fontSize: '0.75rem', fontWeight: 'bold', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em'}}>訂單狀態</span>
            <div style={{display: 'flex', gap: '0.4rem', flexWrap: 'wrap'}}>
              {orderStatuses.map(status => (
                <button key={status} onClick={() => { setActiveStatus(status); setCurrentPage(1); }} style={{
                  padding: '6px 16px', fontSize: '0.75rem', borderRadius: '20px', border: '1px solid',
                  borderColor: activeStatus === status ? 'var(--color-accent)' : '#eee',
                  backgroundColor: activeStatus === status ? 'var(--color-accent)' : 'white',
                  color: activeStatus === status ? 'white' : '#666', cursor: 'pointer', transition: 'all 0.2s'
                }}>{status}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>訂單編號</th>
              <th>客戶姓名</th>
              <th>日期</th>
              <th>總金額</th>
              <th>狀態</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {orders.length > 0 ? orders.map((order) => (
              <tr key={order.id}>
                <td style={{fontWeight: 'bold', letterSpacing: '0.05em'}}>{order.orderNumber}</td>
                <td>{order.customerName}</td>
                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                <td>NT$ {order.totalAmount.toLocaleString()}</td>
                <td>
                  <select 
                    value={order.status} 
                    onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                    disabled={order.status === '已退貨'}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      border: '1px solid #ddd',
                      backgroundColor: 'white',
                      color: getStatusColor(order.status),
                      fontWeight: '500',
                      opacity: order.status === '已退貨' ? 0.6 : 1
                    }}
                  >
                    <option value="待處理">待處理</option>
                    <option value="已出貨">已出貨</option>
                    <option value="已完成">已完成</option>
                    <option value="已取消">已取消</option>
                    <option value="退貨申請中">退貨申請中</option>
                    <option value="已退貨">已退貨</option>
                  </select>
                </td>
                <td className="actions-cell">
                  <div className="actions-container">
                    <button 
                      type="button"
                      className="btn-icon" 
                      onClick={() => setSelectedOrder(order)}
                      title="查看詳情"
                    >
                      <Eye size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={6} style={{textAlign: 'center', padding: '4rem', color: '#aaa'}}>找不到訂單</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination 
        currentPage={pagination.orders.currentPage}
        totalPages={pagination.orders.totalPages}
        totalCount={pagination.orders.totalCount}
        onPageChange={setCurrentPage}
      />

      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title={`訂單詳情 ${selectedOrder?.orderNumber || ''}`}
        maxWidth="70%"
      >
        {selectedOrder && (
          <div className="order-details">
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem', borderBottom: '1px solid #f0f0f0', paddingBottom: '1.5rem'}}>
              <div>
                <h3 style={{fontSize: '0.85rem', marginBottom: '0.75rem', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em'}}>客戶資訊</h3>
                <p style={{marginBottom: '0.4rem'}}><strong>姓名:</strong> {selectedOrder.customerName}</p>
                <p style={{marginBottom: '0.4rem'}}><strong>Email:</strong> {selectedOrder.email}</p>
                <p style={{marginBottom: '0.4rem'}}><strong>地址:</strong> {selectedOrder.address}</p>
              </div>
              <div>
                <h3 style={{fontSize: '0.85rem', marginBottom: '0.75rem', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em'}}>訂單狀態</h3>
                <p style={{marginBottom: '0.4rem'}}>目前狀態: <span style={{color: getStatusColor(selectedOrder.status), fontWeight: 'bold'}}>{selectedOrder.status}</span></p>
                <p style={{fontSize: '0.85rem', color: '#888'}}>成立時間: {new Date(selectedOrder.createdAt).toLocaleString()}</p>
              </div>
            </div>

            <div>
              <h3 style={{fontSize: '0.85rem', marginBottom: '1rem', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em'}}>商品清單</h3>
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>品名</th>
                      <th>規格</th>
                      <th>單價</th>
                      <th>數量</th>
                      <th>小計</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.orderItems?.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.productName}</td>
                        <td style={{fontSize: '0.8rem'}}>{item.color} / {item.size}</td>
                        <td>NT$ {item.price.toLocaleString()}</td>
                        <td>{item.quantity}</td>
                        <td>NT$ {(item.price * item.quantity).toLocaleString()}</td>
                      </tr>
                    ))}
                    <tr style={{backgroundColor: '#fafafa', fontWeight: 'bold'}}>
                      <td colSpan={4} style={{textAlign: 'right'}}>總計金額</td>
                      <td>NT$ {selectedOrder.totalAmount.toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="form-actions" style={{marginTop: '2rem', justifyContent: 'space-between'}}>
              <div>
                {(selectedOrder.status === '已完成' || selectedOrder.status === '退貨申請中') && (
                  <button 
                    type="button" 
                    className="btn-outline" 
                    style={{color: '#d9534f', borderColor: '#d9534f'}}
                    onClick={() => handleProcessReturn(selectedOrder.id)}
                  >
                    確認退貨並回充庫存
                  </button>
                )}
              </div>
              <button type="button" className="btn-primary" onClick={() => setSelectedOrder(null)}>關閉視窗</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OrderManagement;

import React, { useState, useEffect } from 'react';
import { useProductStore } from '../../store/useProductStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Plus, Edit2, Trash2, Search, Bell, Megaphone, AlertCircle, Globe, User } from 'lucide-react';
import { toast } from 'sonner';
import { showConfirm } from '../../utils/confirm';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import ImageUpload from '../../components/ImageUpload';
import type { Announcement } from '../../types/index';

const AnnouncementManagement: React.FC = () => {
  const { announcements, pagination, addAnnouncement, updateAnnouncement, fetchAnnouncements, deleteAnnouncement } = useProductStore();
  const { users, fetchUsers } = useAuthStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnn, setEditingAnn] = useState<Announcement | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchAnnouncements({ pageNumber: currentPage, pageSize: 10 });
    fetchUsers({ pageSize: 1000 }); // 獲取所有用戶供選擇，不分頁
  }, [currentPage, fetchAnnouncements, fetchUsers]);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    imageAssetId: '',
    type: 'news' as 'news' | 'promo' | 'alert',
    scope: 'global' as 'global' | 'private',
    targetUserId: 'all',
    link: '',
    startDate: '',
    endDate: '',
    isActive: true,
    priority: 0
  });

  const openAddModal = () => {
    setEditingAnn(null);
    setFormData({
      title: '',
      content: '',
      imageAssetId: '',
      type: 'news',
      scope: 'global',
      targetUserId: 'all',
      link: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      isActive: true,
      priority: 0
    });
    setIsModalOpen(true);
  };

  const openEditModal = (ann: Announcement) => {
    setEditingAnn(ann);
    setFormData({ 
      title: ann.title,
      content: ann.content,
      imageAssetId: ann.imageAssetId || '',
      type: ann.type,
      scope: ann.scope,
      targetUserId: ann.targetUserId,
      link: ann.link || '',
      startDate: ann.startDate.split('T')[0],
      endDate: ann.endDate ? ann.endDate.split('T')[0] : '',
      isActive: ann.isActive,
      priority: ann.priority
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        endDate: formData.endDate === '' ? null : formData.endDate,
        priority: Number(formData.priority)
      };

      if (editingAnn) {
        await updateAnnouncement(editingAnn.id, { ...submitData, id: editingAnn.id });
        toast.success('消息內容已更新');
      } else {
        await addAnnouncement(submitData);
        toast.success('消息已發布');
      }
      setIsModalOpen(false);
      fetchAnnouncements({ pageNumber: currentPage, pageSize: 10 });
    } catch (e) {
      toast.error('操作失敗');
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const result = await showConfirm('確定要刪除消息嗎？', `確定要刪除「${title}」嗎？此動作無法復原。`);
    if (result.isConfirmed) {
      await deleteAnnouncement(id);
      toast.error('消息已刪除');
      fetchAnnouncements({ pageNumber: currentPage, pageSize: 10 });
    }
  };

  const getTargetName = (id: string) => {
    if (id === 'all') return '全員';
    const u = users.find(user => user.id === id);
    return u ? u.name : '未知用戶';
  };

  return (
    <div className="admin-anns fade-in">
      <div className="admin-actions-bar" style={{justifyContent: 'flex-end', marginBottom: '1.5rem'}}>
        <button className="btn-primary" onClick={openAddModal}>
          <Plus size={18} style={{marginRight: '8px'}} /> 發布新消息
        </button>
      </div>

      <div className="admin-filter-card" style={{
        backgroundColor: 'white', padding: '1.5rem', border: '1px solid #eee', borderRadius: '4px', marginBottom: '2rem'
      }}>
        <div style={{position: 'relative', maxWidth: '500px'}}>
          <Search size={18} style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa'}} />
          <input 
            placeholder="搜尋公告標題或內容..." 
            value={searchTerm}
            onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            style={{paddingLeft: '40px', width: '100%', fontSize: '0.9rem', border: '1px solid #eee', backgroundColor: '#fcfcfc', height: '42px'}}
          />
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>投放範圍 / 目標</th>
              <th>標題與內容摘要</th>
              <th>類型</th>
              <th>優先級</th>
              <th>狀態</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {announcements.length > 0 ? announcements.map((ann) => (
              <tr key={ann.id}>
                <td>
                  <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 'bold'}}>
                      {ann.scope === 'global' ? <Globe size={14} color="#0056b3" /> : <User size={14} color="#B8860B" />}
                      {ann.scope === 'global' ? '全域看板' : '個人通知匣'}
                    </div>
                    <div style={{fontSize: '0.7rem', color: '#888'}}>
                      對象: {getTargetName(ann.targetUserId)}
                    </div>
                  </div>
                </td>
                <td style={{maxWidth: '300px'}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                    {ann.imageAssetId && (
                      <img src={`http://localhost:5016/api/fileassets/${ann.imageAssetId}/preview`} alt="Thumbnail" style={{width: '40px', height: '40px', objectFit: 'cover', borderRadius: '2px', flexShrink: 0}} />
                    )}
                    <div style={{minWidth: 0}}>
                      <div style={{fontWeight: 'bold', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{ann.title}</div>
                      <div style={{fontSize: '0.75rem', color: '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>
                        {ann.content}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <span style={{fontSize: '0.8rem'}}>{ann.type === 'promo' ? '促銷' : (ann.type === 'alert' ? '警告' : '消息')}</span>
                </td>
                <td>{ann.priority}</td>
                <td>
                  <span style={{ 
                    padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', 
                    backgroundColor: ann.isActive ? '#e6f4ea' : '#f5f5f5',
                    color: ann.isActive ? '#1e7e34' : '#666'
                  }}>
                    {ann.isActive ? '發布中' : '已停用'}
                  </span>
                </td>
                <td className="actions-cell">
                  <div className="actions-container">
                    <button className="btn-icon" onClick={() => openEditModal(ann)}><Edit2 size={16} /></button>
                    <button className="btn-icon delete" onClick={() => handleDelete(ann.id, ann.title)}><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={6} style={{textAlign: 'center', padding: '4rem', color: '#aaa'}}>尚無消息紀錄</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination 
        currentPage={pagination.announcements.currentPage}
        totalPages={pagination.announcements.totalPages}
        totalCount={pagination.announcements.totalCount}
        onPageChange={setCurrentPage}
      />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingAnn ? '編輯消息' : '發布新消息'}>
        <form className="admin-form" onSubmit={handleSubmit}>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
            <div className="form-group">
              <label>投放範圍</label>
              <select value={formData.scope} onChange={e => setFormData({ ...formData, scope: e.target.value as any })}>
                <option value="global">全域看板 (頂部公告列)</option>
                <option value="private">個人通知匣 (會員收件匣)</option>
              </select>
            </div>
            <div className="form-group">
              <label>目標對象</label>
              <select 
                value={formData.targetUserId} 
                onChange={e => setFormData({ ...formData, targetUserId: e.target.value })}
                disabled={formData.scope === 'global'}
              >
                <option value="all">所有會員</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <ImageUpload label="公告配圖" assetId={formData.imageAssetId} onChange={id => setFormData({ ...formData, imageAssetId: id })} />
          </div>

          <div className="form-group">
            <label>消息標題</label>
            <input required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="例如：您的專屬 8 折優惠券" />
          </div>
          <div className="form-group">
            <label>消息內容 (支援 HTML 或長文字)</label>
            <textarea required rows={5} value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} placeholder="輸入消息完整內容..." />
          </div>
          
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
            <div className="form-group">
              <label>類型</label>
              <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value as any })}>
                <option value="news">一般消息</option>
                <option value="promo">促銷廣告</option>
                <option value="alert">重要警告</option>
              </select>
            </div>
            <div className="form-group">
              <label>優先權 (權重)</label>
              <input type="number" value={formData.priority} onChange={e => setFormData({ ...formData, priority: parseInt(e.target.value) })} />
            </div>
          </div>

          <div className="form-group">
            <label>跳轉連結 (選填)</label>
            <input value={formData.link} onChange={e => setFormData({ ...formData, link: e.target.value })} placeholder="導向特定商品 ID 或 URL" />
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
            <div className="form-group">
              <label>開始日期</label>
              <input type="date" required value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label>結束日期</label>
              <input type="date" value={formData.endDate} onChange={e => setFormData({ ...formData, endDate: e.target.value })} />
            </div>
          </div>

          <div className="form-group">
            <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'}}>
              <input type="checkbox" checked={formData.isActive} onChange={e => setFormData({ ...formData, isActive: e.target.checked })} />
              立即啟用發布
            </label>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)}>取消</button>
            <button type="submit" className="btn-primary">確定投放</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AnnouncementManagement;

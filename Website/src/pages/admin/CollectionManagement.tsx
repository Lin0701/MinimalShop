import React, { useState, useEffect } from 'react';
import { useProductStore } from '../../store/useProductStore';
import { Plus, Edit2, Trash2, Search, Check, X, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { showConfirm } from '../../utils/confirm';
import Modal from '../../components/Modal';
import ImageUpload from '../../components/ImageUpload';

const CollectionManagement: React.FC = () => {
  const { collections, fetchCollections, addCollection, updateCollection, deleteCollection } = useProductStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    slug: '',
    description: '',
    sortOrder: 0,
    showInNav: false,
    bannerImageAssetId: null as string | null
  });

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  const filteredCollections = collections.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleNameChange = (name: string) => {
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setFormData({ ...formData, name, slug: editingCollection ? formData.slug : slug });
  };

  const openAddModal = () => {
    setEditingCollection(null);
    setFormData({ id: '', name: '', slug: '', description: '', sortOrder: 0, showInNav: false, bannerImageAssetId: null });
    setIsModalOpen(true);
  };

  const openEditModal = (collection: any) => {
    setEditingCollection(collection);
    setFormData({
      id: collection.id,
      name: collection.name,
      slug: collection.slug,
      description: collection.description || '',
      sortOrder: collection.sortOrder,
      showInNav: collection.showInNav,
      bannerImageAssetId: collection.bannerImageAssetId || null
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCollection) {
        await updateCollection(editingCollection.id, formData);
        toast.success('主題專區已更新');
      } else {
        await addCollection(formData);
        toast.success('主題專區已建立');
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error('操作失敗');
    }
  };

  const handleDelete = async (collection: any) => {
    const result = await showConfirm(
      '確定要刪除嗎？', 
      `確定要刪除「${collection.name}」主題嗎？這不會刪除商品，但相關商品將不再屬於此主題。`
    );
    if (result.isConfirmed) {
      try {
        await deleteCollection(collection.id);
        toast.error('主題專區已刪除');
      } catch (err) {
        toast.error('刪除失敗');
      }
    }
  };

  return (
    <div className="admin-collections fade-in">
      <div className="admin-actions-bar" style={{justifyContent: 'flex-end', marginBottom: '1.5rem'}}>
        <button className="btn-primary" onClick={openAddModal}>
          <Plus size={18} style={{marginRight: '8px'}} /> 新增主題
        </button>
      </div>

      <div className="admin-filter-card" style={{
        backgroundColor: 'white', padding: '1.5rem', border: '1px solid #eee', borderRadius: '4px', marginBottom: '2rem'
      }}>
        <div style={{position: 'relative', maxWidth: '500px'}}>
          <Search size={18} style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa'}} />
          <input 
            placeholder="搜尋主題名稱或路徑..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{paddingLeft: '40px', width: '100%', fontSize: '0.9rem', border: '1px solid #eee', backgroundColor: '#fcfcfc', height: '42px'}}
          />
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>預覽</th>
              <th>主題名稱</th>
              <th>網址路徑</th>
              <th>導覽列顯示</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredCollections.length > 0 ? filteredCollections.map((c) => (
              <tr key={c.id}>
                <td>
                  <div style={{width: '60px', height: '36px', backgroundColor: '#f5f5f5', borderRadius: '2px', overflow: 'hidden'}}>
                    {c.bannerImageAssetId ? (
                      <img 
                        src={`http://localhost:5016/api/fileassets/${c.bannerImageAssetId}/preview`} 
                        alt="" 
                        style={{width: '100%', height: '100%', objectFit: 'cover'}} 
                      />
                    ) : (
                      <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontSize: '0.6rem'}}>無圖</div>
                    )}
                  </div>
                </td>
                <td>
                  <div style={{fontWeight: '500'}}>{c.name}</div>
                  {c.description && <div style={{fontSize: '0.75rem', color: '#999', maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{c.description}</div>}
                </td>
                <td><code>/collection/{c.slug}</code></td>
                <td>
                  {c.showInNav ? 
                    <span style={{color: '#1e7e34', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem'}}><Check size={14} /> 顯示中</span> : 
                    <span style={{color: '#999', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem'}}><X size={14} /> 隱藏</span>
                  }
                </td>
                <td className="actions-cell">
                  <div className="actions-container">
                    <button className="btn-icon" onClick={() => openEditModal(c)}><Edit2 size={16} /></button>
                    <button className="btn-icon delete" onClick={() => handleDelete(c)}><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={5} style={{textAlign: 'center', padding: '4rem', color: '#aaa'}}>找不到主題專區</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingCollection ? '編輯主題專區' : '新增主題專區'}>
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <ImageUpload 
              label="主題專區 Banner (建議 21:9)" 
              assetId={formData.bannerImageAssetId} 
              onChange={id => setFormData({...formData, bannerImageAssetId: id})} 
            />
          </div>
          
          <div className="form-group">
            <label>主題名稱</label>
            <input required value={formData.name} onChange={e => handleNameChange(e.target.value)} placeholder="例如：2026 春夏新品" />
          </div>
          
          <div className="form-group">
            <label>網址路徑 (Slug)</label>
            <input required value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} placeholder="例如：2026-ss-new" />
          </div>

          <div className="form-group">
            <label>主題描述 (非必填)</label>
            <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="將顯示於主題專頁頂部..." />
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
            <div className="form-group">
              <label>顯示順序</label>
              <input type="number" value={formData.sortOrder} onChange={e => setFormData({...formData, sortOrder: parseInt(e.target.value)})} />
            </div>
            <div className="form-group" style={{display: 'flex', alignItems: 'center', paddingTop: '1.5rem'}}>
              <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer'}}>
                <input type="checkbox" checked={formData.showInNav} onChange={e => setFormData({...formData, showInNav: e.target.checked})} />
                顯示於導覽列
              </label>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)}>取消</button>
            <button type="submit" className="btn-primary">儲存主題</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CollectionManagement;

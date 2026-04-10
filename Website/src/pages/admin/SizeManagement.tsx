import React, { useState, useEffect } from 'react';
import { useProductStore } from '../../store/useProductStore';
import { Plus, Edit2, Trash2, Search, ArrowUpDown } from 'lucide-react';
import { toast } from 'sonner';
import { showConfirm } from '../../utils/confirm';
import Modal from '../../components/Modal';
import type { Size } from '../../types/index';

const SizeManagement: React.FC = () => {
  const { availableSizes, addSize, updateSize, deleteSize, fetchSizes } = useProductStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSize, setEditingSize] = useState<Size | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', sortOrder: 0 });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSizes();
  }, []);

  const filteredSizes = availableSizes.filter(size => 
    size?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openAddModal = () => {
    setEditingSize(null);
    setFormData({ name: '', description: '', sortOrder: availableSizes.length + 1 });
    setIsModalOpen(true);
  };

  const openEditModal = (size: Size) => {
    setEditingSize(size);
    setFormData({ name: size.name, description: size.description, sortOrder: size.sortOrder });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSize) {
        // 修正：必須攜帶 ID
        await updateSize(editingSize.id, { ...formData, id: editingSize.id });
        toast.success('尺寸已更新');
      } else {
        await addSize(formData);
        toast.success('尺寸已建立');
      }
      setIsModalOpen(false);
    } catch (e) {
      toast.error('操作失敗');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    const result = await showConfirm('確定要刪除嗎？', `確定要刪除「${name}」尺寸嗎？這可能會影響到已使用此尺寸的商品 SKU。`);
    if (result.isConfirmed) {
      await deleteSize(id);
      toast.error('尺寸已刪除');
    }
  };

  return (
    <div className="admin-sizes fade-in">
      <div className="admin-actions-bar" style={{justifyContent: 'flex-end', marginBottom: '1.5rem'}}>
        <button className="btn-primary" onClick={openAddModal}>
          <Plus size={18} style={{marginRight: '8px'}} /> 新增尺寸
        </button>
      </div>

      <div className="admin-filter-card" style={{
        backgroundColor: 'white', padding: '1.5rem', border: '1px solid #eee', borderRadius: '4px', marginBottom: '2rem'
      }}>
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          <div style={{position: 'relative', maxWidth: '500px'}}>
            <Search size={18} style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa'}} />
            <input 
              placeholder="搜尋尺寸名稱 (如: S, XL, 單一尺寸)..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{paddingLeft: '40px', width: '100%', fontSize: '0.9rem', border: '1px solid #eee', backgroundColor: '#fcfcfc', height: '42px'}}
            />
          </div>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th style={{width: '80px'}}>排序</th>
              <th>尺寸標籤</th>
              <th>說明</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredSizes.length > 0 ? filteredSizes.map((size) => (
              <tr key={size.id}>
                <td style={{textAlign: 'center'}}><span style={{fontSize: '0.8rem', color: '#999', fontWeight: 'bold'}}>{size.sortOrder}</span></td>
                <td><strong style={{fontSize: '1rem'}}>{size.name}</strong></td>
                <td style={{color: '#666'}}>{size.description || '-'}</td>
                <td className="actions-cell">
                  <div className="actions-container">
                    <button className="btn-icon" onClick={() => openEditModal(size)}><Edit2 size={16} /></button>
                    <button className="btn-icon delete" onClick={() => handleDelete(size.id, size.name)}><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={4} style={{textAlign: 'center', padding: '4rem', color: '#aaa'}}>找不到尺寸</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingSize ? '編輯尺寸' : '新增尺寸'}>
        <form className="admin-form" onSubmit={handleSubmit}>
          <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem'}}>
            <div className="form-group">
              <label>尺寸名稱 (顯示於按鈕)</label>
              <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value.toUpperCase() })} placeholder="例如：XL" />
            </div>
            <div className="form-group">
              <label>排序權重</label>
              <input type="number" required value={formData.sortOrder} onChange={e => setFormData({ ...formData, sortOrder: parseInt(e.target.value) })} />
            </div>
          </div>
          <div className="form-group">
            <label>尺寸說明 (選填)</label>
            <input value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="例如：Extra Large" />
          </div>
          <p style={{fontSize: '0.75rem', color: '#888', marginBottom: '1.5rem'}}>* 權重越小越靠前顯示 (例如: S=1, M=2, L=3)</p>
          <div className="form-actions">
            <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)}>取消</button>
            <button type="submit" className="btn-primary">儲存尺寸</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SizeManagement;

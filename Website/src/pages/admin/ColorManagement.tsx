import React, { useState } from 'react';
import { useProductStore } from '../../store/useProductStore';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { showConfirm } from '../../utils/confirm';
import Modal from '../../components/Modal';
import type { Color } from '../../types/index';

const ColorManagement: React.FC = () => {
  const { availableColors, addColor, updateColor, deleteColor } = useProductStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingColor, setEditingColor] = useState<Color | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({ name: '', code: '' });

  const filteredColors = availableColors.filter(color => 
    color.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    color.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openAddModal = () => {
    setEditingColor(null);
    setFormData({ name: '', code: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (color: Color) => {
    setEditingColor(color);
    setFormData({ name: color.name, code: color.code });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingColor) {
      updateColor(editingColor.id, formData);
      toast.success('顏色已更新');
    } else {
      addColor(formData);
      toast.success('顏色已建立');
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (id: string, name: string) => {
    const result = await showConfirm('確定要刪除嗎？', `確定要刪除「${name}」嗎？這可能會影響到已關聯此顏色的商品 SKU。`);
    if (result.isConfirmed) {
      deleteColor(id);
      toast.error('顏色已刪除');
    }
  };

  return (
    <div className="admin-colors fade-in">
      <div className="admin-actions-bar" style={{justifyContent: 'flex-end', marginBottom: '1.5rem'}}>
        <button className="btn-primary" onClick={openAddModal}>
          <Plus size={18} style={{marginRight: '8px'}} /> 新增顏色
        </button>
      </div>

      {/* Filter Card */}
      <div className="admin-filter-card" style={{
        backgroundColor: 'white', padding: '1.5rem', border: '1px solid #eee', borderRadius: '4px', marginBottom: '2rem'
      }}>
        <div style={{position: 'relative', maxWidth: '500px'}}>
          <Search size={18} style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa'}} />
          <input 
            placeholder="搜尋顏色名稱或代碼 (如: 白色, WHT)..." 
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
              <th>顏色名稱</th>
              <th>代碼 (Code)</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredColors.length > 0 ? filteredColors.map((color) => (
              <tr key={color.id}>
                <td style={{fontWeight: '500'}}>{color.name}</td>
                <td>
                  <code style={{fontSize: '0.8rem', color: 'var(--color-accent)', backgroundColor: '#f0f0f0', padding: '2px 6px', borderRadius: '2px'}}>{color.code}</code>
                </td>
                <td className="actions-cell">
                  <div className="actions-container">
                    <button className="btn-icon" onClick={() => openEditModal(color)}><Edit2 size={16} /></button>
                    <button className="btn-icon delete" onClick={() => handleDelete(color.id, color.name)}><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={3} style={{textAlign: 'center', padding: '4rem', color: '#aaa'}}>找不到顏色</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingColor ? '編輯顏色' : '新增顏色'}>
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>顏色名稱</label>
            <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="例如：燕麥色" />
          </div>
          <div className="form-group">
            <label>顏色代碼 (用於 SKU)</label>
            <input required value={formData.code} onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })} placeholder="例如：OAT" maxLength={3} />
          </div>
          <div className="form-actions">
            <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)}>取消</button>
            <button type="submit" className="btn-primary">儲存</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ColorManagement;

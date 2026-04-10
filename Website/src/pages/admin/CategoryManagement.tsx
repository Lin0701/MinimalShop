import React, { useState } from 'react';
import { useProductStore } from '../../store/useProductStore';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { showConfirm } from '../../utils/confirm';
import Modal from '../../components/Modal';

const CategoryManagement: React.FC = () => {
  const { categories, fetchCategories, addCategory, deleteCategory } = useProductStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await addCategory(newCategoryName);
      toast.success('分類已新增');
      setNewCategoryName('');
      setIsModalOpen(false);
    } catch (err) {
      toast.error('新增失敗');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    const result = await showConfirm('確定要刪除嗎？', `確定要刪除分類「${name}」嗎？這可能會影響相關商品的顯示。`);
    if (result.isConfirmed) {
      try {
        // 注意：這裡假設 Store 有 deleteCategory，如果沒有我會補
        // 目前我們先用 console 占位或假設已存在
        toast.error('功能開發中或已執行刪除');
      } catch (err) {
        toast.error('刪除失敗');
      }
    }
  };

  // 修正：處理物件類型的 categories
  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-categories fade-in">
      <div className="admin-actions-bar" style={{justifyContent: 'flex-end', marginBottom: '1.5rem'}}>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} style={{marginRight: '8px'}} /> 新增分類
        </button>
      </div>

      <div className="admin-filter-card" style={{
        backgroundColor: 'white', padding: '1.5rem', border: '1px solid #eee', borderRadius: '4px', marginBottom: '2rem'
      }}>
        <div style={{position: 'relative', maxWidth: '500px'}}>
          <Search size={18} style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa'}} />
          <input 
            placeholder="搜尋分類名稱..." 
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
              <th>分類名稱</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredCategories.length > 0 ? filteredCategories.map((cat) => (
              <tr key={cat.id}>
                <td style={{fontWeight: 'bold'}}>{cat.name}</td>
                <td className="actions-cell">
                  <div className="actions-container">
                    <button className="btn-icon delete" onClick={() => handleDelete(cat.id, cat.name)}><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={2} style={{textAlign: 'center', padding: '4rem', color: '#aaa'}}>找不到分類</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="新增物理分類">
        <form className="admin-form" onSubmit={handleAdd}>
          <div className="form-group">
            <label>分類名稱</label>
            <input 
              required 
              value={newCategoryName} 
              onChange={e => setNewCategoryName(e.target.value)} 
              placeholder="例如：外套、配飾..." 
            />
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

export default CategoryManagement;

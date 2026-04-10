import React, { useState, useEffect } from 'react';
import { useProductStore } from '../../store/useProductStore';
import { Plus, Edit2, Trash2, PackagePlus, Search, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { showConfirm } from '../../utils/confirm';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import MultiImageUpload from '../../components/MultiImageUpload';
import type { Product, SKU } from '../../types/index';

const ProductManagement: React.FC = () => {
  const { products, pagination, categories, collections, availableSizes, availableColors, fetchProducts, fetchCollections, addProduct, updateProduct, deleteProduct, restockSKU } = useProductStore();
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRestockOpen, setIsRestockOpen] = useState(false);
  
  // Search/Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('全部');
  const [activeStatus, setActiveStatus] = useState('全部');
  const [currentPage, setCurrentPage] = useState(1);

  // Editing state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [restockProduct, setRestockProduct] = useState<Product | null>(null);
  const [restockAmounts, setRestockAmounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const params: any = {
      pageNumber: currentPage,
      pageSize: 10
    };
    if (searchTerm) params.searchTerm = searchTerm;
    if (activeCategory !== '全部') params.category = activeCategory;
    if (activeStatus !== '全部') params.status = activeStatus;

    fetchProducts(params);
    fetchCollections();
  }, [currentPage, searchTerm, activeCategory, activeStatus, fetchProducts, fetchCollections]);

  // Form State
  const [formData, setFormData] = useState({
    id: '', 
    name: '',
    baseSku: '',
    price: 0,
    categoryId: '',
    gender: '中性' as '男裝' | '女裝' | '中性',
    description: '',
    imageAssetIds: [] as string[],
    collectionIds: [] as string[],
    colors: [] as string[],
    sizes: [] as string[],
    skus: [] as SKU[],
    status: '上架' as '上架' | '下架'
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      id: '',
      name: '',
      baseSku: '',
      price: 0,
      categoryId: categories[0]?.id || '',
      gender: '中性',
      description: '',
      imageAssetIds: [],
      collectionIds: [],
      colors: [],
      sizes: ['S', 'M'],
      skus: [],
      status: '上架'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product: any) => {
    setEditingProduct(product);
    // 尋找當前分類的 ID
    const currentCat = categories.find(c => c.name === product.category);
    
    setFormData({
      id: product.id, 
      name: product.name,
      baseSku: product.baseSku || '',
      price: product.price,
      categoryId: currentCat?.id || '',
      gender: product.gender,
      description: product.description,
      imageAssetIds: [...(product.imageAssetIds || [])],
      collectionIds: product.collections?.map((c: any) => c.id) || [],
      colors: [...product.colors],
      sizes: [...product.sizes],
      skus: [...(product.skus || [])],
      status: product.status
    });
    setIsModalOpen(true);
  };

  const openRestockModal = (product: Product) => {
    setRestockProduct(product);
    const initialAmounts: Record<string, number> = {};
    product.skus?.forEach(sku => { initialAmounts[sku.id] = 0; });
    setRestockAmounts(initialAmounts);
    setIsRestockOpen(true);
  };

  const handleCollectionToggle = (id: string) => {
    const newIds = formData.collectionIds.includes(id)
      ? formData.collectionIds.filter(i => i !== id)
      : [...formData.collectionIds, id];
    setFormData({ ...formData, collectionIds: newIds });
  };

  const handleSizeToggle = (size: string) => {
    const newSizes = formData.sizes.includes(size)
      ? formData.sizes.filter(s => s !== size)
      : [...formData.sizes, size];
    setFormData({ ...formData, sizes: newSizes });
  };

  const handleColorToggle = (colorName: string) => {
    const newColors = formData.colors.includes(colorName)
      ? formData.colors.filter(c => c !== colorName)
      : [...formData.colors, colorName];
    setFormData({ ...formData, colors: newColors });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        const updatePayload = {
          id: formData.id,
          name: formData.name,
          baseSku: formData.baseSku,
          price: formData.price,
          description: formData.description,
          categoryId: formData.categoryId,
          imageAssetIds: formData.imageAssetIds,
          collectionIds: formData.collectionIds,
          status: formData.status,
          gender: formData.gender
        };
        await updateProduct(editingProduct.id, updatePayload);
        toast.success('商品更新成功');
      } else {
        const addPayload = {
          name: formData.name,
          baseSku: formData.baseSku,
          price: formData.price,
          description: formData.description,
          categoryId: formData.categoryId,
          imageAssetIds: formData.imageAssetIds,
          collectionIds: formData.collectionIds,
          colorNames: formData.colors,
          sizeNames: formData.sizes,
          gender: formData.gender
        };
        await addProduct(addPayload);
        toast.success('商品建立成功');
      }
      setIsModalOpen(false);
      fetchProducts({ pageNumber: currentPage, pageSize: 10, searchTerm, category: activeCategory !== '全部' ? activeCategory : undefined, status: activeStatus !== '全部' ? activeStatus : undefined });
    } catch (err) {
      toast.error('儲存失敗');
    }
  };

  const handleRestockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockProduct) return;
    try {
      for (const [skuId, amount] of Object.entries(restockAmounts)) {
        if (amount > 0) {
          await restockSKU(skuId, amount, '進貨');
        }
      }
      toast.success('進貨補貨完成');
      setIsRestockOpen(false);
      fetchProducts({ pageNumber: currentPage, pageSize: 10, searchTerm, category: activeCategory !== '全部' ? activeCategory : undefined, status: activeStatus !== '全部' ? activeStatus : undefined });
    } catch (err) {
      toast.error('補貨失敗');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    const result = await showConfirm('確定要刪除嗎？', `確定要刪除「${name}」嗎？所有相關 SKU 紀錄也會一併移除。`);
    if (result.isConfirmed) {
      await deleteProduct(id);
      toast.error('商品已刪除');
      fetchProducts({ pageNumber: currentPage, pageSize: 10, searchTerm, category: activeCategory !== '全部' ? activeCategory : undefined, status: activeStatus !== '全部' ? activeStatus : undefined });
    }
  };

  return (
    <div className="admin-products fade-in">
      <div className="admin-actions-bar" style={{justifyContent: 'flex-end', marginBottom: '1.5rem'}}>
        <button className="btn-primary" onClick={openAddModal}>
          <Plus size={18} style={{marginRight: '8px'}} /> 新增商品
        </button>
      </div>

      <div className="admin-filter-card" style={{
        backgroundColor: 'white', padding: '1.5rem', border: '1px solid #eee', borderRadius: '4px', marginBottom: '2rem'
      }}>
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          <div style={{position: 'relative', maxWidth: '500px'}}>
            <Search size={18} style={{position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#aaa'}} />
            <input 
              placeholder="搜尋商品名稱或基礎 SKU..." 
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              style={{paddingLeft: '40px', width: '100%', fontSize: '0.9rem', border: '1px solid #eee', backgroundColor: '#fcfcfc', height: '42px'}}
            />
          </div>

          <div style={{display: 'flex', flexWrap: 'wrap', gap: '2rem'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
              <span style={{fontSize: '0.75rem', fontWeight: 'bold', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em'}}>分類</span>
              <div style={{display: 'flex', gap: '0.4rem', flexWrap: 'wrap'}}>
                <button 
                  onClick={() => { setActiveCategory('全部'); setCurrentPage(1); }} 
                  style={{
                    padding: '4px 14px', fontSize: '0.75rem', borderRadius: '20px', border: '1px solid',
                    borderColor: activeCategory === '全部' ? 'var(--color-accent)' : '#eee',
                    backgroundColor: activeCategory === '全部' ? 'var(--color-accent)' : 'white',
                    color: activeCategory === '全部' ? 'white' : '#666', cursor: 'pointer'
                  }}>全部</button>
                {categories.map(cat => (
                  <button key={cat.id} onClick={() => { setActiveCategory(cat.name); setCurrentPage(1); }} style={{
                    padding: '4px 14px', fontSize: '0.75rem', borderRadius: '20px', border: '1px solid',
                    borderColor: activeCategory === cat.name ? 'var(--color-accent)' : '#eee',
                    backgroundColor: activeCategory === cat.name ? 'var(--color-accent)' : 'white',
                    color: activeCategory === cat.name ? 'white' : '#666', cursor: 'pointer'
                  }}>{cat.name}</button>
                ))}
              </div>
            </div>

            <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
              <span style={{fontSize: '0.75rem', fontWeight: 'bold', color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em'}}>狀態</span>
              <div style={{display: 'flex', gap: '0.4rem'}}>
                {['全部', '上架', '下架'].map(status => (
                  <button key={status} onClick={() => { setActiveStatus(status); setCurrentPage(1); }} style={{
                    padding: '4px 14px', fontSize: '0.75rem', borderRadius: '20px', border: '1px solid',
                    borderColor: activeStatus === status ? 'var(--color-accent)' : '#eee',
                    backgroundColor: activeStatus === status ? 'var(--color-accent)' : 'white',
                    color: activeStatus === status ? 'white' : '#666', cursor: 'pointer'
                  }}>{status}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>商品</th>
              <th>規格 SKU (庫存/安全)</th>
              <th>狀態</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {products.length > 0 ? products.map((p) => (
              <tr key={p.id}>
                <td>
                  <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                    <img src={p.imageAssetIds?.[0] ? `http://localhost:5016/api/fileassets/${p.imageAssetIds[0]}/preview` : ''} alt={p.name} className="product-thumb" />
                    <div>
                      <div style={{fontWeight: 'bold'}}>{p.name}</div>
                      <div style={{fontSize: '0.75rem', color: '#888'}}>{p.baseSku} · {p.category}</div>
                      {p.collections && p.collections.length > 0 && (
                        <div style={{display: 'flex', gap: '4px', marginTop: '4px'}}>
                          {p.collections.map((c: any) => (
                            <span key={c.id} style={{fontSize: '0.65rem', padding: '1px 5px', backgroundColor: '#f0f0f0', borderRadius: '2px', color: '#888'}}>
                              #{c.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{display: 'flex', flexWrap: 'wrap', gap: '6px', maxWidth: '600px'}}>
                    {p.skus?.map((sku) => (
                      <span key={sku.id} style={{
                        fontSize: '0.7rem', padding: '2px 6px', borderRadius: '2px', border: '1px solid #eee',
                        backgroundColor: sku.stock <= sku.lowStockThreshold ? '#fff1f0' : '#f9f9f9',
                        color: sku.stock <= sku.lowStockThreshold ? '#d9534f' : '#666'
                      }}>
                        {sku.color}/{sku.size}: <strong>{sku.stock}</strong>/{sku.lowStockThreshold}
                      </span>
                    ))}
                  </div>
                </td>
                <td>
                  <span style={{
                    padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem',
                    backgroundColor: p.status === '上架' ? '#e6f4ea' : '#f5f5f5',
                    color: p.status === '上架' ? '#1e7e34' : '#666'
                  }}>{p.status}</span>
                </td>
                <td className="actions-cell">
                  <div className="actions-container">
                    <button className="btn-icon" onClick={() => openRestockModal(p)} title="快速進貨"><PackagePlus size={18} /></button>
                    <button className="btn-icon" onClick={() => openEditModal(p)} title="編輯規格"><Edit2 size={16} /></button>
                    <button className="btn-icon delete" onClick={() => handleDelete(p.id, p.name)} title="刪除商品"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={4} style={{textAlign: 'center', padding: '4rem', color: '#aaa'}}>找不到商品</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination 
        currentPage={pagination.products.currentPage}
        totalPages={pagination.products.totalPages}
        totalCount={pagination.products.totalCount}
        onPageChange={setCurrentPage}
      />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingProduct ? '編輯商品與規格' : '新增商品'}>
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <MultiImageUpload label="商品圖片 (第一張為封面)" assetIds={formData.imageAssetIds} onChange={ids => setFormData({...formData, imageAssetIds: ids})} />
          </div>
          <div className="form-group">
            <label>商品名稱</label>
            <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="form-group">
            <label>基礎 SKU 編號 (例如: JS-TEE)</label>
            <input required value={formData.baseSku} onChange={e => setFormData({...formData, baseSku: e.target.value.toUpperCase()})} placeholder="將以此編號衍生規格編碼" />
          </div>

          <div className="form-group" style={{padding: '1rem', backgroundColor: '#fcfcfc', border: '1px solid #f0f0f0', borderRadius: '4px'}}>
            <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--color-accent)'}}>
              <Tag size={16} /> 所屬主題專區 (可多選)
            </label>
            <div className="option-chips" style={{marginTop: '0.5rem'}}>
              {collections.map(col => (
                <button 
                  key={col.id} 
                  type="button"
                  className={`chip ${formData.collectionIds.includes(col.id) ? 'active' : ''}`}
                  style={{fontSize: '0.8rem'}}
                  onClick={() => handleCollectionToggle(col.id)}
                >
                  {col.name}
                </button>
              ))}
              {collections.length === 0 && <span style={{fontSize: '0.8rem', color: '#999'}}>尚無主題專區，請先至主題管理建立。</span>}
            </div>
          </div>

          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.5rem'}}>
            <div className="form-group">
              <label>物理分類</label>
              <select value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})}>
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>性別系列</label>
              <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value as any})}>
                <option value="男裝">男裝</option><option value="女裝">女裝</option><option value="中性">中性</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>價格 (NT$)</label>
            <input type="number" required value={formData.price} onChange={e => setFormData({...formData, price: parseInt(e.target.value)})} />
          </div>

          <div className="form-group">
            <label>可用顏色 (將自動產生對應規格)</label>
            <div className="option-chips" style={{marginTop: '0.5rem'}}>
              {availableColors.map(color => (
                <button 
                  key={color.id} 
                  type="button"
                  className={`chip ${formData.colors.includes(color.name) ? 'active' : ''}`}
                  onClick={() => handleColorToggle(color.name)}
                >
                  {color.name}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>可用尺寸 (將自動產生對應規格)</label>
            <div className="option-chips" style={{marginTop: '0.5rem'}}>
              {availableSizes.map(size => (
                <button 
                  key={size.id} 
                  type="button"
                  className={`chip ${formData.sizes.includes(size.name) ? 'active' : ''}`}
                  onClick={() => handleSizeToggle(size.name)}
                >
                  {size.name}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>商品描述</label>
            <textarea rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
          </div>
          <div className="form-actions"><button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)}>取消</button><button type="submit" className="btn-primary">儲存商品</button></div>
        </form>
      </Modal>

      <Modal isOpen={isRestockOpen} onClose={() => setIsRestockOpen(false)} title={`快速進貨：${restockProduct?.name}`} maxWidth="600px">
        <form className="admin-form" onSubmit={handleRestockSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', border: '1px solid #eee', borderRadius: '4px', overflow: 'hidden' }}><div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 80px 120px', gap: '1rem', padding: '0.75rem 1.5rem', backgroundColor: '#fafafa', borderBottom: '1px solid #eee', fontSize: '0.75rem', fontWeight: 'bold', color: '#666', letterSpacing: '0.05em' }}><span>規格 SKU</span><span style={{textAlign: 'center'}}>當前庫存</span><span style={{textAlign: 'center'}}>安全庫存</span><span style={{textAlign: 'center'}}>進貨數量</span></div><div style={{maxHeight: '400px', overflowY: 'auto'}}>{[...(restockProduct?.skus || [])].sort((a, b) => {
              const colorAIndex = availableColors.findIndex(c => c.name === a.color);
              const colorBIndex = availableColors.findIndex(c => c.name === b.color);
              if (colorAIndex !== colorBIndex) return colorAIndex - colorBIndex;
              const sizeA = availableSizes.find(s => s.name === a.size);
              const sizeB = availableSizes.find(s => s.name === b.size);
              return (sizeA?.sortOrder || 0) - (sizeB?.sortOrder || 0);
            }).map((sku, idx) => (<div key={sku.id} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 80px 120px', gap: '1rem', padding: '1.25rem 1.5rem', alignItems: 'center', backgroundColor: 'white', borderBottom: idx === (restockProduct?.skus?.length || 0) - 1 ? 'none' : '1px solid #f5f5f5', transition: 'background-color 0.2s' }} className="restock-row"><div><div style={{fontSize: '0.85rem', fontWeight: 'bold'}}>{sku.color} / {sku.size}</div><code style={{fontSize: '0.7rem', color: '#999'}}>{sku.skuCode}</code></div><div style={{ textAlign: 'center', fontSize: '0.9rem', color: sku.stock <= sku.lowStockThreshold ? '#d9534f' : '#333', fontWeight: sku.stock <= sku.lowStockThreshold ? 'bold' : 'normal' }}>{sku.stock}</div><div style={{ textAlign: 'center', fontSize: '0.85rem', color: '#888' }}>{sku.lowStockThreshold}</div><div className="form-group" style={{margin: 0}}><input type="number" min="0" placeholder="+ 0" style={{ padding: '0.5rem', fontSize: '0.9rem', textAlign: 'center', border: '1px solid #ddd', borderRadius: '2px', width: '100%', backgroundColor: restockAmounts[sku.id] > 0 ? '#fffbe6' : 'white', transition: 'all 0.2s' }} value={restockAmounts[sku.id] || ''} onChange={e => setRestockAmounts({...restockAmounts, [sku.id]: parseInt(e.target.value) || 0})} /></div></div>))}{(!restockProduct?.skus || restockProduct.skus.length === 0) && (<div style={{padding: '2rem', textAlign: 'center', color: '#999'}}>無可用規格</div>)}</div></div>
          <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: '#f9f9f9', borderRadius: '2px', fontSize: '0.8rem', color: '#666', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span>本次預計進貨總量：</span><strong style={{fontSize: '1rem', color: 'var(--color-accent)'}}>{Object.values(restockAmounts).reduce((a, b) => a + b, 0)} 件</strong></div>
          <div className="form-actions"><button type="button" className="btn-outline" onClick={() => setIsRestockOpen(false)}>取消</button><button type="submit" className="btn-primary" disabled={!restockProduct?.skus || restockProduct.skus.length === 0 || Object.values(restockAmounts).every(v => v === 0)}>確認進貨入庫</button></div>
        </form>
      </Modal>
    </div>
  );
};

export default ProductManagement;

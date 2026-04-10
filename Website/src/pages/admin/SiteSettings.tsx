import React, { useState, useEffect } from 'react';
import { useProductStore } from '../../store/useProductStore';
import { Save, Eye, EyeOff, ChevronUp, ChevronDown, Plus, X, Settings } from 'lucide-react';
import { toast } from 'sonner';
import ImageUpload from '../../components/ImageUpload';
import type { SiteConfig, HomeSection } from '../../types/index';

const SiteSettings: React.FC = () => {
  const { siteConfig, updateSiteConfig, categories, products } = useProductStore();
  const [tempConfig, setTempConfig] = useState<any>({ ...siteConfig });
  const [activeTab, setActiveTab] = useState<'header' | 'home' | 'footer' | 'system'>('home');

  useEffect(() => {
    setTempConfig({ ...siteConfig });
  }, [siteConfig]);

  const handleSave = async () => {
    const payload = {
      logoText: tempConfig.header.logoText,
      // 全域參數
      freeShippingThreshold: tempConfig.freeShippingThreshold,
      defaultShippingFee: tempConfig.defaultShippingFee,
      contactEmail: tempConfig.contactEmail,
      contactPhone: tempConfig.contactPhone,
      announcement: tempConfig.announcement,
      
      homeSections: tempConfig.homeSections.map((section: any, idx: number) => {
        let configJson = section.configurationJson;
        if (section.type === 'featured') {
          configJson = JSON.stringify({ productIds: section.productIds || [] });
        } else if (section.type === 'categories') {
          configJson = JSON.stringify(section.items || []);
        }

        return {
          id: section.id,
          type: section.type,
          title: section.title,
          subtitle: section.subtitle,
          imageAssetId: section.imageAssetId || null,
          content: section.content,
          btnText: section.btnText,
          isVisible: section.isVisible,
          order: idx + 1,
          configurationJson: configJson
        };
      })
    };

    try {
      await updateSiteConfig(payload);
      toast.success('網站設定已儲存');
    } catch (error) {
      toast.error('儲存失敗');
    }
  };

  const updateHomeSection = (id: string, updates: Partial<HomeSection>) => {
    setTempConfig({
      ...tempConfig,
      homeSections: tempConfig.homeSections.map((s: any) => s.id === id ? { ...s, ...updates } : s)
    });
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const newSections = [...tempConfig.homeSections];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newSections.length) return;
    [newSections[index], newSections[targetIndex]] = [newSections[targetIndex], newSections[index]];
    setTempConfig({ ...tempConfig, homeSections: newSections.map((s, idx) => ({ ...s, order: idx + 1 })) });
  };

  return (
    <div className="admin-editor fade-in">
      <div className="admin-actions-bar" style={{position: 'sticky', top: '80px', zIndex: 5, backgroundColor: 'rgba(249,249,249,0.9)', padding: '1rem 0'}}>
        <div style={{display: 'flex', gap: '1rem'}}>
          <button className={`btn-outline ${activeTab === 'system' ? 'active' : ''}`} onClick={() => setActiveTab('system')}>全域參數</button>
          <button className={`btn-outline ${activeTab === 'header' ? 'active' : ''}`} onClick={() => setActiveTab('header')}>導覽列</button>
          <button className={`btn-outline ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>首頁區塊</button>
          <button className={`btn-outline ${activeTab === 'footer' ? 'active' : ''}`} onClick={() => setActiveTab('footer')}>頁尾</button>
        </div>
        <button className="btn-primary" onClick={handleSave}>
          <Save size={18} style={{marginRight: '8px'}} /> 儲存所有變更
        </button>
      </div>

      <div className="editor-content" style={{marginTop: '1rem'}}>
        {activeTab === 'system' && (
          <div className="admin-table-container" style={{padding: '2rem'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem'}}>
              <Settings size={20} />
              <h3 style={{margin: 0}}>系統營運參數</h3>
            </div>
            
            <div className="admin-form" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem'}}>
              <div className="form-group">
                <label>免運費門檻 (NT$)</label>
                <input 
                  type="number"
                  value={tempConfig.freeShippingThreshold} 
                  onChange={e => setTempConfig({...tempConfig, freeShippingThreshold: parseFloat(e.target.value)})}
                />
                <p style={{fontSize: '0.75rem', color: '#999', marginTop: '4px'}}>消費超過此金額時，運費將自動計為 0 元。</p>
              </div>
              <div className="form-group">
                <label>預設運費 (NT$)</label>
                <input 
                  type="number"
                  value={tempConfig.defaultShippingFee} 
                  onChange={e => setTempConfig({...tempConfig, defaultShippingFee: parseFloat(e.target.value)})}
                />
              </div>
              <div className="form-group">
                <label>客服聯絡 Email</label>
                <input 
                  type="email"
                  value={tempConfig.contactEmail} 
                  onChange={e => setTempConfig({...tempConfig, contactEmail: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>客服聯絡電話</label>
                <input 
                  type="text"
                  value={tempConfig.contactPhone} 
                  onChange={e => setTempConfig({...tempConfig, contactPhone: e.target.value})}
                />
              </div>
              <div className="form-group" style={{gridColumn: 'span 2'}}>
                <label>網站頂部公告 (跑馬燈文字)</label>
                <textarea 
                  rows={2}
                  value={tempConfig.announcement} 
                  onChange={e => setTempConfig({...tempConfig, announcement: e.target.value})}
                  placeholder="例如：慶祝 2026 春夏新品上市，全館限時免運中！"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'header' && (
          <div className="admin-table-container" style={{padding: '2rem'}}>
            <h3 style={{marginBottom: '1.5rem'}}>導覽列設定</h3>
            <div className="form-group">
              <label>Logo 文字</label>
              <input 
                value={tempConfig.header.logoText} 
                onChange={e => setTempConfig({...tempConfig, header: {...tempConfig.header, logoText: e.target.value}})}
              />
            </div>
          </div>
        )}

        {activeTab === 'home' && (
          <div style={{display: 'flex', flexDirection: 'column', gap: '2rem'}}>
            {tempConfig.homeSections?.map((section: any, idx: number) => (
              <div key={section.id} className="admin-table-container" style={{padding: '2rem', borderLeft: `4px solid ${section.isVisible ? 'var(--color-accent)' : '#ccc'}`}}>
                <header style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', alignItems: 'center'}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                    <span style={{fontSize: '0.7rem', backgroundColor: '#eee', padding: '2px 6px', borderRadius: '4px'}}>ORDER {section.order}</span>
                    <span style={{fontSize: '0.7rem', backgroundColor: '#eef6ff', color: '#0056b3', padding: '2px 6px', borderRadius: '4px'}}>{section.type?.toUpperCase()}</span>
                    <h3 style={{fontSize: '1rem'}}>{section.title}</h3>
                  </div>
                  <div style={{display: 'flex', gap: '0.5rem'}}>
                    <button className="btn-icon" onClick={() => moveSection(idx, 'up')} disabled={idx === 0} title="上移"><ChevronUp size={18} /></button>
                    <button className="btn-icon" onClick={() => moveSection(idx, 'down')} disabled={idx === tempConfig.homeSections.length - 1} title="下移"><ChevronDown size={18} /></button>
                    <button className="btn-icon" onClick={() => updateHomeSection(section.id, { isVisible: !section.isVisible })} title="顯示/隱藏">
                      {section.isVisible ? <Eye size={18} /> : <EyeOff size={18} color="#ccc" />}
                    </button>
                  </div>
                </header>

                <div className="admin-form">
                  <div className="form-group">
                    <label>區塊標題</label>
                    <input 
                      value={section.title} 
                      onChange={e => updateHomeSection(section.id, { title: e.target.value })}
                    />
                  </div>

                  {section.type === 'hero' && (
                    <>
                      <div className="form-group">
                        <label>副標題</label>
                        <input value={section.subtitle || ''} onChange={e => updateHomeSection(section.id, { subtitle: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <ImageUpload 
                          label="背景圖片"
                          assetId={section.imageAssetId} 
                          onChange={id => updateHomeSection(section.id, { imageAssetId: id })} 
                        />
                      </div>
                      <div className="form-group">
                        <label>按鈕文字</label>
                        <input value={section.btnText || ''} onChange={e => updateHomeSection(section.id, { btnText: e.target.value })} />
                      </div>
                    </>
                  )}

                  {section.type === 'featured' && (
                    <div className="admin-form">
                      <div className="form-group">
                        <label>選取展示商品 (可多選)</label>
                        <div style={{
                          display: 'grid', 
                          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
                          gap: '0.75rem',
                          padding: '1rem',
                          backgroundColor: '#fafafa',
                          border: '1px solid #eee',
                          maxHeight: '250px',
                          overflowY: 'auto'
                        }}>
                          {products.map(product => (
                            <label key={product.id} style={{display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer'}}>
                              <input 
                                type="checkbox" 
                                checked={section.productIds?.includes(product.id)} 
                                onChange={() => {
                                  const currentIds = section.productIds || [];
                                  const newIds = currentIds.includes(product.id)
                                    ? currentIds.filter((id: string) => id !== product.id)
                                    : [...currentIds, product.id];
                                  updateHomeSection(section.id, { productIds: newIds });
                                }}
                              />
                              {product.name}
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {section.type === 'categories' && (
                    <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
                      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem'}}>
                        {section.items?.map((item: any, itemIdx: number) => (
                          <div key={itemIdx} style={{padding: '1rem', border: '1px solid #eee', position: 'relative', backgroundColor: 'white'}}>
                            <button 
                              onClick={() => {
                                const newItems = section.items!.filter((_: any, i: number) => i !== itemIdx);
                                updateHomeSection(section.id, { items: newItems });
                              }}
                              style={{position: 'absolute', top: '5px', right: '5px', color: '#d9534f', border: 'none', background: 'none', cursor: 'pointer'}}
                            >
                              <X size={14} />
                            </button>
                            
                            <div className="form-group" style={{marginBottom: '1rem'}}>
                              <label>顯示名稱</label>
                              <input 
                                value={item.label} 
                                onChange={e => {
                                  const newItems = [...(section.items || [])];
                                  newItems[itemIdx] = { ...item, label: e.target.value };
                                  updateHomeSection(section.id, { items: newItems });
                                }}
                              />
                            </div>

                            <div className="form-group" style={{marginBottom: '1rem'}}>
                              <label>連結商品分類</label>
                              <select 
                                value={item.categoryValue} 
                                onChange={e => {
                                  const newItems = [...(section.items || [])];
                                  newItems[itemIdx] = { ...item, categoryValue: e.target.value };
                                  updateHomeSection(section.id, { items: newItems });
                                }}
                              >
                                <option value="全部">全部商品</option>
                                {categories.map(cat => (
                                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                                ))}
                              </select>
                            </div>

                            <ImageUpload 
                              label="分類封面圖片"
                              assetId={item.imageAssetId} 
                              onChange={id => {
                                const newItems = [...(section.items || [])];
                                newItems[itemIdx] = { ...item, imageAssetId: id };
                                updateHomeSection(section.id, { items: newItems });
                              }}
                            />
                          </div>
                        ))}
                      </div>
                      <button 
                        className="btn-outline" 
                        style={{width: 'fit-content'}}
                        onClick={() => {
                          const newItems = [...(section.items || []), { label: '新分類', imageAssetId: '', categoryValue: '全部' }];
                          updateHomeSection(section.id, { items: newItems });
                        }}
                      >
                        <Plus size={16} style={{marginRight: '8px'}} /> 新增分類顯示項
                      </button>
                    </div>
                  )}

                  {section.type === 'about' && (
                    <>
                      <div className="form-group">
                        <label>內容文字</label>
                        <textarea rows={4} value={section.content || ''} onChange={e => updateHomeSection(section.id, { content: e.target.value })} />
                      </div>
                      <div className="form-group">
                        <ImageUpload 
                          label="故事圖片"
                          assetId={section.imageAssetId} 
                          onChange={id => updateHomeSection(section.id, { imageAssetId: id })} 
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'footer' && (
          <div className="admin-table-container" style={{padding: '2rem'}}>
            <h3 style={{marginBottom: '1.5rem'}}>頁尾設定</h3>
            <div className="form-group">
              <label>版權文字</label>
              <input 
                value={tempConfig.footer.copyright} 
                onChange={e => setTempConfig({...tempConfig, footer: {...tempConfig.footer, copyright: e.target.value}})}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SiteSettings;

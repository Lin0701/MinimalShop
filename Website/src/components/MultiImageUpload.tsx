import React, { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { fileAssetsApi } from '../api/api';

interface MultiImageUploadProps {
  // 外部傳入的是 Asset IDs
  assetIds: string[];
  onChange: (ids: string[]) => void;
  label?: string;
}

const MultiImageUpload: React.FC<MultiImageUploadProps> = ({ assetIds = [], onChange, label }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  // 用於預覽：轉換 ID 為 URL
  const getPreviewUrl = (id: string) => `http://localhost:5016/api/fileassets/${id}/preview`; 
  // 註：我待會會在後端補上這個可以直接導向檔案的 Action

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploading(true);
    const newIds = [...assetIds];

    try {
      for (const file of files) {
        if (file.size > 2 * 1024 * 1024) {
          toast.error(`${file.name} 超過 2MB 限制`);
          continue;
        }

        const res = await fileAssetsApi.upload(file);
        newIds.push(res.data.id);
      }
      onChange(newIds);
      toast.success('檔案已上傳並關聯');
    } catch (error) {
      toast.error('檔案上傳失敗');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (id: string) => {
    const nextIds = assetIds.filter(item => item !== id);
    onChange(nextIds);
  };

  return (
    <div className="multi-image-upload">
      {label && <label style={{fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-light)', marginBottom: '0.5rem', display: 'block'}}>{label}</label>}
      
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '1rem'}}>
        {assetIds.map((id, index) => (
          <div key={id} style={{position: 'relative', aspectRatio: '3/4', border: '1px solid #eee', backgroundColor: '#fafafa', overflow: 'hidden'}}>
            {/* 直接使用後端 API 作為圖片來源 */}
            <img 
              src={`http://localhost:5016/api/fileassets/${id}/preview`} 
              alt="Asset" 
              style={{width: '100%', height: '100%', objectFit: 'cover'}} 
              onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=Error'; }}
            />
            <button 
              type="button"
              onClick={() => removeImage(id)}
              style={{position: 'absolute', top: '4px', right: '4px', backgroundColor: 'rgba(0,0,0,0.5)', color: 'white', borderRadius: '50%', padding: '2px'}}
            >
              <X size={12} />
            </button>
            {index === 0 && (
              <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(26,26,26,0.8)', color: 'white', fontSize: '0.6rem', textAlign: 'center', padding: '2px 0'}}>
                主圖
              </div>
            )}
          </div>
        ))}
        
        <div 
          onClick={() => !isUploading && fileInputRef.current?.click()}
          style={{
            aspectRatio: '3/4', border: '1px dashed #ddd', borderRadius: '2px', 
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            cursor: isUploading ? 'not-allowed' : 'pointer', color: '#aaa', backgroundColor: '#fcfcfc', transition: 'all 0.2s'
          }}
        >
          {isUploading ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
          <span style={{fontSize: '0.7rem', marginTop: '4px'}}>{isUploading ? '上傳中...' : '新增圖片'}</span>
        </div>
      </div>
      
      <input 
        type="file" 
        multiple 
        ref={fileInputRef} 
        hidden 
        accept="image/*" 
        onChange={handleFileChange} 
      />
    </div>
  );
};

export default MultiImageUpload;

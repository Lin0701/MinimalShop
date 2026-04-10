import React, { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { fileAssetsApi } from '../api/api';

interface ImageUploadProps {
  assetId?: string;
  onChange: (id: string) => void;
  label?: string;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ assetId, onChange, label }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('檔案太大了 (限制 2MB 以內)');
        return;
      }

      setIsUploading(true);
      try {
        const res = await fileAssetsApi.upload(file);
        onChange(res.data.id);
        toast.success('圖片已上傳');
      } catch (error) {
        toast.error('圖片上傳失敗');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const clearImage = () => {
    onChange('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const previewUrl = assetId ? `http://localhost:5016/api/fileassets/${assetId}/preview` : null;

  return (
    <div className="image-upload-container">
      {label && <label style={{fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--color-text-light)', marginBottom: '0.5rem', display: 'block'}}>{label}</label>}
      
      <div 
        onClick={() => !isUploading && fileInputRef.current?.click()}
        style={{
          border: '1px dashed #ddd',
          borderRadius: '4px',
          padding: '1rem',
          textAlign: 'center',
          cursor: isUploading ? 'not-allowed' : 'pointer',
          backgroundColor: assetId ? 'transparent' : '#fafafa',
          transition: 'all 0.2s',
          minHeight: '120px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative'
        }}
      >
        {isUploading ? (
          <div style={{color: '#aaa'}}>
            <Loader2 size={24} className="animate-spin" style={{marginBottom: '0.5rem'}} />
            <p style={{fontSize: '0.8rem'}}>上傳中...</p>
          </div>
        ) : assetId ? (
          <>
            <img src={previewUrl!} alt="Preview" style={{maxWidth: '100%', maxHeight: '200px', objectFit: 'contain'}} />
            <button 
              type="button"
              onClick={(e) => { e.stopPropagation(); clearImage(); }}
              style={{
                position: 'absolute', top: '5px', right: '5px', 
                backgroundColor: 'rgba(0,0,0,0.5)', color: 'white', 
                borderRadius: '50%', width: '24px', height: '24px', 
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              <X size={14} />
            </button>
          </>
        ) : (
          <div style={{color: '#aaa'}}>
            <Upload size={24} style={{marginBottom: '0.5rem'}} />
            <p style={{fontSize: '0.8rem'}}>點擊或拖放圖片至此</p>
            <p style={{fontSize: '0.7rem', marginTop: '4px'}}>JPG, PNG 或 WebP (Max 2MB)</p>
          </div>
        )}
      </div>
      <input 
        type="file" 
        ref={fileInputRef} 
        hidden 
        accept="image/*" 
        onChange={handleFileChange} 
      />
    </div>
  );
};

export default ImageUpload;

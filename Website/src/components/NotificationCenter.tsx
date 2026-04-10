import React, { useState } from 'react';
import { useProductStore } from '../store/useProductStore';
import { useAuthStore } from '../store/useAuthStore';
import { Bell, CheckCheck, Megaphone, AlertCircle, Calendar, ChevronLeft, ExternalLink, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Announcement } from '../types';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ isOpen, onClose }) => {
  const { announcements } = useProductStore();
  const { currentUser, notificationStatuses, updateNotificationStatus, markAllNotificationsAsRead } = useAuthStore();
  const [selectedAnn, setSelectedAnn] = useState<Announcement | null>(null);

  // 取得當前有效的個人通知 (scope: private)
  const privateAnns = announcements
    .filter(a => {
      const now = new Date();
      const start = new Date(a.startDate);
      const end = a.endDate ? new Date(a.endDate) : new Date('2099-12-31');
      const isTarget = a.targetUserId === 'all' || a.targetUserId === currentUser?.id;
      
      // 檢查關聯表中的刪除狀態
      const status = notificationStatuses.find(ns => ns.userId === currentUser?.id && ns.announcementId === a.id);
      const isDeleted = status?.isDeleted || false;
      
      return a.isActive && a.scope === 'private' && isTarget && !isDeleted && now >= start && now <= end;
    })
    .sort((a, b) => b.priority - a.priority);

  const unreadCount = privateAnns.filter(a => {
    const status = notificationStatuses.find(ns => ns.userId === currentUser?.id && ns.announcementId === a.id);
    return !status?.isRead;
  }).length;

  if (!currentUser) return null;

  const handleOpenDetail = (ann: Announcement) => {
    setSelectedAnn(ann);
    updateNotificationStatus(ann.id, { isRead: true });
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    updateNotificationStatus(id, { isDeleted: true });
    if (selectedAnn?.id === id) setSelectedAnn(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
            style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.2)', zIndex: 2000}}
          />
          
          <motion.div 
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0, width: '400px', maxWidth: '100%',
              backgroundColor: 'white', zIndex: 2001, boxShadow: '-10px 0 30px rgba(0,0,0,0.05)',
              display: 'flex', flexDirection: 'column'
            }}
          >
            {/* Header */}
            <header style={{padding: '1.5rem', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              {selectedAnn ? (
                <button onClick={() => setSelectedAnn(null)} style={{background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.9rem', color: '#666'}}>
                  <ChevronLeft size={18} /> 返回列表
                </button>
              ) : (
                <>
                  <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                    <Bell size={20} />
                    <h2 style={{fontSize: '1.1rem', fontWeight: 'bold'}}>通知中心</h2>
                    {unreadCount > 0 && (
                      <span style={{backgroundColor: '#0056b3', color: 'white', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '10px'}}>
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button 
                      onClick={() => markAllNotificationsAsRead(privateAnns.map(a => a.id))}
                      style={{fontSize: '0.75rem', color: '#888', display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', cursor: 'pointer'}}
                    >
                      <CheckCheck size={14} /> 全部已讀
                    </button>
                  )}
                </>
              )}
            </header>

            {/* Content Area */}
            <div style={{flex: 1, overflowY: 'auto'}}>
              <AnimatePresence mode="wait">
                {selectedAnn ? (
                  <motion.div 
                    key="detail" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    style={{padding: '2rem', position: 'relative'}}
                  >
                    <button 
                      onClick={(e) => handleDelete(e, selectedAnn.id)}
                      style={{position: 'absolute', right: '2rem', top: '2rem', background: 'none', border: 'none', cursor: 'pointer', color: '#ccc'}}
                      title="刪除此通知"
                    >
                      <Trash2 size={18} />
                    </button>

                    <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem'}}>
                      {selectedAnn.type === 'promo' ? <Megaphone size={18} color="#d9534f" /> : (selectedAnn.type === 'alert' ? <AlertCircle size={18} color="#f0ad4e" /> : <Bell size={18} color="#888" />)}
                      <span style={{fontSize: '0.75rem', color: '#aaa', letterSpacing: '0.05em'}}>{new Date(selectedAnn.startDate).toLocaleDateString()} 發送</span>
                    </div>
                    <h1 style={{fontSize: '1.5rem', fontWeight: 'bold', lineHeight: '1.3', marginBottom: '1rem'}}>{selectedAnn.title}</h1>
                    
                    {selectedAnn.imageAssetId && (
                      <div style={{marginBottom: '1.5rem', borderRadius: '4px', overflow: 'hidden', aspectRatio: '16/9'}}>
                        <img 
                          src={`http://localhost:5016/api/fileassets/${selectedAnn.imageAssetId}/preview`} 
                          alt={selectedAnn.title} 
                          style={{width: '100%', height: '100%', objectFit: 'cover'}} 
                        />
                      </div>
                    )}

                    <div style={{lineHeight: '1.8', color: '#444', whiteSpace: 'pre-wrap', marginBottom: '2rem'}}>
                      {selectedAnn.content}
                    </div>
                    {selectedAnn.link && (
                      <button 
                        onClick={() => window.location.href = selectedAnn.link!}
                        style={{
                          width: '100%', padding: '1rem', backgroundColor: '#1a1a1a', color: 'white', border: 'none',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer'
                        }}
                      >
                        立即前往查看 <ExternalLink size={16} />
                      </button>
                    )}
                  </motion.div>
                ) : (
                  <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {privateAnns.length > 0 ? (
                      <div className="notification-list">
                        {privateAnns.map(ann => {
                          const status = notificationStatuses.find(ns => ns.userId === currentUser.id && ns.announcementId === ann.id);
                          const isRead = status?.isRead || false;
                          return (
                            <motion.div 
                              layout key={ann.id} onClick={() => handleOpenDetail(ann)}
                              style={{
                                padding: '1.5rem', borderBottom: '1px solid #f9f9f9', cursor: 'pointer',
                                position: 'relative', transition: 'background-color 0.2s',
                                backgroundColor: isRead ? 'transparent' : '#fcfcfc',
                                display: 'flex', alignItems: 'flex-start', gap: '12px'
                              }}
                            >
                              {!isRead && (
                                <div style={{position: 'absolute', left: '12px', top: '1.8rem', width: '6px', height: '6px', backgroundColor: '#0056b3', borderRadius: '50%'}} />
                              )}
                              <div style={{flex: 1, marginLeft: isRead ? '0' : '12px'}}>
                                <div style={{fontSize: '0.95rem', fontWeight: isRead ? 'normal' : 'bold', marginBottom: '6px', color: isRead ? '#666' : '#1a1a1a'}}>
                                  {ann.title}
                                </div>
                                <div style={{fontSize: '0.8rem', color: '#888', display: 'flex', alignItems: 'center', gap: '4px'}}>
                                  <Calendar size={10} /> {new Date(ann.startDate).toLocaleDateString()}
                                </div>
                              </div>
                              <button 
                                onClick={(e) => handleDelete(e, ann.id)}
                                style={{background: 'none', border: 'none', cursor: 'pointer', color: '#ddd', padding: '4px'}}
                              >
                                <Trash2 size={16} />
                              </button>
                            </motion.div>
                          );
                        })}
                      </div>
                    ) : (
                      <div style={{textAlign: 'center', padding: '5rem 2rem', color: '#ccc'}}>
                        <Bell size={40} style={{marginBottom: '1rem', opacity: 0.5}} />
                        <p>目前沒有個人通知</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            {!selectedAnn && (
              <footer style={{padding: '1.25rem', borderTop: '1px solid #f0f0f0'}}>
                <button 
                  onClick={onClose}
                  style={{width: '100%', padding: '0.75rem', backgroundColor: '#f5f5f5', color: '#666', border: 'none', fontSize: '0.85rem', cursor: 'pointer'}}
                >
                  關閉
                </button>
              </footer>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NotificationCenter;

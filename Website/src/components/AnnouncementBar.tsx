import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProductStore } from '../store/useProductStore';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, Megaphone, Bell, AlertCircle } from 'lucide-react';

const AnnouncementBar: React.FC = () => {
  const { announcements, siteConfig } = useProductStore();
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  // 1. 整合所有公告來源 (全域參數 + 個別公告)
  const allMessages = useMemo(() => {
    const list = [];
    
    // A. 來自全域設定的營運公告
    if (siteConfig.announcement) {
      list.push({
        id: 'global-param-msg',
        content: siteConfig.announcement,
        type: 'promo',
        priority: 1000, // 最高優先權
        link: null
      });
    }

    // B. 來自公告管理的活動公告
    const activeAnns = announcements
      .filter(a => {
        const now = new Date();
        const start = new Date(a.startDate);
        const end = a.endDate ? new Date(a.endDate) : new Date('2099-12-31');
        return a.isActive && a.scope === 'global' && now >= start && now <= end;
      })
      .map(a => ({
        id: a.id,
        content: a.content,
        type: a.type,
        priority: a.priority,
        link: a.link
      }));

    return [...list, ...activeAnns].sort((a, b) => b.priority - a.priority);
  }, [siteConfig.announcement, announcements]);

  // 2. 自動輪播計時器
  useEffect(() => {
    if (allMessages.length <= 1) return;
    
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % allMessages.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [allMessages]);

  if (allMessages.length === 0 || !isVisible) return null;

  const currentMsg = allMessages[currentIndex];

  const getStyles = (t: string) => {
    switch (t) {
      case 'alert': return { bg: '#d9534f', color: 'white' };
      default: return { bg: '#000000', color: '#ffffff' };
    }
  };

  const styles = getStyles(currentMsg.type);

  const handleAction = () => {
    if (currentMsg.link) {
      if (currentMsg.link.startsWith('http')) window.open(currentMsg.link, '_blank');
      else navigate(currentMsg.link);
    }
  };

  return (
    <div style={{
      backgroundColor: styles.bg,
      color: styles.color,
      position: 'relative',
      zIndex: 1001,
      transition: 'background-color 0.5s ease'
    }}>
      <div className="container" style={{
        height: '40px',
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        position: 'relative',
        overflow: 'hidden'
      }}>
        <AnimatePresence mode="wait">
          <motion.div 
            key={currentMsg.id}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            style={{
              display: 'flex', 
              alignItems: 'center', 
              gap: '10px', 
              fontSize: '0.8rem', 
              fontWeight: '400', 
              letterSpacing: '0.08em',
              cursor: currentMsg.link ? 'pointer' : 'default',
              padding: '0 2.5rem'
            }} 
            onClick={handleAction}
          >
            {currentMsg.type === 'promo' && <Megaphone size={14} />}
            {currentMsg.type === 'alert' && <AlertCircle size={14} />}
            {currentMsg.type === 'news' && <Bell size={14} />}
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentMsg.content}
            </span>
            {currentMsg.link && <ChevronRight size={14} />}
          </motion.div>
        </AnimatePresence>
        
        <button 
          onClick={() => setIsVisible(false)}
          style={{
            position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)',
            background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', opacity: 0.5
          }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default AnnouncementBar;

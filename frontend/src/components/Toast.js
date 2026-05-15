import React, { useEffect, useState } from 'react';
import './Toast.css';

function Toast({ message, type, onClose }) {
  const [progress, setProgress] = useState(100);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const duration = 3000;
    const interval = 30;
    const step = (interval / duration) * 100;
    const timer = setInterval(() => {
      setProgress(prev => {
        const next = prev - step;
        if (next <= 0) {
          clearInterval(timer);
          return 0;
        }
        return next;
      });
    }, interval);

    const exitTimer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(onClose, 300);
    }, duration);

    return () => {
      clearInterval(timer);
      clearTimeout(exitTimer);
    };
  }, [onClose]);

  const icons = { success: '✅', error: '❌', info: 'ℹ️', celebrate: '🎉' };

  return (
    <div className={`toast toast-${type} ${isExiting ? 'toast-exit' : ''}`} onClick={() => { setIsExiting(true); setTimeout(onClose, 300); }}>
      <span className="toast-icon">{icons[type] || 'ℹ️'}</span>
      <span className="toast-message">{message}</span>
      <div className="toast-progress">
        <div className="toast-progress-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

export default Toast;

import React from 'react';
import './Modal.css';

function ConfirmModal({ isOpen, onClose, onConfirm, title = 'Confirm', message, confirmText = 'Confirm', cancelText = 'Cancel', danger = false }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content confirm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ color: danger ? '#ef4444' : 'inherit' }}>{title}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <p className="confirm-message">{message}</p>
          <div className="confirm-actions">
            <button className="confirm-btn confirm-btn-cancel" onClick={onClose}>{cancelText}</button>
            <button 
              className={`confirm-btn ${danger ? 'confirm-btn-danger' : 'confirm-btn-ok'}`} 
              onClick={() => { onConfirm(); onClose(); }}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;

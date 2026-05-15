import React, { useState } from 'react';
import './ShortcutsModal.css';

const shortcuts = [
  { category: 'Navigation', items: [
    { keys: ['⌘', 'K'], desc: 'Focus search bar' },
    { keys: ['⌘', 'N'], desc: 'New task' },
    { keys: ['Esc'], desc: 'Close modal / sidebar / exit mode' },
  ]},
  { category: 'Task Actions', items: [
    { keys: ['Click'], desc: 'Toggle task completion' },
    { keys: ['✏️'], desc: 'Edit task' },
    { keys: ['🗑️'], desc: 'Delete task' },
  ]},
  { category: 'Bulk Mode', items: [
    { keys: ['☑️ Select'], desc: 'Enter bulk select mode' },
    { keys: ['⌘', 'A'], desc: 'Select all visible tasks' },
    { keys: ['Esc'], desc: 'Exit bulk mode' },
  ]},
  { category: 'Views', items: [
    { keys: ['Sidebar'], desc: 'Navigate to Analytics, Settings, etc.' },
    { keys: ['Focus Mode'], desc: 'Full-screen Pomodoro timer' },
  ]},
];

function ShortcutsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content shortcuts-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>⌨️ Keyboard Shortcuts</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {shortcuts.map((group, i) => (
            <div key={i} className="shortcut-group">
              <h3 className="shortcut-group-title">{group.category}</h3>
              {group.items.map((item, j) => (
                <div key={j} className="shortcut-row">
                  <span className="shortcut-desc">{item.desc}</span>
                  <div className="shortcut-keys">
                    {item.keys.map((key, k) => (
                      <kbd key={k} className="shortcut-key">{key}</kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ShortcutsModal;

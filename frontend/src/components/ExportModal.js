import React, { useState } from 'react';
import './ExportModal.css';

function ExportModal({ isOpen, onClose, tasks }) {
  const [format, setFormat] = useState('json');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const exportData = () => {
    if (format === 'json') {
      return JSON.stringify(tasks, null, 2);
    }
    // CSV
    const headers = ['Title', 'Description', 'Priority', 'Category', 'Tags', 'Due Date', 'Completed', 'Pomodoros', 'Created'];
    const rows = tasks.map(t => [
      `"${(t.title || '').replace(/"/g, '""')}"`,
      `"${(t.description || '').replace(/"/g, '""')}"`,
      t.priority || 'medium',
      t.category || 'work',
      `"${(t.tags || []).join(', ')}"`,
      t.dueDate || '',
      t.completed ? 'Yes' : 'No',
      t.pomodoroCount || 0,
      t.createdAt || '',
    ]);
    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  };

  const data = exportData();
  const filename = `nexus-tasks-${new Date().toISOString().split('T')[0]}.${format}`;
  const mimeType = format === 'json' ? 'application/json' : 'text/csv';

  const handleDownload = () => {
    const blob = new Blob([data], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = data;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content export-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📦 Export Tasks</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="export-info">
            <p>Export <strong>{tasks.length}</strong> tasks</p>
          </div>

          <div className="export-format">
            <label>Format</label>
            <div className="format-options">
              <button
                className={`format-btn ${format === 'json' ? 'selected' : ''}`}
                onClick={() => setFormat('json')}
              >
                📄 JSON
              </button>
              <button
                className={`format-btn ${format === 'csv' ? 'selected' : ''}`}
                onClick={() => setFormat('csv')}
              >
                📊 CSV
              </button>
            </div>
          </div>

          <div className="export-preview">
            <label>Preview</label>
            <pre className="export-code">{data.slice(0, 500)}{data.length > 500 ? '\n...' : ''}</pre>
          </div>

          <div className="export-actions">
            <button className="export-btn export-btn-download" onClick={handleDownload}>
              💾 Download {format.toUpperCase()}
            </button>
            <button className="export-btn export-btn-copy" onClick={handleCopy}>
              {copied ? '✅ Copied!' : '📋 Copy to Clipboard'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExportModal;

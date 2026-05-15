import React, { useState, useEffect } from 'react';
import { templatesAPI } from '../services/api';
import { storage } from '../services/storage';
import './TaskTemplates.css';

const BUILT_IN_TEMPLATES = [
  { name: 'Bug Report', title: '🐛 Bug: ', description: 'Describe the bug and steps to reproduce', priority: 'high', category: 'work', tags: ['bug'], subtasks: [{ title: 'Reproduce the issue' }, { title: 'Identify root cause' }, { title: 'Implement fix' }, { title: 'Test & verify' }] },
  { name: 'Feature Request', title: '✨ Feature: ', description: 'Describe the feature and its value', priority: 'medium', category: 'work', tags: ['feature'], subtasks: [{ title: 'Define requirements' }, { title: 'Design solution' }, { title: 'Implement' }, { title: 'Review & merge' }] },
  { name: 'Daily Standup', title: '📋 Standup', description: 'Daily standup notes', priority: 'low', category: 'work', tags: ['meeting'], subtasks: [{ title: 'What did I do yesterday?' }, { title: 'What will I do today?' }, { title: 'Any blockers?' }] },
  { name: 'Workout Plan', title: '💪 Workout', description: 'Exercise routine', priority: 'medium', category: 'health', tags: ['fitness'], subtasks: [{ title: 'Warm up' }, { title: 'Main workout' }, { title: 'Cool down' }] },
  { name: 'Study Session', title: '📚 Study: ', description: 'Learning goals for this session', priority: 'medium', category: 'learning', tags: ['study'], subtasks: [{ title: 'Review previous material' }, { title: 'Study new content' }, { title: 'Practice exercises' }] },
];

function TaskTemplates({ onApply, onClose, currentTask }) {
  const [templates, setTemplates] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = () => {
    try {
      const stored = localStorage.getItem('nexus_templates');
      if (stored) {
        setTemplates(JSON.parse(stored));
      } else {
        // Seed with built-in templates
        setTemplates(BUILT_IN_TEMPLATES.map((t, i) => ({ _id: 'builtin_' + i, ...t, isBuiltIn: true })));
      }
    } catch { /* ignore */ }
  };

  const saveTemplates = (updated) => {
    setTemplates(updated);
    try {
      localStorage.setItem('nexus_templates', JSON.stringify(updated));
    } catch { /* ignore */ }
  };

  const handleApply = (template) => {
    onApply({
      title: template.title || '',
      description: template.description || '',
      priority: template.priority || 'medium',
      category: template.category || 'work',
      tags: template.tags || [],
      subtasks: template.subtasks || [],
    });
    onClose && onClose();
  };

  const handleCreateFromTask = () => {
    if (!newName.trim() || !currentTask) return;
    const newTemplate = {
      _id: 'custom_' + Date.now(),
      name: newName.trim(),
      title: currentTask.title || '',
      description: currentTask.description || '',
      priority: currentTask.priority || 'medium',
      category: currentTask.category || 'work',
      tags: currentTask.tags || [],
      subtasks: (currentTask.subtasks || []).map(s => ({ title: s.title })),
    };
    const updated = [...templates, newTemplate];
    saveTemplates(updated);
    setNewName('');
    setShowCreate(false);
  };

  const handleDelete = (id) => {
    saveTemplates(templates.filter(t => t._id !== id));
  };

  return (
    <div className="templates-view">
      <div className="templates-header">
        <button className="bulk-mode-btn active" onClick={onClose}>← Back</button>
      </div>

      <div className="templates-create">
        {currentTask && (
          <button className="template-create-btn" onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? '✕ Cancel' : '💾 Save Current Task as Template'}
          </button>
        )}
        {showCreate && (
          <div className="template-create-form">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Template name..."
              onKeyDown={(e) => e.key === 'Enter' && handleCreateFromTask()}
            />
            <button className="template-save-btn" onClick={handleCreateFromTask} disabled={!newName.trim()}>
              Save
            </button>
          </div>
        )}
      </div>

      <div className="templates-grid">
        {templates.map(template => (
          <div key={template._id} className="template-card">
            <div className="template-card-header">
              <span className="template-name">{template.name}</span>
              {!template.isBuiltIn && (
                <button className="template-delete" onClick={() => handleDelete(template._id)} title="Delete">×</button>
              )}
            </div>
            <div className="template-preview">
              <span className="template-preview-title">{template.title || '(No title)'}</span>
              {template.description && <span className="template-preview-desc">{template.description}</span>}
              <div className="template-preview-meta">
                <span className="template-preview-priority" style={{ color: template.priority === 'high' ? '#ef4444' : template.priority === 'medium' ? '#fbbf24' : '#4ade80' }}>
                  {template.priority === 'high' ? '🔴' : template.priority === 'medium' ? '🟡' : '🟢'} {template.priority}
                </span>
                <span className="template-preview-category">{template.category}</span>
                {template.subtasks && template.subtasks.length > 0 && (
                  <span className="template-preview-subtasks">📋 {template.subtasks.length} subtasks</span>
                )}
              </div>
              {template.tags && template.tags.length > 0 && (
                <div className="template-preview-tags">
                  {template.tags.map(tag => <span key={tag} className="template-tag">#{tag}</span>)}
                </div>
              )}
            </div>
            <button className="template-apply-btn" onClick={() => handleApply(template)}>
              ⚡ Apply Template
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TaskTemplates;

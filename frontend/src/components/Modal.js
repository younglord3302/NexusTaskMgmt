import React, { useState } from 'react';
import TaskComments from './TaskComments';
import './Modal.css';
import useMagnetic from '../hooks/useMagnetic';

const TAG_SUGGESTIONS = ['urgent', 'review', 'meeting', 'bug', 'feature', 'design', 'research', 'documentation'];

function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function EditTaskModal({ task, isOpen, onClose, onSave, priorityConfig, categoryConfig }) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [notes, setNotes] = useState(task?.notes || '');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [category, setCategory] = useState(task?.category || 'work');
  const [dueDate, setDueDate] = useState(task?.dueDate || '');
  const [tags, setTags] = useState(task?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [subtasks, setSubtasks] = useState(task?.subtasks || []);
  const [newSubtask, setNewSubtask] = useState('');
  const [recurring, setRecurring] = useState(task?.recurring || 'none');
  const [status, setStatus] = useState(task?.status || 'todo');
  const [activeTab, setActiveTab] = useState('details');

  // Magnetic effect on Save button
  const [saveBtnRef, saveBtnTransform] = useMagnetic(0.2);

  React.useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setNotes(task.notes || '');
      setPriority(task.priority || 'medium');
      setCategory(task.category || 'work');
      setDueDate(task.dueDate || '');
      setTags(task.tags || []);
      setSubtasks(task.subtasks || []);
      setRecurring(task.recurring || 'none');
      setStatus(task.status || 'todo');
      setTagInput('');
      setNewSubtask('');
    }
  }, [task]);

  const addTag = (tag) => {
    const t = tag.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
    }
    setTagInput('');
  };

  const removeTag = (tag) => {
    setTags(tags.filter(t => t !== tag));
  };

  const addSubtask = () => {
    if (!newSubtask.trim()) return;
    setSubtasks([...subtasks, { title: newSubtask.trim(), completed: false }]);
    setNewSubtask('');
  };

  const removeSubtask = (index) => {
    setSubtasks(subtasks.filter((_, i) => i !== index));
  };

  const toggleSubtask = (index) => {
    setSubtasks(subtasks.map((s, i) => i === index ? { ...s, completed: !s.completed } : s));
  };

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({ ...task, title, description, notes, priority, category, dueDate, tags, subtasks, recurring, status });
    onClose();
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="✏️ Edit Task">
      <div className="edit-form">
        <div className="form-field">
          <label>Task Name</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs to be done?" />
        </div>

        <div className="form-field">
          <label>Description <span className="optional-tag">(optional)</span></label>
          <textarea
            className="form-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a short description..."
            rows={2}
            maxLength={1000}
          />
          <span className="char-count">{description.length}/1000</span>
        </div>

        <div className="form-field">
          <label>Notes <span className="optional-tag">(markdown supported)</span></label>
          <textarea
            className="form-textarea notes-textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Detailed notes, links, markdown..."
            rows={3}
            maxLength={5000}
          />
          <span className="char-count">{notes.length}/5000</span>
        </div>

        <div className="form-field">
          <label>Priority</label>
          <div className="option-chips">
            {Object.entries(priorityConfig).map(([key, val]) => (
              <button key={key} className={`chip ${priority === key ? 'selected' : ''}`}
                style={{ borderColor: priority === key ? val.color : 'transparent', background: priority === key ? val.bg : 'rgba(255,255,255,0.03)' }}
                onClick={() => setPriority(key)}>
                {val.icon} {val.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label>Category</label>
          <div className="option-chips">
            {Object.entries(categoryConfig).map(([key, val]) => (
              <button key={key} className={`chip ${category === key ? 'selected' : ''}`}
                onClick={() => setCategory(key)}>
                {val.icon} {val.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label>Due Date</label>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>

        <div className="form-field">
          <label>Recurring</label>
          <div className="option-chips">
            {['none', 'daily', 'weekly', 'monthly'].map((r) => (
              <button key={r} className={`chip ${recurring === r ? 'selected' : ''}`}
                onClick={() => setRecurring(r)}>
                {r === 'none' ? '🔄 None' : r === 'daily' ? '📅 Daily' : r === 'weekly' ? '📆 Weekly' : '🗓️ Monthly'}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label>Status</label>
          <div className="option-chips">
            {[
              { id: 'todo', label: '📋 To Do' },
              { id: 'in_progress', label: '🔨 In Progress' },
              { id: 'in_review', label: '👀 In Review' },
              { id: 'done', label: '✅ Done' },
            ].map((s) => (
              <button key={s.id} className={`chip ${status === s.id ? 'selected' : ''}`}
                onClick={() => setStatus(s.id)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div className="form-field">
          <label>Tags</label>
          <div className="tags-input-wrapper">
            {tags.map((tag) => (
              <span key={tag} className="tag-chip">
                #{tag}
                <button className="tag-remove" onClick={() => removeTag(tag)}>×</button>
              </span>
            ))}
            <input
              type="text"
              className="tag-input"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="Type & press Enter..."
            />
          </div>
          <div className="tag-suggestions">
            {TAG_SUGGESTIONS.filter(s => !tags.includes(s)).slice(0, 5).map((s) => (
              <button key={s} className="tag-suggestion" onClick={() => addTag(s)}>#{s}</button>
            ))}
          </div>
        </div>

        {/* Subtasks */}
        <div className="form-field">
          <label>Sub-tasks / Checklist</label>
          <div className="subtasks-list">
            {subtasks.map((sub, i) => (
              <div key={i} className={`subtask-item ${sub.completed ? 'completed' : ''}`}>
                <input
                  type="checkbox"
                  checked={sub.completed}
                  onChange={() => toggleSubtask(i)}
                />
                <span className="subtask-title">{sub.title}</span>
                <button className="subtask-remove" onClick={() => removeSubtask(i)}>×</button>
              </div>
            ))}
          </div>
          <div className="subtask-add">
            <input
              type="text"
              value={newSubtask}
              onChange={(e) => setNewSubtask(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addSubtask()}
              placeholder="Add a sub-task..."
            />
            <button className="subtask-add-btn" onClick={addSubtask}>+</button>
          </div>
        </div>

        {/* Comments (only show when editing existing task) */}
        {task?._id && !task._id.toString().startsWith('temp_') && (
          <div className="form-field">
            <TaskComments task={task} onUpdate={(updated) => {
              // Merge comments back into task for save
              setTaskInState && setTaskInState(updated);
            }} />
          </div>
        )}

        <button
          ref={saveBtnRef}
          className="save-btn"
          onClick={handleSave}
          style={{ transform: saveBtnTransform }}
        >
          <span className="save-btn-magnet" ref={saveBtnRef}>💾 Save Changes</span>
        </button>
      </div>
    </Modal>
  );
}

export { Modal, EditTaskModal };

import React, { useState, useEffect, useCallback } from 'react';
import { taskAPI } from '../services/api';
import { priorityConfig } from './TaskCard';
import './KanbanBoard.css';

const COLUMNS = [
  { id: 'todo', label: 'To Do', icon: '📋', color: '#7850ff' },
  { id: 'in_progress', label: 'In Progress', icon: '🔨', color: '#fbbf24' },
  { id: 'in_review', label: 'In Review', icon: '👀', color: '#3b82f6' },
  { id: 'done', label: 'Done', icon: '✅', color: '#4ade80' },
];

function KanbanCard({ task, onToggle, onDelete, onEdit, onDragStart, onDragOver, onDrop }) {
  const priority = priorityConfig[task.priority] || priorityConfig.medium;
  const [isExiting, setIsExiting] = useState(false);

  const handleDelete = () => {
    setIsExiting(true);
    setTimeout(() => onDelete(task._id), 300);
  };

  return (
    <div
      className={`kanban-card ${task.completed ? 'completed' : ''} ${isExiting ? 'exiting' : ''}`}
      draggable
      onDragStart={(e) => onDragStart && onDragStart(e, task)}
      onDragOver={(e) => onDragOver && onDragOver(e)}
      onDrop={(e) => onDrop && onDrop(e, task)}
    >
      <div className="kanban-card-header">
        <span className="kanban-card-title">{task.title}</span>
        <span className="kanban-priority-dot" style={{ background: priority.color }} />
      </div>
      {task.description && (
        <p className="kanban-card-desc">{task.description.slice(0, 80)}{task.description.length > 80 ? '...' : ''}</p>
      )}
      <div className="kanban-card-footer">
        <div className="kanban-card-tags">
          {task.tags && task.tags.slice(0, 2).map(tag => (
            <span key={tag} className="kanban-tag">#{tag}</span>
          ))}
          {task.subtasks && task.subtasks.length > 0 && (
            <span className="kanban-subtask-count">📋 {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}</span>
          )}
        </div>
        <div className="kanban-card-actions">
          <button className="kanban-action-btn" onClick={(e) => { e.stopPropagation(); onEdit(task); }} title="Edit">✏️</button>
          <button className="kanban-action-btn" onClick={(e) => { e.stopPropagation(); handleDelete(); }} title="Delete">🗑️</button>
        </div>
      </div>
    </div>
  );
}

function KanbanColumn({ column, tasks, onToggle, onDelete, onEdit, onDragStart, onDragOver, onDrop, draggedTask, onDragEnter }) {
  const [dragOver, setDragOver] = useState(false);

  return (
    <div
      className={`kanban-column ${dragOver ? 'drag-over' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); onDragEnter && onDragEnter(); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); onDrop && onDrop(e, column.id); }}
    >
      <div className="kanban-column-header" style={{ borderColor: column.color }}>
        <div className="kanban-column-title">
          <span className="kanban-column-icon">{column.icon}</span>
          <span className="kanban-column-label">{column.label}</span>
        </div>
        <span className="kanban-column-count" style={{ background: column.color }}>{tasks.length}</span>
      </div>
      <div className="kanban-column-cards">
        {tasks.map(task => (
          <KanbanCard
            key={task._id}
            task={task}
            onToggle={onToggle}
            onDelete={onDelete}
            onEdit={onEdit}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDrop={onDrop}
          />
        ))}
        {tasks.length === 0 && (
          <div className="kanban-empty">
            <span className="kanban-empty-icon">{column.icon}</span>
            <span className="kanban-empty-text">Drop tasks here</span>
          </div>
        )}
      </div>
    </div>
  );
}

function KanbanBoard({ tasks, onToggle, onDelete, onEdit, onStatusUpdate }) {
  const [draggedTask, setDraggedTask] = useState(null);

  const handleDragStart = useCallback((e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task._id);
  }, []);

  const handleDrop = useCallback(async (e, status) => {
    e.preventDefault();
    if (!draggedTask || draggedTask.status === status) {
      setDraggedTask(null);
      return;
    }
    try {
      await taskAPI.updateStatus(draggedTask._id, status);
      onStatusUpdate(draggedTask._id, status);
    } catch (err) {
      onStatusUpdate(draggedTask._id, status);
    }
    setDraggedTask(null);
  }, [draggedTask, onStatusUpdate]);

  return (
    <div className="kanban-board">
      <div className="kanban-columns">
        {COLUMNS.map(col => (
          <KanbanColumn
            key={col.id}
            column={col}
            tasks={tasks.filter(t => (t.status || 'todo') === col.id && !t.completed)}
            onToggle={onToggle}
            onDelete={onDelete}
            onEdit={onEdit}
            onDragStart={handleDragStart}
            onDrop={handleDrop}
            draggedTask={draggedTask}
          />
        ))}
      </div>
    </div>
  );
}

export default KanbanBoard;

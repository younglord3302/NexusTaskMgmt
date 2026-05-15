import React, { useState, useEffect, useRef } from 'react';
import PomodoroTimer from './PomodoroTimer';
import './TaskCard.css';

const priorityConfig = {
  high: { label: 'High', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', icon: '🔴' },
  medium: { label: 'Med', color: '#fbbf24', bg: 'rgba(251, 191, 36, 0.1)', icon: '🟡' },
  low: { label: 'Low', color: '#4ade80', bg: 'rgba(74, 222, 128, 0.1)', icon: '🟢' },
};

const categoryConfig = {
  work: { label: 'Work', icon: '💼' },
  personal: { label: 'Personal', icon: '🏠' },
  learning: { label: 'Learning', icon: '📚' },
  health: { label: 'Health', icon: '💪' },
  other: { label: 'Other', icon: '📌' },
};

const RECURRING_LABELS = {
  daily: '📅 Daily',
  weekly: '📆 Weekly',
  monthly: '🗓️ Monthly',
};

function formatDueDate(dateStr) {
  if (!dateStr) return null;
  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.ceil((date - today) / (1000 * 60 * 60 * 24));
  if (diff < 0) return { text: 'Overdue', color: '#ef4444', icon: '⚠️' };
  if (diff === 0) return { text: 'Today', color: '#fbbf24', icon: '📅' };
  if (diff === 1) return { text: 'Tomorrow', color: '#fbbf24', icon: '📅' };
  if (diff <= 7) return { text: `${diff} days`, color: '#4ade80', icon: '📅' };
  return { text: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), color: 'rgba(255,255,255,0.3)', icon: '📅' };
}

function ConfettiBurst({ trigger }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    if (!trigger) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = 200;
    canvas.height = 200;
    const particles = [];
    const colors = ['#7850ff', '#ff64b4', '#4ade80', '#fbbf24', '#3b82f6', '#ef4444'];
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: 100, y: 100,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8 - 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 4 + 2,
        life: 1,
        decay: 0.02 + Math.random() * 0.02,
      });
    }
    let animId;
    const animate = () => {
      ctx.clearRect(0, 0, 200, 200);
      let alive = false;
      particles.forEach(p => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.life -= p.decay;
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      });
      ctx.globalAlpha = 1;
      if (alive) animId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animId);
  }, [trigger]);
  return <canvas ref={canvasRef} className="confetti-canvas" style={{ position: 'absolute', top: 0, left: 0, width: 200, height: 200, pointerEvents: 'none', zIndex: 10 }} />;
}

function TaskCard({ task, onToggle, onDelete, onEdit, index, isSelected, onSelect, bulkMode, onPomodoroComplete, onDragStart, onDragOver, onDrop, onToggleSubtask }) {
  const priority = priorityConfig[task.priority] || priorityConfig.medium;
  const category = categoryConfig[task.category] || categoryConfig.other;
  const dueInfo = formatDueDate(task.dueDate);
  const [isVisible, setIsVisible] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [wasCompleted, setWasCompleted] = useState(task.completed);
  const [showDescription, setShowDescription] = useState(false);
  const [showSubtasks, setShowSubtasks] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), index * 50);
    return () => clearTimeout(timer);
  }, [index]);

  useEffect(() => {
    if (task.completed && !wasCompleted) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 600);
    }
    setWasCompleted(task.completed);
  }, [task.completed, wasCompleted]);

  const handleDelete = () => {
    onDelete(task._id);
  };

  const hasDescription = task.description && task.description.trim().length > 0;
  const hasNotes = task.notes && task.notes.trim().length > 0;
  const hasSubtasks = task.subtasks && task.subtasks.length > 0;
  const completedSubtasks = hasSubtasks ? task.subtasks.filter(s => s.completed).length : 0;
  const hasTags = task.tags && task.tags.length > 0;
  const isRecurring = task.recurring && task.recurring !== 'none';

  return (
    <li
      className={`task-card-item ${task.completed ? 'completed' : ''} ${isVisible ? 'visible' : ''} ${isSelected ? 'selected' : ''} ${bulkMode ? 'bulk-mode' : ''}`}
      style={{ animationDelay: `${index * 50}ms` }}
      draggable={!bulkMode}
      onDragStart={(e) => onDragStart && onDragStart(e, index)}
      onDragOver={(e) => onDragOver && onDragOver(e, index)}
      onDrop={(e) => onDrop && onDrop(e, index)}
    >
      {showConfetti && <ConfettiBurst trigger={showConfetti} />}
      <div className="card-main">
        <div className="card-left" onClick={() => bulkMode ? onSelect(task._id) : onToggle(task._id)}>
          {bulkMode ? (
            <div className="bulk-checkbox">
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onSelect(task._id)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          ) : (
            <div className="custom-checkbox">
              <div className="checkbox-inner">{task.completed ? '✓' : ''}</div>
            </div>
          )}
          <div className="card-content">
            <span className="card-title">{task.title}</span>
            <div className="card-meta">
              <span className="badge category-badge">{category.icon} {category.label}</span>
              <span className="badge priority-badge" style={{ color: priority.color, background: priority.bg }}>
                {priority.icon} {priority.label}
              </span>
              {dueInfo && (
                <span className="badge due-badge" style={{ color: dueInfo.color, background: dueInfo.color === '#ef4444' ? 'rgba(239,68,68,0.1)' : undefined }}>
                  {dueInfo.icon} {dueInfo.text}
                </span>
              )}
              {isRecurring && (
                <span className="badge recurring-badge">
                  {RECURRING_LABELS[task.recurring]}
                </span>
              )}
              {hasDescription && (
                <button
                  className="badge desc-toggle"
                  onClick={(e) => { e.stopPropagation(); setShowDescription(!showDescription); }}
                  title="Toggle description"
                >
                  {showDescription ? '📝 Hide' : '📝 Note'}
                </button>
              )}
              {hasSubtasks && (
                <button
                  className="badge desc-toggle"
                  onClick={(e) => { e.stopPropagation(); setShowSubtasks(!showSubtasks); }}
                  title="Toggle subtasks"
                >
                  {showSubtasks ? '📋 Hide' : `📋 ${completedSubtasks}/${task.subtasks.length}`}
                </button>
              )}
            </div>

            {/* Tags */}
            {hasTags && (
              <div className="card-tags">
                {task.tags.map((tag) => (
                  <span key={tag} className="card-tag">#{tag}</span>
                ))}
              </div>
            )}

            {/* Description */}
            {hasDescription && showDescription && !task.completed && (
              <div className="card-description">
                {task.description}
              </div>
            )}

            {/* Subtasks */}
            {hasSubtasks && showSubtasks && !task.completed && (
              <div className="card-subtasks">
                {task.subtasks.map((sub, i) => (
                  <div key={i} className={`card-subtask ${sub.completed ? 'completed' : ''}`}>
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={(e) => { e.stopPropagation(); onToggleSubtask && onToggleSubtask(task._id, sub._id || i); }}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <span>{sub.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card-right">
          {/* Drag handle */}
          {!bulkMode && (
            <div className="drag-handle" title="Drag to reorder">⠿</div>
          )}
          {!bulkMode && !task.completed && (
            <PomodoroTimer
              taskId={task._id}
              pomodoroCount={task.pomodoroCount || 0}
              onComplete={onPomodoroComplete}
            />
          )}
          <div className="card-actions">
            <button className="action-btn edit-btn" aria-label="Edit task" onClick={(e) => { e.stopPropagation(); onEdit(task); }} title="Edit">✏️</button>
            <button className="action-btn delete-btn" aria-label="Delete task" onClick={(e) => { e.stopPropagation(); handleDelete(); }} title="Delete">🗑️</button>
          </div>
        </div>
      </div>
    </li>
  );
}

export { priorityConfig, categoryConfig };
export default React.memo(TaskCard);

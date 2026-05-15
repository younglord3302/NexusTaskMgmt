import React from 'react';
import './PriorityMatrix.css';

function PriorityMatrix({ tasks, onEdit }) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const twoDaysMs = 2 * 24 * 60 * 60 * 1000;

  const isUrgent = (task) => {
    if (!task.dueDate) return false;
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    const diff = due - now;
    return diff >= 0 && diff <= twoDaysMs;
  };

  const isImportant = (task) => task.priority === 'high';

  const q1 = tasks.filter((t) => isImportant(t) && isUrgent(t)); // Important & Urgent
  const q2 = tasks.filter((t) => isImportant(t) && !isUrgent(t)); // Important & Not Urgent
  const q3 = tasks.filter((t) => !isImportant(t) && isUrgent(t)); // Not Important & Urgent
  const q4 = tasks.filter((t) => !isImportant(t) && !isUrgent(t)); // Not Important & Not Urgent

  const quadrants = [
    { id: 'q1', title: 'Important & Urgent', icon: '🔥', tasks: q1, accent: '#ef4444' },
    { id: 'q2', title: 'Important & Not Urgent', icon: '🎯', tasks: q2, accent: '#7850ff' },
    { id: 'q3', title: 'Not Important & Urgent', icon: '⚠️', tasks: q3, accent: '#fbbf24' },
    { id: 'q4', title: 'Not Important & Not Urgent', icon: '🌱', tasks: q4, accent: '#4ade80' },
  ];

  return (
    <div className="priority-matrix">
      {quadrants.map((q) => (
        <div key={q.id} className="matrix-quadrant" style={{ '--accent': q.accent }}>
          <div className="quadrant-header">
            <span className="quadrant-icon">{q.icon}</span>
            <span className="quadrant-title">{q.title}</span>
            <span className="quadrant-count">{q.tasks.length}</span>
          </div>
          <div className="quadrant-tasks">
            {q.tasks.slice(0, 4).map((task) => (
              <div
                key={task._id}
                className={`quad-task ${task.completed ? 'completed' : ''}`}
                onClick={() => onEdit(task)}
              >
                <span className="quad-task-title">{task.title}</span>
                {task.completed && <span className="quad-check">✓</span>}
              </div>
            ))}
            {q.tasks.length > 4 && (
              <div className="quad-more">+{q.tasks.length - 4} more</div>
            )}
            {q.tasks.length === 0 && (
              <div className="quad-empty">No tasks</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default PriorityMatrix;

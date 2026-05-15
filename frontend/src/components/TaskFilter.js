import React from 'react';
import './TaskFilter.css';

function TaskFilter({ activeFilter, setFilter, taskCounts }) {
  const filters = [
    { key: 'all', label: 'All', icon: '📋' },
    { key: 'active', label: 'Active', icon: '🔥' },
    { key: 'done', label: 'Done', icon: '✅' },
  ];

  return (
    <div className="filter-bar">
      {filters.map(f => (
        <button
          key={f.key}
          className={`filter-btn ${activeFilter === f.key ? 'active' : ''}`}
          onClick={() => setFilter(f.key)}
        >
          <span className="filter-icon">{f.icon}</span>
          <span className="filter-label">{f.label}</span>
          <span className="filter-count">{taskCounts?.[f.key] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}

export default TaskFilter;

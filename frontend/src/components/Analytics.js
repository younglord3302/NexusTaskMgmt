import React from 'react';
import WeeklyChart from './WeeklyChart';
import { categoryConfig } from './TaskCard';

const CATEGORY_COLORS = {
  work: '#7850ff',
  personal: '#4ade80',
  learning: '#3b82f6',
  health: '#ef4444',
  other: '#fbbf24',
};

const PRIORITY_COLORS = {
  high: '#ef4444',
  medium: '#fbbf24',
  low: '#4ade80',
};

function AnalyticsView({ tasks, onBack }) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Category breakdown
  const categoryStats = {};
  Object.keys(categoryConfig).forEach(cat => {
    categoryStats[cat] = tasks.filter(t => t.category === cat).length;
  });
  const maxCategory = Math.max(...Object.values(categoryStats), 1);

  // Priority breakdown
  const priorityStats = { high: 0, medium: 0, low: 0 };
  tasks.forEach(t => {
    if (priorityStats[t.priority] !== undefined) priorityStats[t.priority]++;
  });
  const maxPriority = Math.max(...Object.values(priorityStats), 1);

  // Pie chart segments
  const categoryEntries = Object.entries(categoryStats).filter(([_, count]) => count > 0);
  let pieGradient = 'conic-gradient(';
  let currentAngle = 0;
  categoryEntries.forEach(([cat, count], i) => {
    const angle = (count / total) * 360;
    const color = CATEGORY_COLORS[cat];
    pieGradient += `${color} ${currentAngle}deg ${currentAngle + angle}deg`;
    if (i < categoryEntries.length - 1) pieGradient += ', ';
    currentAngle += angle;
  });
  pieGradient += ')';
  if (categoryEntries.length === 0) {
    pieGradient = 'rgba(255,255,255,0.05)';
  }

  // Pomodoro stats
  const totalPomodoros = tasks.reduce((sum, t) => sum + (t.pomodoroCount || 0), 0);

  // Overdue tasks
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const overdueCount = tasks.filter(t => {
    if (!t.dueDate || t.completed) return false;
    const due = new Date(t.dueDate);
    return due < today;
  }).length;

  return (
    <div className="analytics-view">
      <div className="analytics-header">
        <button className="bulk-mode-btn active" onClick={onBack}>← Back to Tasks</button>
      </div>

      <div className="analytics-grid">
        <div className="analytics-card">
          <span className="analytics-value">{total}</span>
          <span className="analytics-label">Total Tasks</span>
        </div>
        <div className="analytics-card">
          <span className="analytics-value" style={{ color: '#4ade80' }}>{completed}</span>
          <span className="analytics-label">Completed</span>
        </div>
        <div className="analytics-card">
          <span className="analytics-value" style={{ color: '#fbbf24' }}>{pending}</span>
          <span className="analytics-label">Pending</span>
        </div>
        <div className="analytics-card">
          <span className="analytics-value" style={{ color: completionRate >= 50 ? '#4ade80' : '#ef4444' }}>{completionRate}%</span>
          <span className="analytics-label">Completion</span>
        </div>
      </div>

      {overdueCount > 0 && (
        <div className="analytics-card" style={{ marginBottom: 16, borderColor: 'rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.05)' }}>
          <span className="analytics-value" style={{ color: '#ef4444' }}>{overdueCount}</span>
          <span className="analytics-label">⚠️ Overdue Tasks</span>
        </div>
      )}

      {/* Priority Breakdown */}
      <div className="chart-section">
        <div className="chart-title">Tasks by Priority</div>
        <div className="bar-chart">
          {Object.entries(priorityStats).map(([key, count]) => (
            <div key={key} className="bar-row">
              <span className="bar-label">
                {key === 'high' ? '🔴' : key === 'medium' ? '🟡' : '🟢'} {key.charAt(0).toUpperCase() + key.slice(1)}
              </span>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{
                    width: total > 0 ? `${(count / maxPriority) * 100}%` : '0%',
                    background: PRIORITY_COLORS[key],
                    opacity: count === 0 ? 0.2 : 1,
                    minWidth: count > 0 ? '24px' : '0',
                  }}
                >
                  {count > 0 && <span className="bar-count">{count}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Breakdown */}
      {categoryEntries.length > 0 && (
        <div className="chart-section">
          <div className="chart-title">Tasks by Category</div>
          <div className="pie-chart-container">
            <div className="pie-chart" style={{ background: pieGradient }} />
            <div className="pie-legend">
              {categoryEntries.map(([cat, count]) => (
                <div key={cat} className="legend-item">
                  <div className="legend-dot" style={{ background: CATEGORY_COLORS[cat] }} />
                  <span>{categoryConfig[cat].icon} {categoryConfig[cat].label}: {count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pomodoro Stats */}
      <WeeklyChart tasks={tasks} />

      <div className="chart-section">
        <div className="chart-title">Focus Stats</div>
        <div className="pomodoro-stats">
          <div className="pomodoro-stats-icon">🍅</div>
          <div className="pomodoro-stats-info">
            <span className="pomodoro-stats-count">{totalPomodoros}</span>
            <span className="pomodoro-stats-label">Total Pomodoros Completed</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsView;

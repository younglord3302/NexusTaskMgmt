import React, { useMemo } from 'react';
import './WeeklyChart.css';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function WeeklyChart({ tasks }) {
  const stats = useMemo(() => {
    const now = new Date();
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      days.push({
        date: d,
        label: DAY_NAMES[d.getDay()],
        isToday: i === 0,
        completed: 0,
        created: 0,
      });
    }

    tasks.forEach(task => {
      if (task.completed && task.updatedAt) {
        const d = new Date(task.updatedAt);
        d.setHours(0, 0, 0, 0);
        const match = days.find(day => day.date.getTime() === d.getTime());
        if (match) match.completed++;
      }
      if (task.createdAt) {
        const d = new Date(task.createdAt);
        d.setHours(0, 0, 0, 0);
        const match = days.find(day => day.date.getTime() === d.getTime());
        if (match) match.created++;
      }
    });

    const maxCompleted = Math.max(...days.map(d => d.completed), 1);
    const totalCompleted = days.reduce((s, d) => s + d.completed, 0);
    const totalCreated = days.reduce((s, d) => s + d.created, 0);
    const avgCompleted = days.length > 0 ? (totalCompleted / 7).toFixed(1) : 0;

    return { days, maxCompleted, totalCompleted, totalCreated, avgCompleted };
  }, [tasks]);

  return (
    <div className="weekly-chart">
      <div className="weekly-header">
        <h3>📈 Weekly Productivity</h3>
        <div className="weekly-summary">
          <span className="weekly-stat">
            <span className="weekly-stat-val" style={{ color: '#4ade80' }}>{stats.totalCompleted}</span>
            <span className="weekly-stat-label">completed</span>
          </span>
          <span className="weekly-stat">
            <span className="weekly-stat-val" style={{ color: '#7850ff' }}>{stats.totalCreated}</span>
            <span className="weekly-stat-label">created</span>
          </span>
          <span className="weekly-stat">
            <span className="weekly-stat-val" style={{ color: '#fbbf24' }}>{stats.avgCompleted}</span>
            <span className="weekly-stat-label">avg/day</span>
          </span>
        </div>
      </div>

      <div className="weekly-bars">
        {stats.days.map((day, i) => (
          <div key={i} className="weekly-bar-col">
            <div className="weekly-bar-stack">
              {day.created > 0 && (
                <div
                  className="weekly-bar weekly-bar-created"
                  style={{ height: `${Math.max((day.created / Math.max(stats.maxCompleted, day.created)) * 100, 8)}%` }}
                  title={`${day.created} created`}
                />
              )}
              <div
                className={`weekly-bar weekly-bar-completed ${day.completed > 0 ? 'has-value' : ''}`}
                style={{ height: `${Math.max((day.completed / stats.maxCompleted) * 100, day.completed > 0 ? 8 : 4)}%` }}
                title={`${day.completed} completed`}
              >
                {day.completed > 0 && <span className="weekly-bar-val">{day.completed}</span>}
              </div>
            </div>
            <span className={`weekly-day-label ${day.isToday ? 'today' : ''}`}>{day.label}</span>
          </div>
        ))}
      </div>

      <div className="weekly-legend">
        <span className="weekly-legend-item">
          <span className="weekly-legend-dot" style={{ background: '#4ade80' }} /> Completed
        </span>
        <span className="weekly-legend-item">
          <span className="weekly-legend-dot" style={{ background: '#7850ff' }} /> Created
        </span>
      </div>
    </div>
  );
}

export default WeeklyChart;

import React, { useState, useEffect } from 'react';
import { activityAPI } from '../services/api';
import './ActivityFeed.css';

const ACTION_ICONS = {
  created: '➕',
  updated: '✏️',
  deleted: '🗑️',
  completed: '✅',
  reopened: '🔄',
  reordered: '📋',
  commented: '💬',
  attached: '📎',
};

const ACTION_LABELS = {
  created: 'created',
  updated: 'updated',
  deleted: 'deleted',
  completed: 'completed',
  reopened: 'reopened',
  reordered: 'reordered',
  commented: 'commented on',
  attached: 'attached file to',
};

function ActivityFeed({ onTaskClick }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadActivity();
  }, []);

  const loadActivity = async () => {
    setLoading(true);
    try {
      const res = await activityAPI.getAll({ limit: 50 });
      setActivities(res.data || []);
    } catch (err) {
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = (now - d) / 1000;
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 172800) return 'Yesterday';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const groupByDate = (items) => {
    const groups = [];
    let currentGroup = null;

    items.forEach(item => {
      const d = new Date(item.createdAt);
      const now = new Date();
      let label;
      if (d.toDateString() === now.toDateString()) label = 'Today';
      else {
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        if (d.toDateString() === yesterday.toDateString()) label = 'Yesterday';
        else label = d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      }

      if (!currentGroup || currentGroup.label !== label) {
        currentGroup = { label, items: [] };
        groups.push(currentGroup);
      }
      currentGroup.items.push(item);
    });
    return groups;
  };

  const groups = groupByDate(activities);

  return (
    <div className="activity-feed-view">
      <div className="activity-header" style={{ justifyContent: 'flex-end' }}>
        <button className="activity-refresh" onClick={loadActivity} title="Refresh">↻</button>
      </div>

      {loading ? (
        <div className="activity-loading">
          <div className="activity-loader">⏳</div>
          <span>Loading activity...</span>
        </div>
      ) : activities.length === 0 ? (
        <div className="activity-empty">
          <span className="activity-empty-icon">📜</span>
          <span className="activity-empty-text">No activity yet. Start creating tasks!</span>
        </div>
      ) : (
        <div className="activity-groups">
          {groups.map((group, gi) => (
            <div key={gi} className="activity-group">
              <div className="activity-group-label">{group.label}</div>
              <div className="activity-items">
                {group.items.map((item, ii) => (
                  <div
                    key={ii}
                    className="activity-item"
                    onClick={() => item.taskId && onTaskClick && onTaskClick(item.taskId)}
                  >
                    <span className="activity-icon">{ACTION_ICONS[item.action] || '📌'}</span>
                    <div className="activity-content">
                      <span className="activity-text">
                        {ACTION_LABELS[item.action] || item.action} <strong>{item.details || 'a task'}</strong>
                      </span>
                      <span className="activity-time">{formatTime(item.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ActivityFeed;

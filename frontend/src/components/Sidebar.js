import React from 'react';
import './Sidebar.css';

function Sidebar({ isOpen, onClose, userName, stats, streak, currentView, onNavClick }) {
  const menuItems = [
    { icon: '📋', label: 'My Tasks', view: 'tasks' },
    { icon: '📌', label: 'Kanban', view: 'kanban' },
    { icon: '📅', label: 'Calendar', view: 'calendar' },
    { icon: '📊', label: 'Analytics', view: 'analytics' },
    { icon: '⏱️', label: 'Matrix', view: 'matrix' },
    { icon: '📜', label: 'Activity', view: 'activity' },
    { icon: '📑', label: 'Templates', view: 'templates' },
    { icon: '📦', label: 'Export Data', view: 'export' },
    { icon: '⌨️', label: 'Shortcuts', view: 'shortcuts' },
    { icon: '⚙️', label: 'Settings', view: 'settings' },
  ];

  return (
    <div className="sidebar-wrapper">
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <span className="brand-icon">⚡</span>
            <span className="brand-name">Nexus</span>
          </div>
          <button className="sidebar-close" onClick={onClose}>✕</button>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar">👤</div>
          <div className="profile-info">
            <span className="profile-name">{userName || 'Developer'}</span>
            <span className="profile-status">● Online</span>
          </div>
        </div>

        <div className="sidebar-stats-mini">
          <div className="mini-stat">
            <span className="mini-stat-val">{stats.total}</span>
            <span className="mini-stat-label">Tasks</span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-val" style={{ color: '#4ade80' }}>{stats.done}</span>
            <span className="mini-stat-label">Done</span>
          </div>
          <div className="mini-stat">
            <span className="mini-stat-val" style={{ color: '#fbbf24' }}>{stats.pending}</span>
            <span className="mini-stat-label">Pending</span>
          </div>
        </div>

        <div className="streak-card">
          <div className="streak-icon">🔥</div>
          <div className="streak-info">
            <span className="streak-count">{streak} day streak</span>
            <span className="streak-label">Keep it up!</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item, i) => (
            <div
              key={i}
              className={`nav-item ${currentView === item.view ? 'active' : ''}`}
              onClick={() => onNavClick && onNavClick(item.view)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {currentView === item.view && <div className="nav-indicator" />}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="pro-card">
            <div className="pro-icon">💎</div>
            <div className="pro-text">
              <span className="pro-title">Nexus v2.0</span>
              <span className="pro-desc">Full Stack MERN App</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default Sidebar;

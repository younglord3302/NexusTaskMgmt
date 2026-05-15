import React from 'react';
import './Header.css';

function Header({ userName, onMenuClick, onBack, onExit, currentView }) {
  const hour = new Date().getHours();
  let greeting = 'Good Morning';
  if (hour >= 12 && hour < 17) greeting = 'Good Afternoon';
  else if (hour >= 17 && hour < 21) greeting = 'Good Evening';
  else if (hour >= 21 || hour < 5) greeting = 'Good Night';

  const viewLabels = {
    tasks: 'My Tasks',
    kanban: 'Kanban Board',
    calendar: 'Calendar',
    analytics: 'Analytics',
    activity: 'Activity Feed',
    templates: 'Templates',
    settings: 'Settings',
  };

  const isSubPage = currentView && currentView !== 'tasks';

  return (
    <header className="header-nav">
      <div className="nav-left">
        {isSubPage && onBack ? (
          <button className="nav-back-btn" onClick={onBack} title="Go Back">
            ←
          </button>
        ) : (
          <button className="menu-btn" onClick={onMenuClick}>☰</button>
        )}
        <div className="logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">{isSubPage ? (viewLabels[currentView] || '') : 'Nexus'}</span>
        </div>
      </div>
      <div className="nav-right">
        {!isSubPage && (
          <div className="nav-greeting">
            <span className="greeting-text">{greeting}</span>
            <span className="user-name">{userName || 'Developer'}</span>
          </div>
        )}
        {isSubPage && onExit && (
          <button className="nav-exit-btn" onClick={onExit} title="Exit">
            ✕
          </button>
        )}
        {!isSubPage && (
          <div className="avatar">
            <span>👤</span>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;

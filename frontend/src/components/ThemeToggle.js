import React from 'react';
import './ThemeToggle.css';

function ThemeToggle({ isDark, onToggle }) {
  return (
    <button className="theme-toggle" onClick={onToggle} title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
      <div className="toggle-track">
        <div className="toggle-icons">
          <span className="toggle-sun">☀️</span>
          <span className="toggle-moon">🌙</span>
        </div>
        <div className="toggle-thumb" style={{ transform: isDark ? 'translateX(0)' : 'translateX(24px)' }}></div>
      </div>
    </button>
  );
}

export default ThemeToggle;

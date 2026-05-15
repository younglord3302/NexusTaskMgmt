import React, { useState, useEffect } from 'react';
import './Settings.css';

const ACCENT_PRESETS = [
  { name: 'Violet', primary: '#7850ff', secondary: '#ff64b4' },
  { name: 'Ocean', primary: '#3b82f6', secondary: '#06b6d4' },
  { name: 'Forest', primary: '#22c55e', secondary: '#84cc16' },
  { name: 'Sunset', primary: '#f97316', secondary: '#ef4444' },
  { name: 'Rose', primary: '#ec4899', secondary: '#f43f5e' },
  { name: 'Amber', primary: '#f59e0b', secondary: '#eab308' },
];

function Settings({ isDark, onBack }) {
  const [pomodoroDuration, setPomodoroDuration] = useState(() => {
    return Number(localStorage.getItem('nexus_pomodoro_duration')) || 25;
  });
  const [breakDuration, setBreakDuration] = useState(() => {
    return Number(localStorage.getItem('nexus_break_duration')) || 5;
  });
  const [accent, setAccent] = useState(() => {
    return localStorage.getItem('nexus_accent') || 'violet';
  });
  const [notifications, setNotifications] = useState(() => {
    return localStorage.getItem('nexus_notifications') === 'true';
  });
  const [autoStartBreak, setAutoStartBreak] = useState(() => {
    return localStorage.getItem('nexus_auto_break') === 'true';
  });
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('nexus_sound') !== 'false';
  });

  useEffect(() => {
    localStorage.setItem('nexus_pomodoro_duration', pomodoroDuration);
  }, [pomodoroDuration]);

  useEffect(() => {
    localStorage.setItem('nexus_break_duration', breakDuration);
  }, [breakDuration]);

  useEffect(() => {
    localStorage.setItem('nexus_accent', accent);
    const preset = ACCENT_PRESETS.find(p => p.name.toLowerCase() === accent);
    if (preset) {
      document.documentElement.style.setProperty('--accent-primary', preset.primary);
      document.documentElement.style.setProperty('--accent-secondary', preset.secondary);
    }
  }, [accent]);

  useEffect(() => {
    localStorage.setItem('nexus_notifications', notifications);
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('nexus_auto_break', autoStartBreak);
  }, [autoStartBreak]);

  useEffect(() => {
    localStorage.setItem('nexus_sound', soundEnabled);
  }, [soundEnabled]);

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        setNotifications(true);
        new Notification('Nexus Notifications Enabled', {
          body: 'You will now receive task reminders!',
          icon: '⚡',
        });
      }
    }
  };

  const handleNotificationToggle = async (val) => {
    if (val && 'Notification' in window && Notification.permission !== 'granted') {
      await requestNotificationPermission();
    } else {
      setNotifications(val);
    }
  };

  return (
    <div className="settings-view">
      <div className="settings-header">
        <button className="bulk-mode-btn active" onClick={onBack}>← Back to Tasks</button>
      </div>

      <div className="settings-sections">
        {/* Pomodoro Settings */}
        <div className="settings-section">
          <h3 className="settings-section-title">🍅 Pomodoro</h3>
          <div className="settings-row">
            <div className="settings-field">
              <label>Work Duration (minutes)</label>
              <input
                type="number"
                min="1"
                max="120"
                value={pomodoroDuration}
                onChange={(e) => setPomodoroDuration(Number(e.target.value))}
              />
            </div>
            <div className="settings-field">
              <label>Break Duration (minutes)</label>
              <input
                type="number"
                min="1"
                max="30"
                value={breakDuration}
                onChange={(e) => setBreakDuration(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="settings-toggle-row">
            <div className="toggle-info">
              <span className="toggle-label">Auto-start break</span>
              <span className="toggle-desc">Automatically start break timer after work session</span>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={autoStartBreak}
                onChange={(e) => setAutoStartBreak(e.target.checked)}
              />
              <span className="toggle-slider" />
            </label>
          </div>
          <div className="settings-toggle-row">
            <div className="toggle-info">
              <span className="toggle-label">Sound notifications</span>
              <span className="toggle-desc">Play sound when timer completes</span>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
              />
              <span className="toggle-slider" />
            </label>
          </div>
        </div>

        {/* Appearance */}
        <div className="settings-section">
          <h3 className="settings-section-title">🎨 Appearance</h3>
          <div className="settings-field">
            <label>Accent Color</label>
            <div className="accent-presets">
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  className={`accent-btn ${accent === preset.name.toLowerCase() ? 'selected' : ''}`}
                  onClick={() => setAccent(preset.name.toLowerCase())}
                  title={preset.name}
                >
                  <span
                    className="accent-dot"
                    style={{ background: `linear-gradient(135deg, ${preset.primary}, ${preset.secondary})` }}
                  />
                  <span className="accent-name">{preset.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="settings-section">
          <h3 className="settings-section-title">🔔 Notifications</h3>
          <div className="settings-toggle-row">
            <div className="toggle-info">
              <span className="toggle-label">Due date reminders</span>
              <span className="toggle-desc">Get browser notifications for upcoming deadlines</span>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => handleNotificationToggle(e.target.checked)}
              />
              <span className="toggle-slider" />
            </label>
          </div>
          {'Notification' in window && Notification.permission === 'denied' && (
            <p className="settings-notice">Notifications are blocked. Enable them in browser settings.</p>
          )}
          {!('Notification' in window) && (
            <p className="settings-notice">Browser notifications not supported.</p>
          )}
        </div>

        {/* About */}
        <div className="settings-section">
          <h3 className="settings-section-title">ℹ️ About</h3>
          <div className="about-info">
            <p><strong>Nexus Task Manager</strong> v2.0</p>
            <p>Built with MERN Stack + premium glassmorphism UI</p>
            <p className="about-tech">React 18 • Express 5 • MongoDB • Node.js</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;

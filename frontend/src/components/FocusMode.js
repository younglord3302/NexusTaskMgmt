import React, { useState } from 'react';
import './FocusMode.css';

const FOCUS_PRESETS = [
  { label: 'Pomodoro', work: 25, break: 5 },
  { label: 'Deep Work', work: 50, break: 10 },
  { label: 'Quick Sprint', work: 15, break: 3 },
  { label: 'Custom', work: 0, break: 0 },
];

function FocusMode({ isOpen, onClose, isDark }) {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [seconds, setSeconds] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [customWork, setCustomWork] = useState(25);
  const [customBreak, setCustomBreak] = useState(5);

  React.useEffect(() => {
    let interval;
    if (isRunning && seconds > 0) {
      interval = setInterval(() => setSeconds(s => s - 1), 1000);
    } else if (isRunning && seconds === 0) {
      if (isBreak) {
        // Break over, back to work
        setIsBreak(false);
        setSeconds(workMinutes * 60);
        setIsRunning(false);
      } else {
        // Work session complete
        setSessions(s => s + 1);
        setIsBreak(true);
        setSeconds(breakMinutes * 60);
        setIsRunning(false);
        // Play notification sound
        try {
          const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.frequency.value = 880;
          gain.gain.value = 0.1;
          osc.start();
          osc.stop(audioCtx.currentTime + 0.3);
        } catch (e) { /* ignore */ }
      }
    }
    return () => clearInterval(interval);
  }, [isRunning, seconds, isBreak, workMinutes, breakMinutes]);

  const selectPreset = (preset) => {
    if (preset.label === 'Custom') {
      setWorkMinutes(customWork);
      setBreakMinutes(customBreak);
      setSeconds(customWork * 60);
    } else {
      setWorkMinutes(preset.work);
      setBreakMinutes(preset.break);
      setSeconds(preset.work * 60);
    }
    setIsRunning(false);
    setIsBreak(false);
  };

  const toggle = () => setIsRunning(r => !r);
  const reset = () => {
    setIsRunning(false);
    setSeconds((isBreak ? breakMinutes : workMinutes) * 60);
  };

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const totalSeconds = (isBreak ? breakMinutes : workMinutes) * 60;
  const progress = totalSeconds > 0 ? ((totalSeconds - seconds) / totalSeconds) * 100 : 0;
  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  if (!isOpen) return null;

  return (
    <div className={`focus-mode ${isDark ? 'dark' : 'light'}`}>
      <div className="focus-bg-orb focus-orb-1" />
      <div className="focus-bg-orb focus-orb-2" />
      <div className="focus-bg-orb focus-orb-3" />

      <button className="focus-close" onClick={onClose}>✕</button>

      <div className="focus-content">
        <div className="focus-sessions">
          <span className="focus-session-count">{sessions}</span>
          <span className="focus-session-label">sessions completed</span>
        </div>

        <div className="focus-ring-container">
          <svg width="220" height="220" viewBox="0 0 220 220" className="focus-ring">
            <circle cx="110" cy="110" r="90" className="focus-ring-bg" />
            <circle
              cx="110" cy="110" r="90"
              className={`focus-ring-progress ${isBreak ? 'break' : ''}`}
              style={{ strokeDasharray: circumference, strokeDashoffset }}
            />
          </svg>
          <div className="focus-timer-display" onClick={toggle}>
            <span className="focus-time">{String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}</span>
            <span className="focus-phase">{isBreak ? '☕ Break' : '🎯 Focus'}</span>
          </div>
        </div>

        <div className="focus-controls">
          <button className="focus-btn focus-btn-toggle" onClick={toggle}>
            {isRunning ? '⏸ Pause' : '▶ Start'}
          </button>
          <button className="focus-btn focus-btn-reset" onClick={reset}>↻ Reset</button>
        </div>

        <div className="focus-presets">
          {FOCUS_PRESETS.map((preset, i) => (
            <button
              key={i}
              className="focus-preset-btn"
              onClick={() => selectPreset(preset)}
            >
              {preset.label}
              {preset.label !== 'Custom' && (
                <span className="preset-time">{preset.work}m / {preset.break}m</span>
              )}
            </button>
          ))}
        </div>

        <div className="focus-custom">
          <div className="custom-field">
            <label>Work (min)</label>
            <input
              type="number"
              min="1"
              max="120"
              value={customWork}
              onChange={(e) => { setCustomWork(Number(e.target.value)); setWorkMinutes(Number(e.target.value)); setSeconds(Number(e.target.value) * 60); }}
            />
          </div>
          <div className="custom-field">
            <label>Break (min)</label>
            <input
              type="number"
              min="1"
              max="30"
              value={customBreak}
              onChange={(e) => { setCustomBreak(Number(e.target.value)); setBreakMinutes(Number(e.target.value)); }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default FocusMode;

import React, { useState, useEffect, useRef, useCallback } from 'react';
import './PomodoroTimer.css';

const POMODORO_TIME = 25 * 60; // 25 minutes in seconds

function PomodoroTimer({ taskId, pomodoroCount, onComplete }) {
  const [seconds, setSeconds] = useState(POMODORO_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            setIsComplete(true);
            onComplete && onComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, onComplete]);

  const toggle = useCallback(() => {
    if (isComplete) {
      setSeconds(POMODORO_TIME);
      setIsComplete(false);
      setIsRunning(true);
    } else {
      setIsRunning(prev => !prev);
    }
  }, [isComplete]);

  const reset = useCallback(() => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setSeconds(POMODORO_TIME);
    setIsComplete(false);
  }, []);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const progress = ((POMODORO_TIME - seconds) / POMODORO_TIME) * 100;
  const circumference = 2 * Math.PI * 28;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className={`pomodoro-timer ${isRunning ? 'running' : ''} ${isComplete ? 'complete' : ''}`}>
      <div className="pomodoro-ring">
        <svg width="64" height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="28" className="ring-bg" />
          <circle
            cx="32" cy="32" r="28"
            className="ring-progress"
            style={{ strokeDasharray: circumference, strokeDashoffset }}
          />
        </svg>
        <div className="pomodoro-display" onClick={toggle} title="Click to start/pause">
          {isComplete ? '🎉' : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`}
        </div>
      </div>
      <div className="pomodoro-controls">
        <button className="pomo-btn pomo-toggle" onClick={toggle}>
          {isComplete ? '↻' : isRunning ? '⏸' : '▶'}
        </button>
        <button className="pomo-btn pomo-reset" onClick={reset}>⟳</button>
      </div>
      {pomodoroCount > 0 && (
        <div className="pomodoro-badge" title="Pomodoros completed">🍅 {pomodoroCount}</div>
      )}
    </div>
  );
}

export default PomodoroTimer;

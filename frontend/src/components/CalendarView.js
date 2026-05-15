import React, { useState, useMemo } from 'react';
import './CalendarView.css';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const PRIORITY_COLORS = {
  high: '#ef4444',
  medium: '#fbbf24',
  low: '#4ade80',
};

function CalendarView({ tasks, onTaskClick }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const days = [];

    // Previous month padding
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ day: daysInPrevMonth - i, isCurrentMonth: false, date: new Date(year, month - 1, daysInPrevMonth - i) });
    }
    // Current month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ day: i, isCurrentMonth: true, date: new Date(year, month, i) });
    }
    // Next month padding
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ day: i, isCurrentMonth: false, date: new Date(year, month + 1, i) });
    }
    return days;
  }, [year, month]);

  const tasksByDate = useMemo(() => {
    const map = {};
    tasks.forEach(task => {
      if (!task.dueDate) return;
      const d = new Date(task.dueDate);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!map[key]) map[key] = [];
      map[key].push(task);
    });
    return map;
  }, [tasks]);

  const getTasksForDate = (date) => {
    const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    return tasksByDate[key] || [];
  };

  const isToday = (date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date) => {
    if (!selectedDate) return false;
    return date.getDate() === selectedDate.getDate() && date.getMonth() === selectedDate.getMonth() && date.getFullYear() === selectedDate.getFullYear();
  };

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => { setCurrentDate(new Date()); setSelectedDate(new Date()); };

  const selectedTasks = selectedDate ? getTasksForDate(selectedDate) : [];

  return (
    <div className="calendar-view">
      <div className="calendar-nav" style={{ marginTop: 0 }}>
          <button className="cal-nav-btn" onClick={prevMonth}>◀</button>
          <span className="cal-month-label">{MONTHS[month]} {year}</span>
          <button className="cal-nav-btn" onClick={nextMonth}>▶</button>
          <button className="cal-today-btn" onClick={goToToday}>Today</button>
        </div>

      <div className="calendar-grid">
        {DAYS.map(d => (
          <div key={d} className="cal-day-header">{d}</div>
        ))}
        {calendarDays.map((day, i) => {
          const dayTasks = getTasksForDate(day.date);
          return (
            <div
              key={i}
              className={`cal-day ${!day.isCurrentMonth ? 'other-month' : ''} ${isToday(day.date) ? 'today' : ''} ${isSelected(day.date) ? 'selected' : ''}`}
              onClick={() => setSelectedDate(day.date)}
            >
              <span className="cal-day-number">{day.day}</span>
              {dayTasks.length > 0 && (
                <div className="cal-dots">
                  {dayTasks.slice(0, 3).map((t, j) => (
                    <span key={j} className="cal-dot" style={{ background: PRIORITY_COLORS[t.priority] || '#7850ff' }} />
                  ))}
                  {dayTasks.length > 3 && <span className="cal-more">+{dayTasks.length - 3}</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selectedDate && (
        <div className="cal-selected-tasks">
          <div className="cal-selected-header">
            <span className="cal-selected-date">
              {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
            <span className="cal-selected-count">{selectedTasks.length} task{selectedTasks.length !== 1 ? 's' : ''}</span>
          </div>
          {selectedTasks.length > 0 ? (
            <div className="cal-task-list">
              {selectedTasks.map(task => (
                <div key={task._id} className={`cal-task-item ${task.completed ? 'completed' : ''}`} onClick={() => onTaskClick && onTaskClick(task)}>
                  <span className="cal-task-priority" style={{ background: PRIORITY_COLORS[task.priority] || '#7850ff' }} />
                  <span className="cal-task-title">{task.title}</span>
                  {task.completed && <span className="cal-task-done">✅</span>}
                </div>
              ))}
            </div>
          ) : (
            <div className="cal-no-tasks">No tasks due on this date</div>
          )}
        </div>
      )}
    </div>
  );
}

export default CalendarView;

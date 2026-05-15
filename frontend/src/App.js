import React, { useState, useCallback, useEffect, useRef, useMemo, Suspense } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import TaskFilter from './components/TaskFilter';
import TaskCard, { priorityConfig, categoryConfig } from './components/TaskCard';
import ThemeToggle from './components/ThemeToggle';
import Toast from './components/Toast';
import SearchBar from './components/SearchBar';
import { EditTaskModal, Modal } from './components/Modal';
import FloatingOrbs from './components/FloatingOrbs';
const AnalyticsView = React.lazy(() => import('./components/Analytics'));
import FocusMode from './components/FocusMode';
import Settings from './components/Settings';
import ShortcutsModal from './components/ShortcutsModal';
import ExportModal from './components/ExportModal';
import KanbanBoard from './components/KanbanBoard';
const CalendarView = React.lazy(() => import('./components/CalendarView'));
import TaskTemplates from './components/TaskTemplates';
import ActivityFeed from './components/ActivityFeed';
import WeeklyChart from './components/WeeklyChart';
import PriorityMatrix from './components/PriorityMatrix';
import ConfirmModal from './components/ConfirmModal';
import OnboardingModal from './components/OnboardingModal';
import { taskAPI } from './services/api';
import { storage } from './services/storage';
import './App.css';
import useMagnetic from './hooks/useMagnetic';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [filter, setFilter] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState('tasks');
  const [isDark, setIsDark] = useState(() => storage.getTheme() === 'dark');
  const [selectedPriority, setSelectedPriority] = useState('medium');
  const [selectedCategory, setSelectedCategory] = useState('work');
  const [selectedDueDate, setSelectedDueDate] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [streak, setStreak] = useState(3);
  const inputRef = useRef(null);
  const searchRef = useRef(null);

  // Bulk select state
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  // Drag and drop state
  const [draggedIndex, setDraggedIndex] = useState(null);

  // Modal states
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showFocus, setShowFocus] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(() => !storage.getOnboarded());

  // Delete confirmation
  const [deleteConfirm, setDeleteConfirm] = useState(null); // taskId or null


  // Magnetic button effect for Add
  const [addBtnRef, addBtnTransform] = useMagnetic(0.25);
  // Notification permission
  const [notifEnabled, setNotifEnabled] = useState(() => {
    return localStorage.getItem('nexus_notifications') === 'true' && 'Notification' in window && Notification.permission === 'granted';
  });

  // Persist theme
  useEffect(() => {
    storage.setTheme(isDark ? 'dark' : 'light');
  }, [isDark]);

  // Load tasks from API on mount
  useEffect(() => {
    loadTasks();
  }, []);

  // Persist tasks to localStorage whenever they change
  useEffect(() => {
    if (!loading) storage.setTasks(tasks);
  }, [tasks, loading]);

  // Request notification permission on mount if enabled
  useEffect(() => {
    if (localStorage.getItem('nexus_notifications') === 'true' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(perm => {
        if (perm === 'granted') setNotifEnabled(true);
      });
    }
  }, []);

  // Check for due date reminders every minute
  useEffect(() => {
    if (!notifEnabled) return;
    const interval = setInterval(() => {
      const now = new Date();
      tasks.forEach(task => {
        if (!task.dueDate || task.completed) return;
        const due = new Date(task.dueDate);
        const diff = due - now;
        // Notify if due within 1 hour and not yet notified
        if (diff > 0 && diff <= 60 * 60 * 1000 && !task._notified) {
          try {
            new Notification(`📅 Task Due Soon: ${task.title}`, {
              body: `Due ${due.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}`,
            });
            // Mark as notified
            setTasks(prev => prev.map(t => t._id === task._id ? { ...t, _notified: true } : t));
          } catch (e) { /* ignore */ }
        }
      });
    }, 60000); // check every minute
    return () => clearInterval(interval);
  }, [tasks, notifEnabled]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Open shortcuts with / or ?
      if ((e.key === '/' || e.key === '?') && 
          e.target.tagName !== 'INPUT' && 
          e.target.tagName !== 'TEXTAREA' &&
          !e.target.isContentEditable) {
        e.preventDefault();
        setShowShortcuts(true);
      }
      // Close modals with Escape
      if (e.key === 'Escape' && showShortcuts) {
        setShowShortcuts(false);
      }
      // Focus new task input with 'n'
      if (e.key === 'n' && !e.ctrlKey && !e.metaKey && 
          e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA' &&
          !e.target.isContentEditable) {
        e.preventDefault();
        setShowAddForm(true);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showShortcuts]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await taskAPI.getAll();
      setTasks(res.data);
    } catch (err) {
      const cached = storage.getTasks();
      if (cached) {
        setTasks(cached);
        addToast('Using offline data -- connect MongoDB for full sync', 'info');
      } else {
        addToast('Backend not connected. Start the server or connect MongoDB.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      const tag = e.target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        setShowAddForm(true);
        setTimeout(() => inputRef.current?.focus(), 100);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setShowShortcuts(true);
      }
      if (e.key === 'Escape') {
        if (editingTask) setEditingTask(null);
        else if (showFocus) setShowFocus(false);
        else if (showShortcuts) setShowShortcuts(false);
        else if (showExport) setShowExport(false);
        else if (sidebarOpen) setSidebarOpen(false);
        else if (showAddForm) setShowAddForm(false);
        else if (bulkMode) { setBulkMode(false); setSelectedIds([]); }
      }
      if (e.key === 'a' && (e.ctrlKey || e.metaKey) && bulkMode) {
        e.preventDefault();
        const visibleIds = filteredTasks.map(t => t._id);
        setSelectedIds(visibleIds);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [editingTask, sidebarOpen, showAddForm, bulkMode, showFocus, showShortcuts, showExport]);

  const addTask = async () => {
    if (!newTask.trim()) return;
    try {
      const res = await taskAPI.create({
        title: newTask,
        description: newTaskDesc,
        priority: selectedPriority,
        category: selectedCategory,
        dueDate: selectedDueDate,
        order: tasks.length,
      });
      setTasks(prev => [res.data, ...prev]);
      setNewTask('');
      setNewTaskDesc('');
      setSelectedDueDate('');
      setShowAddForm(false);
      addToast('Task added successfully!', 'success');
    } catch (err) {
      const newTaskObj = {
        _id: Date.now().toString(),
        title: newTask,
        description: newTaskDesc,
        completed: false,
        priority: selectedPriority,
        category: selectedCategory,
        tags: [],
        subtasks: [],
        dueDate: selectedDueDate,
        pomodoroCount: 0,
        order: tasks.length,
        recurring: 'none',
        createdAt: new Date().toISOString(),
      };
      setTasks(prev => [newTaskObj, ...prev]);
      setNewTask('');
      setNewTaskDesc('');
      setSelectedDueDate('');
      setShowAddForm(false);
      addToast('Task saved locally (backend offline)', 'info');
    }
  };

  const toggleTask = async (id) => {
    try {
      const task = tasks.find(t => t._id === id);
      const res = await taskAPI.toggle(id);
      handleTaskToggleUpdate(id, res.data.completed);
      // Handle recurring task
      if (res.data.completed && task && task.recurring && task.recurring !== 'none') {
        createRecurringTask(task);
      }
    } catch (err) {
      const task = tasks.find(t => t._id === id);
      handleTaskToggleUpdate(id, !task?.completed);
      if (task?.recurring && task.recurring !== 'none') {
        createRecurringTask({ ...task, completed: true });
      }
    }
  };

  const handleTaskToggleUpdate = (id, completed) => {
    setTasks(prev => prev.map(t => t._id === id ? { ...t, completed } : t));
    if (completed) {
      addToast('🎉 Task completed! Great job!', 'celebrate');
      setStreak(s => s + 1);
    } else {
      setStreak(s => Math.max(0, s - 1));
    }
  };

  const createRecurringTask = (completedTask) => {
    const nextDue = new Date();
    if (completedTask.recurring === 'daily') nextDue.setDate(nextDue.getDate() + 1);
    else if (completedTask.recurring === 'weekly') nextDue.setDate(nextDue.getDate() + 7);
    else if (completedTask.recurring === 'monthly') nextDue.setMonth(nextDue.getMonth() + 1);

    const recurringTask = {
      _id: Date.now().toString() + '_recur',
      title: completedTask.title,
      description: completedTask.description || '',
      notes: '',
      completed: false,
      priority: completedTask.priority || 'medium',
      category: completedTask.category || 'work',
      tags: completedTask.tags || [],
      subtasks: [],
      dueDate: nextDue.toISOString().split('T')[0],
      pomodoroCount: 0,
      order: tasks.length,
      recurring: completedTask.recurring,
      createdAt: new Date().toISOString(),
    };

    setTasks(prev => [recurringTask, ...prev]);
    addToast(`🔄 Recurring task created for ${completedTask.recurring === 'daily' ? 'tomorrow' : completedTask.recurring === 'weekly' ? 'next week' : 'next month'}!`, 'info');
  };

  const requestDelete = (taskId) => {
    setDeleteConfirm(taskId);
  };

  const deleteTask = async (id) => {
    try {
      await taskAPI.delete(id);
      setTasks(prev => prev.filter(t => t._id !== id));
      addToast('Task deleted', 'error');
    } catch (err) {
      setTasks(prev => prev.filter(t => t._id !== id));
      addToast('Task deleted locally', 'info');
    }
  };

  const saveEditedTask = async (updatedTask) => {
    try {
      const res = await taskAPI.update(updatedTask._id, updatedTask);
      setTasks(prev => prev.map(t => t._id === updatedTask._id ? res.data : t));
      addToast('Task updated!', 'success');
    } catch (err) {
      setTasks(prev => prev.map(t => t._id === updatedTask._id ? updatedTask : t));
      addToast('Task updated locally (backend offline)', 'info');
    }
    setEditingTask(null);
  };

  const handlePomodoroComplete = async (taskId) => {
    try {
      const res = await taskAPI.incrementPomodoro(taskId);
      setTasks(prev => prev.map(t => t._id === taskId ? res.data : t));
      addToast('🍅 Pomodoro completed! Great focus!', 'celebrate');
    } catch (err) {
      setTasks(prev => prev.map(t =>
        t._id === taskId ? { ...t, pomodoroCount: (t.pomodoroCount || 0) + 1 } : t
      ));
      addToast('🍅 Pomodoro saved locally!', 'celebrate');
    }
  };

  // Toggle subtask
  const toggleSubtask = async (taskId, subtaskId) => {
    try {
      const res = await taskAPI.toggleSubtask(taskId, subtaskId);
      setTasks(prev => prev.map(t => t._id === taskId ? res.data : t));
    } catch (err) {
      setTasks(prev => prev.map(t => {
        if (t._id !== taskId) return t;
        return {
          ...t,
          subtasks: t.subtasks.map(s =>
            s._id === subtaskId || s._id === String(subtaskId)
              ? { ...s, completed: !s.completed }
              : s
          ),
        };
      }));
    }
  };

  // Drag and drop handlers
  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, dropIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const draggedTask = filteredTasks[draggedIndex];
    const dropTask = filteredTasks[dropIndex];

    // Optimistic UI update
    setTasks(prev => {
      const newTasks = [...prev];
      const fromIdx = newTasks.findIndex(t => t._id === draggedTask._id);
      const toIdx = newTasks.findIndex(t => t._id === dropTask._id);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const [removed] = newTasks.splice(fromIdx, 1);
      newTasks.splice(toIdx, 0, removed);
      return newTasks;
    });

    // Update order in backend
    try {
      const orders = filteredTasks.map((t, i) => ({ id: t._id, order: i }));
      // Swap the orders
      const temp = orders[draggedIndex].order;
      orders[draggedIndex].order = orders[dropIndex].order;
      orders[dropIndex].order = temp;
      await taskAPI.reorder(orders);
    } catch (err) {
      // Silent fail for offline
    }

    setDraggedIndex(null);
  };

  // Bulk actions
  const toggleBulkSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const bulkComplete = async () => {
    let updatedTasks = [...tasks];
    for (const id of selectedIds) {
      try {
        const res = await taskAPI.update(id, { completed: true });
        updatedTasks = updatedTasks.map(t => t._id === id ? res.data : t);
      } catch (err) {
        updatedTasks = updatedTasks.map(t => t._id === id ? { ...t, completed: true } : t);
      }
    }
    setTasks(updatedTasks);
    addToast(`${selectedIds.length} tasks marked complete!`, 'success');
    setSelectedIds([]);
    setBulkMode(false);
  };

  const bulkDelete = async () => {
    let updatedTasks = [...tasks];
    for (const id of selectedIds) {
      try {
        await taskAPI.delete(id);
      } catch (err) { /* ignore */ }
      updatedTasks = updatedTasks.filter(t => t._id !== id);
    }
    setTasks(updatedTasks);
    addToast(`${selectedIds.length} tasks deleted`, 'error');
    setSelectedIds([]);
    setBulkMode(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') addTask();
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (filter === 'active') return !task.completed;
      if (filter === 'done') return task.completed;
      return true;
    }).filter(task => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      if (task.title.toLowerCase().includes(q)) return true;
      if (task.description && task.description.toLowerCase().includes(q)) return true;
      if (task.tags && task.tags.some(t => t.toLowerCase().includes(q))) return true;
      return false;
    });
  }, [tasks, filter, searchQuery]);
  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const getMotivation = () => {
    if (progress === 100) return "🏆 All tasks done! You're unstoppable!";
    if (progress >= 75) return '🔥 Almost there! Keep pushing!';
    if (progress >= 50) return '💪 Halfway through! You got this!';
    if (progress > 0) return '🚀 Great start! Keep going!';
    return '✨ Ready to be productive?';
  };

  const handleNavClick = (view) => {
    setCurrentView(view);
    setSidebarOpen(false);
    if (view === 'focus') setShowFocus(true);
    if (view === 'shortcuts') setShowShortcuts(true);
    if (view === 'export') setShowExport(true);
    if (view === 'templates') setShowTemplates(true);
  };

  if (loading) {
    return (
      <div className={`app ${isDark ? 'dark' : 'light'}`}>
        <div className="loading-screen">
          <div className="loader">⚡</div>
          <p>Loading Nexus...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`app ${isDark ? 'dark' : 'light'}`}>
      <FloatingOrbs />

      <div className="keyboard-hints">
        <span className="hint"><kbd>⌘K</kbd> Search</span>
        <span className="hint"><kbd>⌘N</kbd> New Task</span>
        <span className="hint"><kbd>⌘/</kbd> Shortcuts</span>
        <span className="hint"><kbd>Esc</kbd> Close</span>
      </div>

      <div className="toast-container">
        {toasts.map(toast => (
          <Toast key={toast.id} message={toast.message} type={toast.type} onClose={() => removeToast(toast.id)} />
        ))}
      </div>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        userName="Shankhadeep"
        stats={{ total: totalCount, done: completedCount, pending: totalCount - completedCount }}
        streak={streak}
        currentView={currentView}
        onNavClick={handleNavClick}
      />

      <EditTaskModal
        task={editingTask}
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        onSave={saveEditedTask}
        priorityConfig={priorityConfig}
        categoryConfig={categoryConfig}
      />

      <FocusMode isOpen={showFocus} onClose={() => setShowFocus(false)} isDark={isDark} />
      <ShortcutsModal isOpen={showShortcuts} onClose={() => setShowShortcuts(false)} />
      <ExportModal isOpen={showExport} onClose={() => setShowExport(false)} tasks={tasks} />
      <ConfirmModal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={() => {
          if (deleteConfirm) {
            deleteTask(deleteConfirm);
          }
        }}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        danger
      />
      {showOnboarding && <OnboardingModal onComplete={() => setShowOnboarding(false)} />}

      <div className="container">
        <div className="glass-card">

          {/* Global Header — always visible */}
          <Header
            userName="Shankhadeep"
            onMenuClick={() => setSidebarOpen(true)}
            currentView={currentView}
            onBack={() => setCurrentView('tasks')}
            onExit={() => setCurrentView('tasks')}
          />

          <div className="view-content" key={currentView}>
            {currentView === 'analytics' ? (
            <Suspense fallback={<div className="view-loading">Loading...</div>}>
              <AnalyticsView tasks={tasks} onBack={() => setCurrentView('tasks')} />
            </Suspense>
          ) : currentView === 'settings' ? (
            <Settings isDark={isDark} onBack={() => setCurrentView('tasks')} />
          ) : currentView === 'kanban' ? (
            <KanbanBoard tasks={tasks} onToggle={toggleTask} onDelete={requestDelete} onEdit={setEditingTask} onBack={() => setCurrentView('tasks')} onStatusUpdate={(id, status) => {
              setTasks(prev => prev.map(t => t._id === id ? { ...t, status, completed: status === 'done' } : t));
            }} />
          ) : currentView === 'calendar' ? (
            <Suspense fallback={<div className="view-loading">Loading...</div>}>
              <CalendarView tasks={tasks} onTaskClick={(task) => setEditingTask(task)} onBack={() => setCurrentView('tasks')} />
            </Suspense>
          ) : currentView === 'activity' ? (
            <ActivityFeed onTaskClick={(taskId) => {
              const task = tasks.find(t => t._id === taskId);
              if (task) setEditingTask(task);
            }} onBack={() => setCurrentView('tasks')} />
          ) : currentView === 'templates' ? (
            <TaskTemplates onApply={(templateData) => {
              setNewTask(templateData.title || '');
              setNewTaskDesc(templateData.description || '');
              setSelectedPriority(templateData.priority || 'medium');
              setSelectedCategory(templateData.category || 'work');
              setCurrentView('tasks');
              setShowAddForm(true);
            }} onClose={() => setCurrentView('tasks')} onBack={() => setCurrentView('tasks')} />
          ) : currentView === 'matrix' ? (
            <PriorityMatrix tasks={tasks} onEdit={setEditingTask} onBack={() => setCurrentView('tasks')} />
          ) : (<>


              <div className="theme-toggle-wrapper">
                <ThemeToggle isDark={isDark} onToggle={() => setIsDark(!isDark)} />
              </div>

              <div className="motivation-banner">
                <span className="motivation-text">{getMotivation()}</span>
              </div>

              <div className="stats-row">
                <div className="stat-card">
                  <span className="stat-number">{totalCount}</span>
                  <span className="stat-label">Total</span>
                </div>
                <div className="stat-card">
                  <span className="stat-number">{completedCount}</span>
                  <span className="stat-label">Done</span>
                </div>
                <div className="stat-card">
                  <span className="stat-number">{totalCount - completedCount}</span>
                  <span className="stat-label">Pending</span>
                </div>
              </div>

              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }}></div>
              </div>

              <SearchBar ref={searchRef} value={searchQuery} onChange={setSearchQuery} resultCount={filteredTasks.length} />

              {/* View switcher */}
              <div className="view-switcher">
                <button className={`view-btn ${currentView === 'tasks' ? 'active' : ''}`} onClick={() => setCurrentView('tasks')} title="List View">📋 List</button>
                <button className={`view-btn ${currentView === 'kanban' ? 'active' : ''}`} onClick={() => setCurrentView('kanban')} title="Kanban Board">📌 Kanban</button>
                <button className={`view-btn ${currentView === 'calendar' ? 'active' : ''}`} onClick={() => setCurrentView('calendar')} title="Calendar">📅 Calendar</button>
              
                  <button className={`view-btn ${currentView === 'matrix' ? 'active' : ''}`} onClick={() => setCurrentView('matrix')} title="Priority Matrix">
                    ⏱️ Matrix
                  </button>
                </div>

              {/* Quick action buttons */}
              <div className="quick-actions">
                <button className="quick-action-btn" onClick={() => setShowFocus(true)} title="Focus Mode">🎯 Focus</button>
                <button className="quick-action-btn" onClick={() => setShowExport(true)} title="Export Data">📦 Export</button>
                <button className="quick-action-btn" onClick={() => setShowShortcuts(true)} title="Keyboard Shortcuts">⌨️ Shortcuts</button>
              </div>

              {/* Bulk mode toggle */}
              <div className="bulk-mode-toggle">
                <button
                  className={`bulk-mode-btn ${bulkMode ? 'active' : ''}`}
                  onClick={() => { setBulkMode(!bulkMode); setSelectedIds([]); }}
                >
                  {bulkMode ? '✕ Cancel' : '☑️ Select'}
                </button>
                {bulkMode && (
                  <button
                    className="bulk-mode-btn"
                    onClick={() => setSelectedIds(filteredTasks.map(t => t._id))}
                  >
                    Select All
                  </button>
                )}
              </div>

              {/* Bulk actions bar */}
              {bulkMode && selectedIds.length > 0 && (
                <div className="bulk-actions-bar">
                  <span className="bulk-info">{selectedIds.length} selected</span>
                  <div className="bulk-buttons">
                    <button className="bulk-btn bulk-btn-complete" onClick={bulkComplete}>✅ Mark Done</button>
                    <button className="bulk-btn bulk-btn-delete" onClick={bulkDelete}>🗑️ Delete</button>
                    <button className="bulk-btn bulk-btn-cancel" onClick={() => { setSelectedIds([]); setBulkMode(false); }}>Cancel</button>
                  </div>
                </div>
              )}

              <div className="input-wrapper">
                <div className="input-glow"></div>
                <div className="input-inner">
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="What needs to be done?"
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    onKeyPress={handleKeyPress}
                    onFocus={() => setShowAddForm(true)}
                  />
                  <button className="add-btn" onClick={addTask}>
                    <span className="add-btn-magnet" ref={addBtnRef} style={{ transform: addBtnTransform }}>
                      + Add Task
                    </span>
                  </button>
                </div>
              </div>

              {showAddForm && (
                <div className="add-form-extended">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Priority</label>
                      <div className="priority-options">
                        {Object.entries(priorityConfig).map(([key, val]) => (
                          <button key={key}
                            className={`priority-opt ${selectedPriority === key ? 'selected' : ''}`}
                            style={{ borderColor: selectedPriority === key ? val.color : 'transparent', background: selectedPriority === key ? val.bg : 'rgba(255,255,255,0.03)' }}
                            onClick={() => setSelectedPriority(key)}>
                            {val.icon} {val.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Category</label>
                      <div className="category-options">
                        {Object.entries(categoryConfig).map(([key, val]) => (
                          <button key={key}
                            className={`category-opt ${selectedCategory === key ? 'selected' : ''}`}
                            onClick={() => setSelectedCategory(key)}>
                            {val.icon} {val.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Due Date</label>
                      <input
                        type="date"
                        className="due-date-input"
                        value={selectedDueDate}
                        onChange={(e) => setSelectedDueDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  </div>
                  <div className="add-form-desc">
                    <textarea
                      placeholder="Add a description or notes (optional)..."
                      value={newTaskDesc}
                      onChange={(e) => setNewTaskDesc(e.target.value)}
                      rows={2}
                      maxLength={1000}
                    />
                  </div>
                </div>
              )}

              <TaskFilter activeFilter={filter} setFilter={setFilter} taskCounts={{
                all: tasks.length,
                active: tasks.filter(t => !t.completed).length,
                done: completedCount,
              }} />

              {filteredTasks.length > 0 ? (
                <ul className="task-list">
                  {filteredTasks.map((task, index) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onToggle={toggleTask}
                      onDelete={deleteTask}
                      onEdit={setEditingTask}
                      index={index}
                      isSelected={selectedIds.includes(task._id)}
                      onSelect={toggleBulkSelect}
                      bulkMode={bulkMode}
                      onPomodoroComplete={() => handlePomodoroComplete(task._id)}
                      onDragStart={handleDragStart}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      onToggleSubtask={toggleSubtask}
                    />
                  ))}
                </ul>
              ) : (
                <div className="empty-state">
                  <div className="empty-illustration">
                    <svg width="120" height="120" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="empty-svg">
                      <rect x="20" y="10" width="60" height="70" rx="8" stroke="rgba(120,80,255,0.6)" strokeWidth="3" fill="rgba(120,80,255,0.05)" />
                      <line x1="20" y1="30" x2="80" y2="30" stroke="rgba(120,80,255,0.4)" strokeWidth="2" strokeLinecap="round" />
                      <line x1="20" y1="45" x2="80" y2="45" stroke="rgba(120,80,255,0.3)" strokeWidth="2" strokeLinecap="round" />
                      <line x1="20" y1="60" x2="80" y2="60" stroke="rgba(120,80,255,0.2)" strokeWidth="2" strokeLinecap="round" />
                      <circle cx="50" cy="85" r="5" fill="rgba(255,100,180,0.8)" />
                    </svg>
                  </div>
                  <p>
                    {searchQuery
                      ? `No tasks match "${searchQuery}"`
                      : filter === 'done'
                      ? 'No completed tasks yet!'
                      : filter === 'active'
                      ? 'All tasks completed! 🎉'
                      : 'No tasks yet. Add one above!'}
                  </p>
                </div>
              )}

              <div className="footer">
                <p>CRAFTED WITH ♥ USING MERN STACK</p>
              </div>
            </>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

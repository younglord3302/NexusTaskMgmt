const STORAGE_KEY = 'nexus_tasks';
const THEME_KEY = 'nexus_theme';
const ONBOARDED_KEY = 'nexus_onboarded';

export const storage = {
  getTasks: () => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : null;
    } catch { return null; }
  },
  setTasks: (tasks) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch { /* ignore */ }
  },
  clearTasks: () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
  },
  getTheme: () => {
    return localStorage.getItem(THEME_KEY) || 'dark';
  },
  setTheme: (theme) => {
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
  },
  getOnboarded: () => {
    return localStorage.getItem(ONBOARDED_KEY) === 'true';
  },
  setOnboarded: (val) => {
    try { localStorage.setItem(ONBOARDED_KEY, val ? 'true' : 'false'); } catch { /* ignore */ }
  },
};

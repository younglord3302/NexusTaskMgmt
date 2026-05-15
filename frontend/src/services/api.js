const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

async function fetchAPI(endpoint, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.error || 'Something went wrong');
    error.offline = data.offline || false;
    throw error;
  }
  return data;
}

export const taskAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/tasks${query ? '?' + query : ''}`);
  },
  getOne: (id) => fetchAPI(`/tasks/${id}`),
  create: (task) => fetchAPI('/tasks', { method: 'POST', body: JSON.stringify(task) }),
  update: (id, task) => fetchAPI(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(task) }),
  toggle: (id) => fetchAPI(`/tasks/${id}/toggle`, { method: 'PATCH' }),
  toggleSubtask: (id, subtaskId) => fetchAPI(`/tasks/${id}/subtasks/${subtaskId}/toggle`, { method: 'PATCH' }),
  delete: (id) => fetchAPI(`/tasks/${id}`, { method: 'DELETE' }),
  clearCompleted: () => fetchAPI('/tasks/completed/clear', { method: 'DELETE' }),
  incrementPomodoro: (id) => fetchAPI(`/tasks/${id}/pomodoro`, { method: 'PATCH' }),
  reorder: (orders) => fetchAPI('/tasks/reorder/bulk', { method: 'PATCH', body: JSON.stringify({ orders }) }),
  updateStatus: (id, status) => fetchAPI(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  bulkStatusUpdate: (ids, status) => fetchAPI('/tasks/status/bulk', { method: 'PATCH', body: JSON.stringify({ ids, status }) }),
  addComment: (id, text) => fetchAPI(`/tasks/${id}/comments`, { method: 'POST', body: JSON.stringify({ text }) }),
  deleteComment: (id, commentId) => fetchAPI(`/tasks/${id}/comments/${commentId}`, { method: 'DELETE' }),
  addAttachment: (id, attachment) => fetchAPI(`/tasks/${id}/attachments`, { method: 'POST', body: JSON.stringify(attachment) }),
  deleteAttachment: (id, attachmentId) => fetchAPI(`/tasks/${id}/attachments/${attachmentId}`, { method: 'DELETE' }),
};

export const activityAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetchAPI(`/activity${query ? '?' + query : ''}`);
  },
  getByTaskId: (taskId) => fetchAPI(`/activity/${taskId}`),
};

export const templatesAPI = {
  getAll: () => fetchAPI('/templates'),
  create: (data) => fetchAPI('/templates', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => fetchAPI(`/templates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => fetchAPI(`/templates/${id}`, { method: 'DELETE' }),
  apply: (id) => fetchAPI(`/templates/${id}/apply`, { method: 'POST' }),
};

export const statsAPI = {
  get: () => fetchAPI('/stats'),
};

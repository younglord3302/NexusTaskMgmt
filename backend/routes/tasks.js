const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');

const router = express.Router();

// Check DB connection middleware
const requireDB = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      error: 'Database offline',
      offline: true,
    });
  }
  next();
};

// Helper to log activity
const logActivity = async (taskId, action, details, metadata = {}) => {
  try {
    await ActivityLog.create({ taskId, action, details, metadata });
  } catch (err) {
    console.error('Activity log error:', err.message);
  }
};

// GET all tasks (with optional filters)
router.get('/', requireDB, async (req, res) => {
  try {
    const { filter, search, category, priority, tag, status } = req.query;
    let query = {};

    if (filter === 'active') query.completed = false;
    else if (filter === 'done') query.completed = true;
    if (category && category !== 'all') query.category = category;
    if (priority && priority !== 'all') query.priority = priority;
    if (tag && tag !== 'all') query.tags = tag;
    if (status && status !== 'all') query.status = status;
    if (search) query.title = { $regex: search, $options: 'i' };

    const tasks = await Task.find(query).sort({ order: 1, createdAt: -1 });
    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single task
router.get('/:id', requireDB, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create task
router.post('/', requireDB, async (req, res) => {
  try {
    const { title, priority, category, dueDate, completed, description, pomodoroCount, tags, subtasks, notes, order, recurring, status } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }
    const task = await Task.create({
      title: title.trim(),
      description: description || '',
      notes: notes || '',
      status: status || 'todo',
      priority: priority || 'medium',
      category: category || 'work',
      tags: tags || [],
      subtasks: subtasks || [],
      dueDate: dueDate || '',
      completed: completed || false,
      pomodoroCount: pomodoroCount || 0,
      order: order || 0,
      recurring: recurring || 'none',
    });
    logActivity(task._id, 'created', `Task "${task.title}" created`);
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, error: messages.join(', ') });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update task
router.put('/:id', requireDB, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Task not found' });

    const { title, completed, priority, category, dueDate, description, pomodoroCount, tags, subtasks, notes, order, recurring, status } = req.body;
    if (title !== undefined) task.title = title.trim();
    if (completed !== undefined) task.completed = completed;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (category !== undefined) task.category = category;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (description !== undefined) task.description = description;
    if (notes !== undefined) task.notes = notes;
    if (pomodoroCount !== undefined) task.pomodoroCount = pomodoroCount;
    if (tags !== undefined) task.tags = tags;
    if (subtasks !== undefined) task.subtasks = subtasks;
    if (order !== undefined) task.order = order;
    if (recurring !== undefined) task.recurring = recurring;

    const updatedTask = await task.save();
    logActivity(task._id, 'updated', `Task "${task.title}" updated`);
    res.json({ success: true, data: updatedTask });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, error: messages.join(', ') });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH toggle task completion
router.patch('/:id/toggle', requireDB, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
    task.completed = !task.completed;
    if (task.completed) {
      task.status = 'done';
    } else {
      task.status = 'todo';
    }
    const updatedTask = await task.save();
    const action = updatedTask.completed ? 'completed' : 'reopened';
    logActivity(task._id, action, `Task "${task.title}" ${action}`);
    res.json({ success: true, data: updatedTask });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH toggle subtask completion
router.patch('/:id/subtasks/:subtaskId/toggle', requireDB, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
    const subtask = task.subtasks.id(req.params.subtaskId);
    if (!subtask) return res.status(404).json({ success: false, error: 'Subtask not found' });
    subtask.completed = !subtask.completed;
    const updatedTask = await task.save();
    res.json({ success: true, data: updatedTask });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH reorder tasks (bulk update order)
router.patch('/reorder/bulk', requireDB, async (req, res) => {
  try {
    const { orders } = req.body; // [{ id, order }, ...]
    if (!Array.isArray(orders)) {
      return res.status(400).json({ success: false, error: 'orders must be an array' });
    }
    const bulkOps = orders.map(({ id, order }) => ({
      updateOne: { filter: { _id: id }, update: { $set: { order } } },
    }));
    await Task.bulkWrite(bulkOps);
    logActivity(null, 'reordered', `Reordered ${orders.length} tasks`, { count: orders.length });
    res.json({ success: true, message: 'Tasks reordered' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH increment pomodoro count
router.patch('/:id/pomodoro', requireDB, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
    task.pomodoroCount = (task.pomodoroCount || 0) + 1;
    const updatedTask = await task.save();
    res.json({ success: true, data: updatedTask });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH update task status
router.patch('/:id/status', requireDB, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !['todo', 'in_progress', 'in_review', 'done'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Valid status required: todo, in_progress, in_review, done' });
    }
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
    task.status = status;
    if (status === 'done') task.completed = true;
    if (status === 'todo') task.completed = false;
    const updatedTask = await task.save();
    logActivity(task._id, 'updated', `Task "${task.title}" status changed to ${status}`, { status });
    res.json({ success: true, data: updatedTask });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH bulk update status
router.patch('/status/bulk', requireDB, async (req, res) => {
  try {
    const { ids, status } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, error: 'ids must be a non-empty array' });
    }
    if (!status || !['todo', 'in_progress', 'in_review', 'done'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Valid status required: todo, in_progress, in_review, done' });
    }
    const update = { status };
    if (status === 'done') update.completed = true;
    if (status === 'todo') update.completed = false;
    const result = await Task.updateMany({ _id: { $in: ids } }, { $set: update });
    logActivity(null, 'updated', `Bulk updated ${result.modifiedCount} tasks to status ${status}`, { count: result.modifiedCount, status });
    res.json({ success: true, message: `${result.modifiedCount} tasks updated` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST add comment to task
router.post('/:id/comments', requireDB, async (req, res) => {
  try {
    const { text, author } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: 'Comment text is required' });
    }
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
    task.comments.push({ text: text.trim(), author: author || 'User' });
    const updatedTask = await task.save();
    logActivity(task._id, 'commented', `Comment added to "${task.title}"`, { author: author || 'User' });
    res.status(201).json({ success: true, data: updatedTask });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE comment from task
router.delete('/:id/comments/:commentId', requireDB, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
    const comment = task.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ success: false, error: 'Comment not found' });
    task.comments.pull(req.params.commentId);
    await task.save();
    logActivity(task._id, 'commented', `Comment deleted from "${task.title}"`);
    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST add attachment metadata to task
router.post('/:id/attachments', requireDB, async (req, res) => {
  try {
    const { filename, url, mimeType, size } = req.body;
    if (!filename) {
      return res.status(400).json({ success: false, error: 'Filename is required' });
    }
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
    task.attachments.push({
      filename,
      url: url || '',
      mimeType: mimeType || '',
      size: size || 0,
    });
    const updatedTask = await task.save();
    logActivity(task._id, 'attached', `Attachment "${filename}" added to "${task.title}"`, { filename, size });
    res.status(201).json({ success: true, data: updatedTask });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE attachment from task
router.delete('/:id/attachments/:attachmentId', requireDB, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
    const attachment = task.attachments.id(req.params.attachmentId);
    if (!attachment) return res.status(404).json({ success: false, error: 'Attachment not found' });
    const filename = attachment.filename;
    task.attachments.pull(req.params.attachmentId);
    await task.save();
    logActivity(task._id, 'attached', `Attachment "${filename}" removed from "${task.title}"`);
    res.json({ success: true, message: 'Attachment removed' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE task
router.delete('/:id', requireDB, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
    const taskTitle = task.title;
    const taskId = task._id;
    await Task.findByIdAndDelete(req.params.id);
    logActivity(taskId, 'deleted', `Task "${taskTitle}" deleted`);
    res.json({ success: true, message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE all completed tasks
router.delete('/completed/clear', requireDB, async (req, res) => {
  try {
    const result = await Task.deleteMany({ completed: true });
    res.json({ success: true, message: `${result.deletedCount} completed tasks deleted` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

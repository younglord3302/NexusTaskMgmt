const express = require('express');
const mongoose = require('mongoose');
const Template = require('../models/Template');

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

// GET all templates
router.get('/', requireDB, async (req, res) => {
  try {
    const templates = await Template.find().sort({ createdAt: -1 });
    res.json({ success: true, count: templates.length, data: templates });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST create template
router.post('/', requireDB, async (req, res) => {
  try {
    const { name, title, description, priority, category, tags, subtasks } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, error: 'Template name is required' });
    }
    const template = await Template.create({
      name: name.trim(),
      title: title || '',
      description: description || '',
      priority: priority || 'medium',
      category: category || 'work',
      tags: tags || [],
      subtasks: subtasks || [],
    });
    res.status(201).json({ success: true, data: template });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, error: messages.join(', ') });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update template
router.put('/:id', requireDB, async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) return res.status(404).json({ success: false, error: 'Template not found' });

    const { name, title, description, priority, category, tags, subtasks } = req.body;
    if (name !== undefined) template.name = name.trim();
    if (title !== undefined) template.title = title;
    if (description !== undefined) template.description = description;
    if (priority !== undefined) template.priority = priority;
    if (category !== undefined) template.category = category;
    if (tags !== undefined) template.tags = tags;
    if (subtasks !== undefined) template.subtasks = subtasks;

    const updatedTemplate = await template.save();
    res.json({ success: true, data: updatedTemplate });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, error: messages.join(', ') });
    }
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE template
router.delete('/:id', requireDB, async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) return res.status(404).json({ success: false, error: 'Template not found' });
    await Template.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Template deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST apply template (returns task data without saving)
router.post('/:id/apply', requireDB, async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) return res.status(404).json({ success: false, error: 'Template not found' });

    const taskData = {
      title: template.title || '',
      description: template.description || '',
      priority: template.priority || 'medium',
      category: template.category || 'work',
      tags: template.tags || [],
      subtasks: (template.subtasks || []).map(s => ({ title: s.title, completed: false })),
      completed: false,
      status: 'todo',
      pomodoroCount: 0,
      order: 0,
      dueDate: '',
      notes: '',
      recurring: 'none',
    };

    res.json({ success: true, data: taskData });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

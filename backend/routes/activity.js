const express = require('express');
const mongoose = require('mongoose');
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

// GET all activity (with optional filters)
router.get('/', requireDB, async (req, res) => {
  try {
    const { taskId, limit, offset } = req.query;
    let query = {};
    if (taskId) query.taskId = taskId;

    const limitNum = parseInt(limit) || 50;
    const offsetNum = parseInt(offset) || 0;

    const activities = await ActivityLog.find(query)
      .sort({ createdAt: -1 })
      .skip(offsetNum)
      .limit(limitNum)
      .populate('taskId', 'title');

    const total = await ActivityLog.countDocuments(query);

    res.json({ success: true, count: activities.length, total, data: activities });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET activity for a specific task
router.get('/:taskId', requireDB, async (req, res) => {
  try {
    const activities = await ActivityLog.find({ taskId: req.params.taskId })
      .sort({ createdAt: -1 })
      .populate('taskId', 'title');

    res.json({ success: true, count: activities.length, data: activities });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

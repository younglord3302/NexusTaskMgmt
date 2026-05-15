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

// GET stats
router.get('/', requireDB, async (req, res) => {
  try {
    // Total and completed tasks
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ completed: true });

    // By status
    const byStatusAgg = await Task.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const byStatus = {};
    byStatusAgg.forEach(item => { byStatus[item._id || 'todo'] = item.count; });

    // By priority
    const byPriorityAgg = await Task.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]);
    const byPriority = {};
    byPriorityAgg.forEach(item => { byPriority[item._id] = item.count; });

    // By category
    const byCategoryAgg = await Task.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const byCategory = {};
    byCategoryAgg.forEach(item => { byCategory[item._id] = item.count; });

    // Daily completions (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyCompletionsAgg = await ActivityLog.aggregate([
      {
        $match: {
          action: 'completed',
          createdAt: { $gte: sevenDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const dailyCompletions = {};
    dailyCompletionsAgg.forEach(item => { dailyCompletions[item._id] = item.count; });

    // Total pomodoros
    const pomodoroAgg = await Task.aggregate([
      { $group: { _id: null, total: { $sum: '$pomodoroCount' } } },
    ]);
    const totalPomodoros = pomodoroAgg.length > 0 ? pomodoroAgg[0].total : 0;

    // Total comments
    const commentsAgg = await Task.aggregate([
      { $project: { commentCount: { $size: { $ifNull: ['$comments', []] } } } },
      { $group: { _id: null, total: { $sum: '$commentCount' } } },
    ]);
    const totalComments = commentsAgg.length > 0 ? commentsAgg[0].total : 0;

    // Total activity entries
    const totalActivity = await ActivityLog.countDocuments();

    res.json({
      success: true,
      data: {
        totalTasks,
        completedTasks,
        byStatus,
        byPriority,
        byCategory,
        dailyCompletions,
        totalPomodoros,
        totalComments,
        totalActivity,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;

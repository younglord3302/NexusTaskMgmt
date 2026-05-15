const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
require('dotenv').config();

const taskRoutes = require('./routes/tasks');
const activityRoutes = require('./routes/activity');
const templateRoutes = require('./routes/templates');
const statsRoutes = require('./routes/stats');

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

// --- Security: Helmet (HTTP headers) ---
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// --- CORS: restrict to known origins ---
const corsOptions = {
  origin: NODE_ENV === 'production'
    ? [CLIENT_URL]
    : ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};
app.use(cors(corsOptions));

// --- Rate limiting ---
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.' },
});
app.use(generalLimiter);

const writeLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60,
  message: { success: false, error: 'Too many write operations, slow down.' },
});
app.use('/api/tasks', writeLimiter);

// --- Body parsing & compression ---
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(compression());

// --- Logging ---
if (NODE_ENV === 'production') {
  app.use(morgan('combined'));
} else {
  app.use(morgan('dev'));
}

// --- MongoDB Connection ---
const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mernapp';

mongoose.connect(uri, {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
}).catch(err => {
  console.error('⚠️  MongoDB connection error:', err.message);
  console.log('   Running in offline mode — check MONGODB_URI and network access.');
});

mongoose.connection.on('connected', () => console.log('✅ MongoDB connected'));
mongoose.connection.on('error', (err) => console.error('❌ MongoDB error:', err.message));
mongoose.connection.on('disconnected', () => console.log('⚠️  MongoDB disconnected'));

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('\nMongoDB connection closed through app termination');
  process.exit(0);
});

// --- Routes ---
app.get('/', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'offline';
  res.json({
    message: 'Nexus Task Manager API',
    version: '2.0.0',
    environment: NODE_ENV,
    database: dbStatus,
    endpoints: {
      tasks: '/api/tasks',
      activity: '/api/activity',
      templates: '/api/templates',
      stats: '/api/stats',
    },
  });
});

// Health check endpoint (for uptime monitors)
app.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1;
  res.status(dbStatus ? 200 : 503).json({
    status: dbStatus ? 'healthy' : 'degraded',
    database: dbStatus ? 'connected' : 'offline',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/tasks', taskRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/stats', statsRoutes);

// --- 404 handler ---
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// --- Global error handler ---
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    error: NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
});

// --- Start server ---
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} [${NODE_ENV}]`);
  console.log(`📍 http://localhost:${PORT}`);
  console.log(`📋 API: http://localhost:${PORT}/api/tasks`);
  console.log(`❤️  Health: http://localhost:${PORT}/health`);
});

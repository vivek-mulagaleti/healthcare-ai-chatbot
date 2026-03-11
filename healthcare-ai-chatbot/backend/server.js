/**
 * server.js – MediAI Express Backend Server
 *
 * This is the main entry point for the backend.
 * It sets up the Express server, connects to MongoDB,
 * and registers all API routes.
 *
 * HOW TO RUN:
 *   node server.js         (production)
 *   nodemon server.js      (development – auto-restarts on changes)
 */

// ── Load Environment Variables ──
require('dotenv').config();

const express    = require('express');
const cors       = require('cors');
const path       = require('path');
const connectDB  = require('./config/db');
const chatRoutes = require('./routes/chatbot');

// ── Create Express App ──
const app  = express();
const PORT = process.env.PORT || 5000;

// ── Connect to MongoDB ──
connectDB();

// ── Middleware ──

// CORS – Allow requests from the frontend
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5500',    // Live Server (VS Code extension)
    'http://127.0.0.1:5500',
    'http://localhost:5173',    // Vite dev server
    '*'                         // Allow all origins (change in production)
  ],
  methods: ['GET', 'POST', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}));

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// ── Serve Static Frontend Files ──
// This makes it so you can access the frontend at http://localhost:5000
app.use(express.static(path.join(__dirname, '../frontend')));

// ── API Routes ──
app.use('/api', chatRoutes);

// ── Root Route ──
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ── Health Check Endpoint ──
// Test this at: http://localhost:5000/health
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'MediAI Server is running! 🏥',
    timestamp: new Date().toISOString(),
    endpoints: {
      chat:    'POST /api/chat',
      history: 'GET  /api/history',
      clear:   'DELETE /api/history',
    }
  });
});

// ── 404 Handler ──
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ── Global Error Handler ──
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

// ── Start Server ──
app.listen(PORT, () => {
  console.log('\n=================================');
  console.log('  🏥 MediAI Server Started!');
  console.log('=================================');
  console.log(`  🌐 URL:      http://localhost:${PORT}`);
  console.log(`  🔍 Health:   http://localhost:${PORT}/health`);
  console.log(`  🤖 Chat API: http://localhost:${PORT}/api/chat`);
  console.log('=================================');
  console.log(`  Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`  AI Key Set:  ${process.env.OPENAI_API_KEY ? '✅ Yes' : '❌ No (using fallback)'}`);
  console.log('=================================\n');
});

module.exports = app;

require('dotenv').config();
const http    = require('http');
const { Server } = require('socket.io');
const app     = require('./app');
const connectDB = require('./utils/db');
const logger  = require('./utils/logger');

const PORT = process.env.PORT || 5000;

// Create HTTP server so Socket.IO can share it
const httpServer = http.createServer(app);

// ── Socket.IO ────────────────────────────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
});

// Attach io to app so controllers can emit events
app.set('io', io);

io.on('connection', (socket) => {
  logger.info(`[WS] Client connected: ${socket.id}`);

  // Client subscribes to a specific scan's events
  socket.on('subscribe:scan', (scanId) => {
    socket.join(`scan:${scanId}`);
    logger.debug(`[WS] ${socket.id} subscribed to scan:${scanId}`);
  });

  socket.on('unsubscribe:scan', (scanId) => {
    socket.leave(`scan:${scanId}`);
  });

  socket.on('disconnect', () => {
    logger.debug(`[WS] Client disconnected: ${socket.id}`);
  });
});

// ── Start ────────────────────────────────────────────────────────────────────
connectDB().then(() => {
  httpServer.listen(PORT, () => {
    logger.info(`\n🛡️  RedVector AI — API running on port ${PORT}`);
    logger.info(`📡  Environment: ${process.env.NODE_ENV}`);
    logger.info(`🔗  http://localhost:${PORT}/api/v1/health`);
    logger.info(`⚡  WebSocket ready\n`);
  });
});

module.exports = { io };

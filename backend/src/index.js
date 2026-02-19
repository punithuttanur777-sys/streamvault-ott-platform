import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB, isDbConnected } from './config/db.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import { resetUsersOnStartup } from './services/devUserReset.js';
import devRoutes from './routes/dev.js';

// Prevent unhandled rejections from crashing the process
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
if ((process.env.NODE_ENV || 'development') === 'development') {
  app.use('/api/dev', devRoutes);
}

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API running',
    dbConnected: isDbConnected(),
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('Error:', err.message || err);
  if (res.headersSent) return next(err);
  const message = err.message || 'Server error';
  res.status(500).json({ success: false, message });
});

// Start server; if port is in use, try next port
function tryListen(port) {
  const server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
    if (port !== (Number(process.env.PORT) || 8000)) {
      console.log(`Tip: Port 8000 was in use. If frontend cannot reach the API, set proxy target in frontend/vite.config.js to http://localhost:${port}`);
    }
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} in use, trying ${port + 1}...`);
      tryListen(port + 1);
    } else {
      throw err;
    }
  });
}
tryListen(Number(process.env.PORT) || 8000);
connectDB();

// One-time reset on startup: remove all existing users from both storages.
resetUsersOnStartup().catch((err) => {
  console.error('startup reset failed:', err.message);
});

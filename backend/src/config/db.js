import mongoose from 'mongoose';

/** 1 = connected. Use this in routes to avoid crashing when DB is down. */
export const isDbConnected = () => mongoose.connection.readyState === 1;

const RETRY_MS = 10000; // 10 seconds

/**
 * Try to connect once. Returns true if connected, false otherwise.
 */
async function tryConnect(uri) {
  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected:', mongoose.connection.host);
    return true;
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    return false;
  }
}

/**
 * Connect to MongoDB with auto-retry every 10s until connected.
 * Server starts either way; once you whitelist your IP in Atlas, it will connect without restart.
 */
export function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI is not set in .env');
    return;
  }

  const attempt = () => {
    if (isDbConnected()) return;
    tryConnect(uri).then((ok) => {
      if (!ok) {
        console.error('Tip: If using Atlas, add your IP at Network Access → Add IP Address. Retrying in 10s...');
        setTimeout(attempt, RETRY_MS);
      }
    });
  };

  attempt();
}

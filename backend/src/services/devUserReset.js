import mongoose from 'mongoose';
import User from '../models/User.js';
import { clearAllUsers } from '../store/memoryStore.js';
import { isDbConnected } from '../config/db.js';

/**
 * One-time startup reset:
 * - clears fallback memory users (and memory-users.json via save)
 * - clears MongoDB users collection when connected
 * - if MongoDB is not connected at startup, clears once on first connection
 */
export async function resetUsersOnStartup() {
  // Always clear fallback storage immediately.
  clearAllUsers();
  console.log('[startup-reset] Cleared fallback users storage.');

  const clearMongoUsers = async () => {
    try {
      await User.deleteMany({});
      console.log('[startup-reset] Cleared MongoDB users collection.');
    } catch (err) {
      console.error('[startup-reset] Failed to clear MongoDB users:', err.message);
    }
  };

  if (isDbConnected()) {
    await clearMongoUsers();
  } else {
    mongoose.connection.once('connected', () => {
      clearMongoUsers();
    });
  }
}

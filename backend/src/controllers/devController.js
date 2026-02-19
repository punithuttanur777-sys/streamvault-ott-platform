import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { updateUserRole as updateMemoryRole } from '../store/memoryStore.js';

const isDevelopment = (process.env.NODE_ENV || 'development') === 'development';

/**
 * POST /api/dev/make-admin
 * Promote currently authenticated user to admin in development mode only.
 */
export const makeCurrentUserAdmin = async (req, res) => {
  if (!isDevelopment) {
    return res.status(404).json({ success: false, message: 'Route not found' });
  }

  const uid = req.user?.uid;
  if (!uid) {
    return res.status(400).json({ success: false, message: 'Unable to resolve current user.' });
  }

  // Update fallback storage if this user exists there (persists to memory-users.json).
  const memoryUpdatedUser = updateMemoryRole(uid, 'admin');
  let mongoUpdated = false;

  // Update MongoDB user when connected.
  if (isDbConnected()) {
    const result = await User.updateOne({ uid }, { $set: { role: 'admin' } });
    mongoUpdated = result.matchedCount > 0;
  }

  if (!memoryUpdatedUser && !mongoUpdated) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  return res.json({
    success: true,
    message: 'Current user promoted to admin (development mode).',
  });
};

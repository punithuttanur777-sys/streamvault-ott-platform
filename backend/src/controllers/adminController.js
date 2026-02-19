import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import { listUsersForAdmin, updateUserRole as updateMemoryRole } from '../store/memoryStore.js';

const ALLOWED_ROLES = new Set(['user', 'admin']);

/**
 * GET /api/admin/users
 * Returns registered users for admin dashboard.
 * Password is returned as stored hash only (never plain text).
 */
export const getAllUsers = async (req, res) => {
  // Prefer MongoDB as the source of truth.
  if (isDbConnected()) {
    const users = await User.find({})
      .select('uid username email role createdAt +password')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      source: 'database',
      count: users.length,
      users: users.map((u) => ({
        uid: u.uid,
        username: u.username,
        email: u.email,
        role: u.role || 'user',
        createdAt: u.createdAt,
        password: u.password, // hashed value as stored
      })),
    });
  }

  // Fallback for local/dev mode when MongoDB is unavailable.
  const users = listUsersForAdmin();
  return res.json({
    success: true,
    source: 'memory',
    count: users.length,
    users: users.map((u) => ({
      uid: u.uid,
      username: u.username,
      email: u.email,
      role: u.role || 'user',
      createdAt: u.createdAt,
      password: u.password, // hashed value as stored
    })),
  });
};

/**
 * PATCH /api/admin/users/:uid/role
 * Body: { role: "admin" | "user" }
 */
export const updateUserRole = async (req, res) => {
  const { uid } = req.params;
  const nextRole = (req.body?.role || '').toString().trim().toLowerCase();

  if (!ALLOWED_ROLES.has(nextRole)) {
    return res.status(400).json({ success: false, message: 'Invalid role. Use user or admin.' });
  }

  if (isDbConnected()) {
    const updated = await User.findOneAndUpdate(
      { uid },
      { $set: { role: nextRole } },
      { new: true, runValidators: true }
    ).select('uid username email role createdAt +password');

    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({
      success: true,
      message: 'User role updated.',
      user: {
        uid: updated.uid,
        username: updated.username,
        email: updated.email,
        role: updated.role || 'user',
        createdAt: updated.createdAt,
        password: updated.password,
      },
    });
  }

  const updated = updateMemoryRole(uid, nextRole);
  if (!updated) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  return res.json({
    success: true,
    message: 'User role updated.',
    user: {
      uid: updated.uid,
      username: updated.username,
      email: updated.email,
      role: updated.role || 'user',
      createdAt: updated.createdAt,
      password: updated.password,
    },
  });
};

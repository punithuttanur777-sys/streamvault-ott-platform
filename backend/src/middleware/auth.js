import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import * as memoryStore from '../store/memoryStore.js';

/**
 * Protect routes: require valid JWT.
 * Attaches req.user (uid, username, email, phone, createdAt).
 * Supports both MongoDB users and in-memory users (when DB unavailable).
 */
export const protect = async (req, res, next) => {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized. Please log in.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.id === 'mem' && decoded.memUid) {
      const user = memoryStore.findByUid(decoded.memUid);
      if (!user) {
        return res.status(401).json({ success: false, message: 'User not found.' });
      }
      req.user = user;
      return next();
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

/**
 * Admin-only access guard.
 * Uses role on authenticated user.
 */
export const adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required.' });
  }

  return next();
};

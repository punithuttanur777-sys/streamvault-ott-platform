import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import * as memoryStore from '../store/memoryStore.js';

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const generateMemoryToken = (uid, rememberMe = false) =>
  jwt.sign(
    { id: 'mem', memUid: uid },
    process.env.JWT_SECRET,
    { expiresIn: rememberMe ? '30d' : process.env.JWT_EXPIRES_IN || '7d' }
  );

/**
 * POST /api/auth/register
 * Body: { username, email, password, phone? }
 * Uses MongoDB when connected; otherwise in-memory store so app works without DB.
 */
export const register = async (req, res) => {
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ success: false, message: 'Server misconfiguration. JWT_SECRET is not set.' });
  }

  const { username, email, password, phone } = req.body;

  if (isDbConnected()) {
    try {
      const emailNorm = (email || '').toString().toLowerCase().trim();
      const usernameNorm = (username || '').toString().trim().toLowerCase();
      const totalUsers = await User.countDocuments({});
      const role = totalUsers === 0 ? 'admin' : 'user';

      const existingEmail = await User.findOne({ email: emailNorm });
      if (existingEmail) {
        return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
      }
      const existingUsername = await User.findOne({ username: usernameNorm });
      if (existingUsername) {
        return res.status(400).json({ success: false, message: 'Username is already taken.' });
      }

      const uid = uuidv4();
      const user = await User.create({
        uid,
        username: usernameNorm,
        email: emailNorm,
        password,
        phone: (phone || '').toString().trim(),
        role,
      });

      const token = generateToken(user._id);
      return res.status(201).json({
        success: true,
        message: 'Registration successful. Please log in.',
        token,
        user: {
          uid: user.uid,
          username: user.username,
          email: user.email,
          phone: user.phone,
          role: user.role || 'user',
          created_at: user.createdAt,
        },
      });
    } catch (err) {
      console.error('Register error:', err);
      if (err.code === 11000) {
        return res.status(400).json({ success: false, message: 'Email or username is already in use.' });
      }
      if (err.name === 'ValidationError') {
        const first = Object.values(err.errors)[0];
        return res.status(400).json({ success: false, message: first?.message || 'Validation failed' });
      }
      return res.status(500).json({ success: false, message: err.message || 'Registration failed. Please try again.' });
    }
  }

  // MongoDB not connected: use in-memory store so app works without Atlas whitelist
  try {
    const role = memoryStore.countUsers() === 0 ? 'admin' : 'user';
    const created = await memoryStore.createUser({ username, email, password, phone, role });
    if (!created) {
      return res.status(400).json({ success: false, message: 'An account with this email or username already exists.' });
    }
    const token = generateMemoryToken(created.uid, false);
    return res.status(201).json({
      success: true,
      message: 'Registration successful. Please log in.',
      token,
      user: {
        uid: created.uid,
        username: created.username,
        email: created.email,
        phone: created.phone,
        role: created.role || 'user',
        created_at: created.created_at,
      },
    });
  } catch (err) {
    console.error('Register (memory) error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Registration failed. Please try again.' });
  }
};

/**
 * POST /api/auth/login
 * Body: { usernameOrEmail, password, rememberMe? }
 * Uses MongoDB when connected; otherwise in-memory store.
 */
export const login = async (req, res) => {
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ success: false, message: 'Server misconfiguration. JWT_SECRET is not set.' });
  }

  const { usernameOrEmail, password, rememberMe } = req.body;

  if (isDbConnected()) {
    try {
      const raw = (usernameOrEmail || '').trim();
      const emailCandidate = raw.toLowerCase();
      const user = await User.findOne({
        $or: [{ email: emailCandidate }, { username: emailCandidate }],
      }).select('+password');

      if (user) {
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
          return res.status(401).json({ success: false, message: 'Invalid username/email or password.' });
        }
        const expiresIn = rememberMe ? '30d' : process.env.JWT_EXPIRES_IN || '7d';
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn });
        return res.json({
          success: true,
          message: 'Login successful.',
          token,
          user: {
            uid: user.uid,
            username: user.username,
            email: user.email,
            phone: user.phone,
            role: user.role || 'user',
            created_at: user.createdAt,
          },
        });
      }
    } catch (err) {
      console.error('Login error:', err);
    }
  }

  // In-memory store (when DB not connected, or user not in DB e.g. registered in-memory)
  try {
    const user = memoryStore.findByEmailOrUsername(usernameOrEmail);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid username/email or password.' });
    }
    const isMatch = await memoryStore.verifyPassword(user, password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid username/email or password.' });
    }
    const token = generateMemoryToken(user.uid, rememberMe);
    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        uid: user.uid,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role || 'user',
        created_at: user.createdAt,
      },
    });
  } catch (err) {
    console.error('Login (memory) error:', err);
    return res.status(500).json({ success: false, message: err.message || 'Login failed. Please try again.' });
  }
};

/**
 * GET /api/auth/me (protected)
 * Returns current user from JWT (MongoDB or memory).
 */
export const getMe = async (req, res) => {
  res.json({
    success: true,
    user: {
      uid: req.user.uid,
      username: req.user.username,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role || 'user',
      created_at: req.user.createdAt,
    },
  });
};

/**
 * POST /api/auth/logout
 * Client should discard token; optional blacklist can be added later.
 */
export const logout = (req, res) => {
  res.json({ success: true, message: 'Logged out successfully.' });
};

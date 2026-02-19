import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const SALT_ROUNDS = 10;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '../../.data/memory-users.json');

const byUid = new Map();
const byEmail = new Map();
const byUsername = new Map();

function normalizeEmail(email) {
  return (email || '').toString().toLowerCase().trim();
}

function normalizeUsername(username) {
  return (username || '').toString().trim().toLowerCase();
}

function loadFromFile() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return;
    for (const u of list) {
      const user = {
        uid: u.uid,
        username: u.username,
        email: u.email,
        passwordHash: u.passwordHash,
        phone: u.phone || '',
        role: u.role || 'user',
        createdAt: new Date(u.createdAt),
        updatedAt: new Date(u.updatedAt || u.createdAt),
      };
      byUid.set(user.uid, user);
      byEmail.set(user.email, user);
      byUsername.set(user.username, user);
    }
  } catch {
    // no file or invalid – start empty
  }
}

function saveToFile() {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const list = Array.from(byUid.values()).map((u) => ({
      uid: u.uid,
      username: u.username,
      email: u.email,
      passwordHash: u.passwordHash,
      phone: u.phone,
      role: u.role || 'user',
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    }));
    fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 0), 'utf8');
  } catch (err) {
    console.error('Memory store save failed:', err.message);
  }
}

loadFromFile();

/**
 * Create user in memory (when MongoDB is unavailable). Persisted to file so it survives restart.
 */
export async function createUser({ username, email, password, phone = '', role = 'user' }) {
  const emailNorm = normalizeEmail(email);
  const usernameNorm = normalizeUsername(username);

  if (byEmail.has(emailNorm)) return null;
  if (byUsername.has(usernameNorm)) return null;

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const uid = uuidv4();
  const now = new Date();
  const user = {
    uid,
    username: usernameNorm,
    email: emailNorm,
    passwordHash,
    phone: (phone || '').toString().trim(),
    role,
    createdAt: now,
    updatedAt: now,
  };

  byUid.set(uid, user);
  byEmail.set(emailNorm, user);
  byUsername.set(usernameNorm, user);
  saveToFile();

  return {
    uid: user.uid,
    username: user.username,
    email: user.email,
    phone: user.phone,
    role: user.role,
    created_at: user.createdAt,
  };
}

/**
 * Find user by email or username (lowercase). Returns full user including passwordHash.
 */
export function findByEmailOrUsername(emailOrUsername) {
  const key = (emailOrUsername || '').toString().toLowerCase().trim();
  return byEmail.get(key) || byUsername.get(key) || null;
}

/**
 * Find user by uid. Returns same shape as Mongoose user (uid, username, email, phone, createdAt).
 */
export function findByUid(uid) {
  const user = byUid.get(uid);
  if (!user) return null;
  return {
    uid: user.uid,
    username: user.username,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };
}

/**
 * Verify password for a user record from findByEmailOrUsername.
 */
export async function verifyPassword(user, candidatePassword) {
  return bcrypt.compare(candidatePassword, user.passwordHash);
}

/**
 * List users for admin dashboard (shows hashed password only).
 */
export function listUsersForAdmin() {
  return Array.from(byUid.values())
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((u) => ({
      uid: u.uid,
      username: u.username,
      email: u.email,
      role: u.role || 'user',
      createdAt: u.createdAt,
      password: u.passwordHash,
    }));
}

/**
 * Update role for an existing user in fallback storage.
 */
export function updateUserRole(uid, role) {
  const user = byUid.get(uid);
  if (!user) return null;
  user.role = role;
  user.updatedAt = new Date();
  saveToFile();
  return {
    uid: user.uid,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    password: user.passwordHash,
  };
}

/**
 * Update role by username (normalized) for existing fallback user.
 */
export function updateUserRoleByUsername(username, role) {
  const key = normalizeUsername(username);
  const user = byUsername.get(key);
  if (!user) return null;
  user.role = role;
  user.updatedAt = new Date();
  saveToFile();
  return {
    uid: user.uid,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    password: user.passwordHash,
  };
}

/**
 * Current user count in fallback storage.
 */
export function countUsers() {
  return byUid.size;
}

/**
 * Clear all fallback users (in-memory + persisted file).
 * Development utility used by startup reset.
 */
export function clearAllUsers() {
  byUid.clear();
  byEmail.clear();
  byUsername.clear();
  saveToFile();
}

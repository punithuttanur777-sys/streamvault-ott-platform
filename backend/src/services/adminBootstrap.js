import { v4 as uuidv4 } from 'uuid';
import User from '../models/User.js';
import { isDbConnected } from '../config/db.js';
import {
  createUser,
  findByEmailOrUsername,
  updateUserRole,
} from '../store/memoryStore.js';

const DEFAULT_ADMIN = {
  email: 'admin@streamvault.com',
  username: 'admin',
  password: 'Admin@123',
  role: 'admin',
};

/**
 * Ensure a permanent default admin account exists.
 * - MongoDB: creates admin if missing; promotes matching account to admin
 * - Fallback memory storage: same behavior, persisted to file
 * - Idempotent and safe (no duplicates)
 */
export async function ensureDefaultAdminAccount() {
  const adminEmail = DEFAULT_ADMIN.email.toLowerCase().trim();
  const adminUsername = DEFAULT_ADMIN.username.toLowerCase().trim();

  // Fallback memory storage (always available)
  const memUser = findByEmailOrUsername(adminEmail) || findByEmailOrUsername(adminUsername);
  if (memUser) {
    if (memUser.role !== 'admin') {
      updateUserRole(memUser.uid, 'admin');
    }
  } else {
    await createUser({
      username: DEFAULT_ADMIN.username,
      email: DEFAULT_ADMIN.email,
      password: DEFAULT_ADMIN.password,
      role: 'admin',
      phone: '',
    });
  }

  // MongoDB path (when connected)
  if (!isDbConnected()) return;

  const dbUser = await User.findOne({
    $or: [{ email: adminEmail }, { username: adminUsername }],
  }).select('uid username email role');

  if (dbUser) {
    if (dbUser.role !== 'admin') {
      await User.updateOne({ _id: dbUser._id }, { $set: { role: 'admin' } });
    }
    return;
  }

  await User.create({
    uid: uuidv4(),
    username: adminUsername,
    email: adminEmail,
    password: DEFAULT_ADMIN.password, // hashed by model pre-save hook
    role: 'admin',
    phone: '',
  });
}

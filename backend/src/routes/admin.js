import express from 'express';
import { getAllUsers, updateUserRole } from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { catchAsync } from '../utils/catchAsync.js';

const router = express.Router();

router.get('/users', protect, adminOnly, catchAsync(getAllUsers));
router.patch('/users/:uid/role', protect, adminOnly, catchAsync(updateUserRole));

export default router;

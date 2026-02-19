import express from 'express';
import { protect } from '../middleware/auth.js';
import { catchAsync } from '../utils/catchAsync.js';
import { makeCurrentUserAdmin } from '../controllers/devController.js';

const router = express.Router();

router.post('/make-admin', protect, catchAsync(makeCurrentUserAdmin));

export default router;

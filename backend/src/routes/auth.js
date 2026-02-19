import express from 'express';
import {
  register,
  login,
  getMe,
  logout,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { registerValidation, loginValidation, validate } from '../utils/validation.js';
import { catchAsync } from '../utils/catchAsync.js';

const router = express.Router();

router.post('/register', registerValidation, validate, catchAsync(register));
router.post('/login', loginValidation, validate, catchAsync(login));
router.get('/me', protect, catchAsync(getMe));
router.post('/logout', logout);

export default router;

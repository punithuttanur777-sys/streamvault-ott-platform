import { body, validationResult } from 'express-validator';

/**
 * Validation rules for registration.
 */
export const registerValidation = [
  body('username')
    .trim()
    .isLength({ min: 2, max: 32 })
    .withMessage('Username must be 2–32 characters')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username can only contain letters, numbers, underscore, hyphen'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('phone').optional().trim().isLength({ max: 20 }).withMessage('Phone max 20 characters'),
];

/**
 * Validation rules for login (username or email + password).
 */
export const loginValidation = [
  body('usernameOrEmail')
    .trim()
    .notEmpty()
    .withMessage('Username or email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

/**
 * Middleware: send 400 with validation errors if any.
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

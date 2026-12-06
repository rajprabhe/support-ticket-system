import { body } from 'express-validator';

const PASSWORD_MESSAGE =
  'Password must be 8–72 characters and include an uppercase letter, a lowercase letter and a number.';

export const registerRules = [
  body('name')
    .isString().withMessage('Full name is required.').bail()
    .trim()
    .isLength({ min: 2, max: 80 }).withMessage('Full name must be between 2 and 80 characters.'),
  body('email')
    .isString().withMessage('Email is required.').bail()
    .trim()
    .isLength({ max: 254 }).withMessage('Email is too long.').bail()
    .isEmail().withMessage('Enter a valid email address.')
    .toLowerCase(),
  body('password')
    .isString().withMessage('Password is required.').bail()
    .custom((value: string) => Buffer.byteLength(value, 'utf8') <= 72) // bcrypt only hashes the first 72 bytes
    .withMessage(PASSWORD_MESSAGE).bail()
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/).withMessage(PASSWORD_MESSAGE),
  body('confirmPassword')
    .isString().withMessage('Please confirm your password.').bail()
    .custom((value: string, { req }) => value === req.body.password)
    .withMessage('Passwords do not match.'),
  // `role` (or any other extra field) is intentionally never validated or read.
];

export const loginRules = [
  body('email')
    .isString().withMessage('Email is required.').bail()
    .trim()
    .isEmail().withMessage('Enter a valid email address.')
    .toLowerCase(),
  body('password')
    .isString().withMessage('Password is required.').bail()
    .notEmpty().withMessage('Password is required.')
    .isLength({ max: 200 }).withMessage('Password is too long.'),
  body('remember').optional().isBoolean().withMessage('Invalid value.').toBoolean(),
];

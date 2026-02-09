import { body, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

export const askJijiValidation = [
  body('query')
    .trim()
    .notEmpty()
    .withMessage('Query is required')
    .isLength({ min: 3, max: 500 })
    .withMessage('Query must be between 3 and 500 characters')
    .matches(/^[a-zA-Z0-9\s\?\.\,\!\-\'\"]+$/)
    .withMessage('Query contains invalid characters'),
  
  body('userId')
    .optional()
    .isUUID()
    .withMessage('Invalid user ID format'),
  
  body('sessionId')
    .optional()
    .isString()
    .isLength({ max: 100 })
    .withMessage('Session ID must be a string with max 100 characters'),

  validate
];

export const feedbackValidation = [
  body('queryId')
    .notEmpty()
    .withMessage('Query ID is required')
    .isUUID()
    .withMessage('Invalid query ID format'),
  
  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('feedbackText')
    .optional()
    .isString()
    .isLength({ max: 1000 })
    .withMessage('Feedback text must not exceed 1000 characters'),

  validate
];

export default { validate, askJijiValidation, feedbackValidation };
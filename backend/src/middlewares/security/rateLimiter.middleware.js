import rateLimit from 'express-rate-limit';
import { config } from '../../config/app.config.js';
import { ERROR_CODES } from '../../constants/error.constants.js';

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: ERROR_CODES.INTERNAL_ERROR, message: 'Too many requests' } },
});

export const uploadRateLimiter = rateLimit({
  windowMs: config.UPLOAD_RATE_LIMIT_WINDOW_MS,
  max: config.UPLOAD_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: ERROR_CODES.UPLOAD_LIMIT_EXCEEDED, message: 'Upload limit exceeded. Try again later.' },
  },
});

import rateLimit from 'express-rate-limit';
import { env } from '../config/environment.js';

export const analysisLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  message: {
    error: 'Too many requests',
    message: 'Too many analysis requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

export const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 50,
  message: {
    error: 'Too many uploads',
    message: 'Too many file uploads from this IP, please try again later.'
  }
});
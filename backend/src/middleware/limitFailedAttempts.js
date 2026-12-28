import { rateLimit } from 'express-rate-limit';

// Slows down password guessing: 20 failed attempts per IP address in 15 minutes.
export function limitFailedAttempts() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many attempts. Please try again in 15 minutes.' },
  });
}

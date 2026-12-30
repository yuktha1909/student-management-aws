import { Router } from 'express';
import { limitFailedAttempts, limitResetRequests } from '../middleware/limitFailedAttempts.js';

export function authRoutes(authController, passwordResetController) {
  const router = Router();
  router.post('/register', limitFailedAttempts(), authController.register);
  router.post('/login', limitFailedAttempts(), authController.login);
  router.post('/logout', authController.logout);
  router.post('/forgot-password', limitResetRequests(), passwordResetController.request);
  router.post('/reset-password', limitFailedAttempts(), passwordResetController.reset);
  return router;
}

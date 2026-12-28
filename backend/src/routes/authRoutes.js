import { Router } from 'express';
import { limitFailedAttempts } from '../middleware/limitFailedAttempts.js';

export function authRoutes(authController) {
  const router = Router();
  router.post('/register', limitFailedAttempts(), authController.register);
  router.post('/login', limitFailedAttempts(), authController.login);
  router.post('/logout', authController.logout);
  return router;
}

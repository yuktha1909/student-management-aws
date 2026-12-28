import express from 'express';
import cookieParser from 'cookie-parser';
import { UserRepository } from './repositories/UserRepository.js';
import { ProfileRepository } from './repositories/ProfileRepository.js';
import { AuthService } from './services/AuthService.js';
import { ProfileService } from './services/ProfileService.js';
import { AuthController } from './controllers/AuthController.js';
import { ProfileController } from './controllers/ProfileController.js';
import { authRoutes } from './routes/authRoutes.js';
import { profileRoutes } from './routes/profileRoutes.js';
import { requireLogin } from './middleware/requireLogin.js';
import { requireSameOrigin } from './middleware/requireSameOrigin.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

// Connects all the parts. Kept apart from server.js so tests can use it too.
export function createApp(pool, settings) {
  const authService = new AuthService(new UserRepository(pool), settings.jwtSecret);
  const profileService = new ProfileService(new ProfileRepository(pool));
  const authController = new AuthController(authService, settings.cookieSecure);
  const profileController = new ProfileController(profileService);

  const app = express();
  app.disable('x-powered-by');
  // Nginx runs on the same machine; trust it to report the visitor's IP address.
  app.set('trust proxy', 'loopback');

  // Middleware runs from top to bottom for every request.
  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store'); // never cache private data
    next();
  });
  app.use(requireSameOrigin(settings.appOrigin));
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  app.use('/api/auth', authRoutes(authController));
  app.use('/api', profileRoutes(profileController, requireLogin(authService)));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

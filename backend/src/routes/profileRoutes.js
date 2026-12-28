import { Router } from 'express';

export function profileRoutes(profileController, loginRequired) {
  const router = Router();
  router.get('/career-interests', loginRequired, profileController.listCareerInterests);
  router.post('/profile', loginRequired, profileController.create);
  router.put('/profile', loginRequired, profileController.update);
  router.get('/profile', loginRequired, profileController.view);
  return router;
}

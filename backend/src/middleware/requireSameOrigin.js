import { ForbiddenError } from '../errors/errors.js';

// CSRF protection: another website must not be able to submit requests
// using a student's login cookie. Browsers add the Origin header to every
// POST, and a web page cannot fake it. This works with SameSite=Strict cookies.
export function requireSameOrigin(appOrigin) {
  return (req, res, next) => {
    const onlyReadsData = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
    if (!onlyReadsData && req.get('Origin') !== appOrigin) {
      throw new ForbiddenError('Request blocked: unexpected origin');
    }
    next();
  };
}

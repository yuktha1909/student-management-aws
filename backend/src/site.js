import path from 'node:path';
import express from 'express';

// Serves the built React pages and the API from one address, as Vite does
// during development. This is why the login cookie works without CORS.
export function createSite(api, publicFolder) {
  const site = express();
  site.disable('x-powered-by');

  site.use((req, res, next) => {
    if (/^\/api(\/|$)/i.test(req.path)) return api(req, res);
    return next();
  });

  // Vite puts a hash in these file names, so a changed file gets a new name.
  site.use('/assets', express.static(path.join(publicFolder, 'assets'), {
    immutable: true,
    maxAge: '1y',
    fallthrough: false,
  }));
  site.use(express.static(publicFolder, { index: false }));

  // Addresses such as /profile/edit are pages inside React, not real files.
  site.use((req, res, next) => {
    const isPage = ['GET', 'HEAD'].includes(req.method) && !path.basename(req.path).includes('.');
    if (!isPage) return next();
    res.set('Cache-Control', 'no-cache'); // always check for a newer version
    return res.sendFile('index.html', { root: publicFolder });
  });

  // Express recognises an error handler by its four parameters.
  site.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    if (status === 500) console.error(error.stack);
    return res.sendStatus(status);
  });
  return site;
}

// Render's visitors arrive through Cloudflare, which puts the visitor's real IP
// address in its own header. Any address the visitor claims is thrown away, so
// the limit on failed logins cannot be avoided by sending a fake one.
export function createRenderSite(api, publicFolder) {
  api.set('trust proxy', 1);
  const site = express();
  site.disable('x-powered-by');
  site.use((req, res, next) => {
    const visitorIp = req.get('CF-Connecting-IP');
    if (visitorIp) req.headers['x-forwarded-for'] = visitorIp;
    else delete req.headers['x-forwarded-for'];
    next();
  });
  site.use(createSite(api, publicFolder));
  return site;
}

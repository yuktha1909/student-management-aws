import { AppError, NotFoundError } from '../errors/errors.js';

export function notFound() {
  throw new NotFoundError('This address does not exist');
}

// Express recognises an error handler by its four parameters.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof AppError) {
    return res.status(error.statusCode).json(error.toResponse());
  }

  // Raised by express.json(), for example for badly formed JSON.
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: 'The request could not be read' });
  }

  // Only the stack is logged: database errors have a "detail" property
  // that can contain private values. The user sees a general message.
  console.error(error.stack);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
}

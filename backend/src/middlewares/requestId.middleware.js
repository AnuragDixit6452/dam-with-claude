import { createId } from '@paralleldrive/cuid2';

/** Attaches a correlation ID to every request. Must be first middleware in the stack. */
export const requestIdMiddleware = (req, res, next) => {
  req.id = req.headers['x-request-id'] || createId();
  res.setHeader('X-Request-Id', req.id);
  next();
};

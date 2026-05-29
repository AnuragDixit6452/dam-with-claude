import { NotFoundError } from '../../shared/errors/NotFoundError.js';

export const notFoundMiddleware = (req, res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.path}`));
};

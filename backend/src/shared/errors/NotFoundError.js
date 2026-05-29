import { AppError } from './AppError.js';

export class NotFoundError extends AppError {
  /** @param {string} [resource] */
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

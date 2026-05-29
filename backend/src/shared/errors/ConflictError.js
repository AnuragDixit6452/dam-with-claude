import { AppError } from './AppError.js';

export class ConflictError extends AppError {
  /** @param {string} [message] */
  constructor(message = 'Resource already exists') {
    super(message, 409, 'CONFLICT');
  }
}

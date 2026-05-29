import { AppError } from './AppError.js';

export class ValidationError extends AppError {
  /**
   * @param {string} message
   * @param {Record<string, string[]>} [details] Zod flattened field errors
   */
  constructor(message = 'Validation failed', details = {}) {
    super(message, 400, 'VALIDATION_ERROR');
    this.details = details;
  }
}

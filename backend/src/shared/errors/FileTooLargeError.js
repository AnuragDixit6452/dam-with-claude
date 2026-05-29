import { AppError } from './AppError.js';

export class FileTooLargeError extends AppError {
  /** @param {number} [maxMb] */
  constructor(maxMb = 100) {
    super(`File exceeds the maximum allowed size of ${maxMb}MB`, 413, 'FILE_TOO_LARGE');
  }
}

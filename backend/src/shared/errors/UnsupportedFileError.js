import { AppError } from './AppError.js';

export class UnsupportedFileError extends AppError {
  /** @param {string} [mimeType] */
  constructor(mimeType = '') {
    super(
      `Unsupported file type${mimeType ? `: ${mimeType}` : ''}`,
      415,
      'UNSUPPORTED_FILE_TYPE',
    );
  }
}

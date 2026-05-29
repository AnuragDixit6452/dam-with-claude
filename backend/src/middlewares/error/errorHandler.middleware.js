import multer from 'multer';
import { AppError } from '../../shared/errors/AppError.js';
import { FileTooLargeError } from '../../shared/errors/FileTooLargeError.js';
import { UnsupportedFileError } from '../../shared/errors/UnsupportedFileError.js';
import { failure } from '../../shared/utils/responseFormatter.js';
import { logger } from '../../config/logger.config.js';
import { config } from '../../config/app.config.js';
import { ERROR_CODES } from '../../constants/error.constants.js';

// ADR: Must be registered with 4 parameters so Express recognises it as an error handler.
// eslint-disable-next-line no-unused-vars
export const errorHandlerMiddleware = (err, req, res, next) => {
  const requestId = req.id || 'unknown';

  // Translate Multer errors into our AppError hierarchy before logging
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      const appErr = new FileTooLargeError(config.MAX_FILE_SIZE_MB);
      return res
        .status(appErr.statusCode)
        .json(failure(appErr.errorCode, appErr.message, requestId));
    }
    return res.status(400).json(failure('MULTER_ERROR', err.message, requestId));
  }

  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error('Non-operational error', { error: err.message, stack: err.stack, requestId });
    }

    return res.status(err.statusCode).json(
      failure(
        err.errorCode,
        // Sanitise non-operational error messages in production
        err.isOperational || config.NODE_ENV !== 'production'
          ? err.message
          : 'An unexpected error occurred',
        requestId,
        err.details,
      ),
    );
  }

  // Unknown / programmer error
  logger.error('Unhandled error', { error: err.message, stack: err.stack, requestId });

  res.status(500).json(
    failure(
      ERROR_CODES.INTERNAL_ERROR,
      config.NODE_ENV === 'production' ? 'An unexpected error occurred' : err.message,
      requestId,
    ),
  );
};

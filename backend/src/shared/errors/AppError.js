/**
 * Base application error. All custom errors extend this.
 * isOperational = true means the error is expected and safe to expose to clients.
 * isOperational = false means it is a programmer error — crash in production.
 */
export class AppError extends Error {
  /**
   * @param {string} message
   * @param {number} statusCode
   * @param {string} errorCode
   * @param {boolean} [isOperational=true]
   */
  constructor(message, statusCode, errorCode, isOperational = true) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

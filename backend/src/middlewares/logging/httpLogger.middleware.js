import morgan from 'morgan';
import { logger } from '../../config/logger.config.js';

const stream = {
  write: (message) => logger.http(message.trim()),
};

export const httpLoggerMiddleware = morgan('combined', { stream });

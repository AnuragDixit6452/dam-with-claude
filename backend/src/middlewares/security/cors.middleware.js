import cors from 'cors';
import { config } from '../../config/app.config.js';

const corsOptions = {
  origin: config.ALLOWED_ORIGINS.split(',').map((o) => o.trim()),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-Request-Id', 'Authorization'],
  credentials: true,
};

export const corsMiddleware = cors(corsOptions);

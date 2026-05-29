import { PrismaClient } from '@prisma/client';
import { config } from './app.config.js';

// ADR: Singleton pattern — one PrismaClient instance per process.
// Prisma manages its own connection pool; creating multiple instances wastes connections.
const prisma = new PrismaClient({
  log:
    config.NODE_ENV === 'development'
      ? ['query', 'warn', 'error']
      : ['warn', 'error'],
});

export { prisma };

import express from 'express';
import { createYoga } from 'graphql-yoga';
import { requestIdMiddleware } from './middlewares/requestId.middleware.js';
import { helmetMiddleware } from './middlewares/security/helmet.middleware.js';
import { corsMiddleware } from './middlewares/security/cors.middleware.js';
import { globalRateLimiter } from './middlewares/security/rateLimiter.middleware.js';
import { httpLoggerMiddleware } from './middlewares/logging/httpLogger.middleware.js';
import { notFoundMiddleware } from './middlewares/error/notFound.middleware.js';
import { errorHandlerMiddleware } from './middlewares/error/errorHandler.middleware.js';
import { uploadRouter } from './modules/upload/upload.routes.js';
import { filesRouter } from './modules/files/files.routes.js';
import { schema } from './graphql/schema/index.js';
import { createContext } from './graphql/context.js';
import { prisma } from './config/database.config.js';
import { config } from './config/app.config.js';

export function createApp() {
  const app = express();

  // ── Middleware stack (order is load-bearing) ──────────────────────────────
  app.use(requestIdMiddleware);                         // 1. Correlation ID — must be first
  app.use(helmetMiddleware);                            // 2. Security headers
  app.use(corsMiddleware);                              // 3. CORS
  app.use('/api/', globalRateLimiter);                 // 4. Rate limiting
  app.use(express.json({ limit: '10kb' }));            // 5. JSON body (small — uploads are multipart)
  app.use(httpLoggerMiddleware);                        // 6. HTTP access log

  // ── Health check ─────────────────────────────────────────────────────────
  app.get('/api/health', async (req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({
        status: 'ok',
        uptime: process.uptime(),
        version: process.env.npm_package_version ?? '1.0.0',
        environment: config.NODE_ENV,
      });
    } catch {
      res.status(503).json({ status: 'degraded', db: 'unreachable' });
    }
  });

  // ── REST routes ───────────────────────────────────────────────────────────
  app.use('/api', uploadRouter);
  app.use('/api', filesRouter);

  // ── GraphQL (graphql-yoga — handles GET playground + POST queries) ────────
  const yoga = createYoga({
    schema,
    context: createContext,
    graphqlEndpoint: '/graphql',
    // Playground only in development
    graphiql: config.NODE_ENV !== 'production',
    maskedErrors: {
      // Strip stack traces in production; expose message for operational errors
      isDev: config.NODE_ENV !== 'production',
    },
  });

  app.use('/graphql', yoga);

  // ── Error handling (must be last) ─────────────────────────────────────────
  app.use(notFoundMiddleware);
  app.use(errorHandlerMiddleware);

  return app;
}

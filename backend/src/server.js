import { createApp } from './app.js';
import { config } from './config/app.config.js';
import { logger } from './config/logger.config.js';
import { prisma } from './config/database.config.js';

const app = createApp();

const server = app.listen(config.PORT, () => {
  logger.info(`🚀 DAM API running on http://localhost:${config.PORT}`);
  logger.info(`📊 GraphQL playground at http://localhost:${config.PORT}/graphql`);
  logger.info(`🌿 Environment: ${config.NODE_ENV}`);
});

// ── Graceful shutdown ──────────────────────────────────────────────────────
async function shutdown(signal) {
  logger.info(`${signal} received — shutting down gracefully`);
  server.close(async () => {
    await prisma.$disconnect();
    logger.info('Server closed and DB disconnected');
    process.exit(0);
  });

  // Force exit after 10s if graceful shutdown stalls
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10_000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

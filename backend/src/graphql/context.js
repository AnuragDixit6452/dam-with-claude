import { createId } from '@paralleldrive/cuid2';
import { prisma } from '../config/database.config.js';
import { assetService } from '../services/asset.service.js';
import { tagService } from '../services/tag.service.js';

/**
 * Builds the GraphQL context injected into every resolver.
 * Resolvers receive services, not raw Prisma — preserving the layered architecture.
 */
export function createContext({ request }) {
  return {
    prisma,
    assetService,
    tagService,
    requestId: request.headers.get('x-request-id') ?? createId(),
  };
}

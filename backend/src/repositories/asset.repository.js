import { prisma } from '../config/database.config.js';

// ADR: Repositories contain Prisma calls ONLY. No business logic lives here.
// Services call repositories; nothing else does.
// All returned objects are plain JS objects (spread from Prisma results).

const ASSET_WITH_TAGS = {
  id: true,
  filename: true,
  storagePath: true,
  publicUrl: true,
  mimeType: true,
  fileType: true,
  size: true,
  width: true,
  height: true,
  duration: true,
  description: true,
  uploadedAt: true,
  updatedAt: true,
  deletedAt: true,
  tags: {
    select: {
      tag: {
        select: { id: true, name: true, label: true },
      },
    },
  },
};

function normaliseAsset(raw) {
  if (!raw) return null;
  return {
    ...raw,
    tags: raw.tags.map((at) => at.tag),
  };
}

/**
 * Builds a Prisma `where` clause from a GraphQL AssetFilterInput.
 * @param {object} [filter]
 */
function buildWhereClause(filter = {}) {
  const where = { deletedAt: null };

  if (filter.fileType?.length) {
    where.fileType = { in: filter.fileType };
  }

  if (filter.tags?.length) {
    where.tags = { some: { tag: { name: { in: filter.tags } } } };
  }

  if (filter.search) {
    // TODO: migrate to pg_trgm or tsvector for production-scale full-text search
    where.OR = [
      { filename: { contains: filter.search, mode: 'insensitive' } },
      { description: { contains: filter.search, mode: 'insensitive' } },
      { tags: { some: { tag: { label: { contains: filter.search, mode: 'insensitive' } } } } },
    ];
  }

  if (filter.uploadedAfter) {
    where.uploadedAt = { ...where.uploadedAt, gte: new Date(filter.uploadedAfter) };
  }

  if (filter.uploadedBefore) {
    where.uploadedAt = { ...where.uploadedAt, lte: new Date(filter.uploadedBefore) };
  }

  return where;
}

const ORDER_BY_MAP = {
  UPLOADED_AT_ASC:  { uploadedAt: 'asc' },
  UPLOADED_AT_DESC: { uploadedAt: 'desc' },
  SIZE_ASC:         { size: 'asc' },
  SIZE_DESC:        { size: 'desc' },
  FILENAME_ASC:     { filename: 'asc' },
  FILENAME_DESC:    { filename: 'desc' },
};

export const assetRepository = {
  async create({ id, filename, storagePath, publicUrl, mimeType, fileType, size, width, height, duration, description, tagIds }) {
    const raw = await prisma.asset.create({
      data: {
        id,
        filename,
        storagePath,
        publicUrl,
        mimeType,
        fileType,
        size,
        width,
        height,
        duration,
        description,
        tags: tagIds?.length
          ? { create: tagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })) }
          : undefined,
      },
      select: ASSET_WITH_TAGS,
    });
    return normaliseAsset(raw);
  },

  async findById(id) {
    const raw = await prisma.asset.findUnique({
      where: { id },
      select: ASSET_WITH_TAGS,
    });
    return normaliseAsset(raw);
  },

  /**
   * Cursor-based pagination using Prisma's native cursor support.
   * Cursor is base64-encoded asset ID.
   * ADR: Cursor pagination chosen over offset — offset pagination is O(n) on large tables
   * and produces inconsistent results when items are inserted during pagination.
   *
   * @param {{ filter?: object, orderBy?: string, first: number, after?: string }} params
   */
  async findMany({ filter = {}, orderBy, first, after }) {
    const where = buildWhereClause(filter);
    const take = first + 1; // fetch one extra to determine hasNextPage

    let cursor;
    if (after) {
      const decodedId = Buffer.from(after, 'base64').toString('utf8');
      cursor = { id: decodedId };
    }

    const raws = await prisma.asset.findMany({
      where,
      orderBy: ORDER_BY_MAP[orderBy] ?? { uploadedAt: 'desc' },
      take,
      cursor,
      skip: cursor ? 1 : 0,
      select: ASSET_WITH_TAGS,
    });

    return raws.map(normaliseAsset);
  },

  async count(filter = {}) {
    return prisma.asset.count({ where: buildWhereClause(filter) });
  },

  async update(id, { description, tagIds }) {
    const raw = await prisma.asset.update({
      where: { id },
      data: {
        description,
        // Full replace: delete all existing tag relations then create new ones
        tags: tagIds !== undefined
          ? {
              deleteMany: {},
              create: tagIds.map((tagId) => ({ tag: { connect: { id: tagId } } })),
            }
          : undefined,
      },
      select: ASSET_WITH_TAGS,
    });
    return normaliseAsset(raw);
  },

  async softDelete(id) {
    await prisma.asset.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  },

  async addTag(assetId, tagId) {
    await prisma.assetTag.upsert({
      where: { assetId_tagId: { assetId, tagId } },
      create: { assetId, tagId },
      update: {},
    });
    const raw = await prisma.asset.findUnique({ where: { id: assetId }, select: ASSET_WITH_TAGS });
    return normaliseAsset(raw);
  },

  async removeTag(assetId, tagId) {
    await prisma.assetTag.deleteMany({ where: { assetId, tagId } });
    const raw = await prisma.asset.findUnique({ where: { id: assetId }, select: ASSET_WITH_TAGS });
    return normaliseAsset(raw);
  },
};

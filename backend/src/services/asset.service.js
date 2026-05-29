import { assetRepository } from '../repositories/asset.repository.js';
import { tagRepository } from '../repositories/tag.repository.js';
import { storageService } from './storage/storage.factory.js';
import { slugify } from '../shared/utils/slugify.js';
import { NotFoundError } from '../shared/errors/NotFoundError.js';
import { logger } from '../config/logger.config.js';

export const assetService = {
  /**
   * Cursor-paginated asset list with optional filter, search, and sort.
   * Returns an AssetConnection shape matching the GraphQL schema.
   */
  async findMany({ filter = {}, orderBy, first = 20, after } = {}) {
    const limit = Math.min(first, 100);
    const rows = await assetRepository.findMany({ filter, orderBy, first: limit, after });
    const hasNextPage = rows.length > limit;
    const edges = hasNextPage ? rows.slice(0, limit) : rows;
    const totalCount = await assetRepository.count(filter);

    return {
      edges: edges.map((node) => ({
        node,
        cursor: Buffer.from(node.id).toString('base64'),
      })),
      pageInfo: {
        hasNextPage,
        hasPreviousPage: !!after,
        startCursor: edges[0] ? Buffer.from(edges[0].id).toString('base64') : null,
        endCursor: edges[edges.length - 1]
          ? Buffer.from(edges[edges.length - 1].id).toString('base64')
          : null,
      },
      totalCount,
    };
  },

  async findById(id) {
    const asset = await assetRepository.findById(id);
    if (!asset || asset.deletedAt) throw new NotFoundError('Asset');
    return asset;
  },

  /**
   * Updates description and/or tags on an asset.
   * Tags input is a full replace — pass an empty array to remove all tags.
   * ADR: Full-replace semantics chosen over delta to keep client logic simple.
   * The client always sends the desired end-state, not a diff.
   */
  async updateAsset(id, { description, tags }) {
    const asset = await assetRepository.findById(id);
    if (!asset || asset.deletedAt) throw new NotFoundError('Asset');

    let tagIds;
    if (tags !== undefined) {
      tagIds = await this._resolveTagIds(tags);
    }

    return assetRepository.update(id, {
      description: description !== undefined ? description : asset.description,
      tagIds,
    });
  },

  /**
   * Soft-deletes an asset and removes its file from storage.
   * ADR: Soft delete preserves the audit trail. Storage is freed immediately
   * because binary files don't benefit from retention the way metadata does.
   */
  async deleteAsset(id) {
    const asset = await assetRepository.findById(id);
    if (!asset || asset.deletedAt) throw new NotFoundError('Asset');

    await storageService.delete(asset.storagePath);
    await assetRepository.softDelete(id);
    logger.info(`Asset soft-deleted: ${id}`);
    return true;
  },

  async addTag(assetId, tagId) {
    const asset = await assetRepository.findById(assetId);
    if (!asset || asset.deletedAt) throw new NotFoundError('Asset');
    const tag = await tagRepository.findById(tagId);
    if (!tag) throw new NotFoundError('Tag');
    return assetRepository.addTag(assetId, tagId);
  },

  async removeTag(assetId, tagId) {
    const asset = await assetRepository.findById(assetId);
    if (!asset || asset.deletedAt) throw new NotFoundError('Asset');
    return assetRepository.removeTag(assetId, tagId);
  },

  async _resolveTagIds(tagSlugs) {
    return Promise.all(
      tagSlugs.map(async (slug) => {
        const name = slugify(slug);
        const existing = await tagRepository.findByName(name);
        if (existing) return existing.id;
        const label = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        const created = await tagRepository.create({ name, label });
        return created.id;
      }),
    );
  },
};

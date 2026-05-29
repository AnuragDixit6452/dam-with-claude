import { createId } from '@paralleldrive/cuid2';
import { storageService } from '../../services/storage/storage.factory.js';
import { assetRepository } from '../../repositories/asset.repository.js';
import { tagRepository } from '../../repositories/tag.repository.js';
import { ALLOWED_MIME_TYPES } from '../../constants/fileTypes.constants.js';
import {
  extractImageMetadata,
  extractVideoMetadata,
} from '../../shared/utils/metadataExtractor.js';
import { slugify } from '../../shared/utils/slugify.js';
import { ValidationError } from '../../shared/errors/ValidationError.js';
import { logger } from '../../config/logger.config.js';

/**
 * Orchestrates the full upload pipeline:
 * file validation → storage write → metadata extraction → DB record creation → tag linking.
 *
 * ADR: UploadService owns the business flow. It delegates storage to StorageService
 * and persistence to repositories. It never writes to fs directly.
 */
export const uploadService = {
  /**
   * @param {import('express').Request['file']} file - Multer file (memoryStorage buffer)
   * @param {{ description?: string, tags?: string[] }} body
   * @returns {Promise<import('@prisma/client').Asset>}
   */
  async processUpload(file, body) {
    if (!file) throw new ValidationError('No file provided');

    const mimeMeta = ALLOWED_MIME_TYPES[file.mimetype];
    const assetId = createId();

    // 1. Persist file via storage abstraction
    const { storagePath, publicUrl } = await storageService.save(file, mimeMeta.subdir, assetId);

    // 2. Extract type-specific metadata
    let width = null;
    let height = null;
    let duration = null;

    if (mimeMeta.fileType === 'IMAGE') {
      ({ width, height } = await extractImageMetadata(file.buffer));
    } else if (mimeMeta.fileType === 'VIDEO') {
      ({ duration } = extractVideoMetadata());
    }

    // 3. Resolve tags — create new ones, connect existing ones
    const tagIds = await this._resolveTagIds(body.tags ?? []);

    // 4. Persist asset record
    const asset = await assetRepository.create({
      id: assetId,
      filename: file.originalname,
      storagePath,
      publicUrl,
      mimeType: file.mimetype,
      fileType: mimeMeta.fileType,
      size: file.size,
      width,
      height,
      duration,
      description: body.description ?? null,
      tagIds,
    });

    logger.info(`Asset created: ${assetId} (${file.originalname})`);
    return asset;
  },

  /**
   * Resolves tag slugs to IDs, creating missing tags on the fly.
   * @param {string[]} tagSlugs
   * @returns {Promise<string[]>}
   */
  async _resolveTagIds(tagSlugs) {
    if (!tagSlugs.length) return [];

    return Promise.all(
      tagSlugs.map(async (slug) => {
        const name = slugify(slug);
        const existing = await tagRepository.findByName(name);
        if (existing) return existing.id;
        const created = await tagRepository.create({
          name,
          label: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        });
        return created.id;
      }),
    );
  },
};

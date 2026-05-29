import fs from 'fs';
import fsPromises from 'fs/promises';
import path from 'path';
import { UPLOAD_DIRS } from '../../config/storage.config.js';
import { AppError } from '../../shared/errors/AppError.js';
import { ERROR_CODES } from '../../constants/error.constants.js';
import { ALLOWED_MIME_TYPES } from '../../constants/fileTypes.constants.js';

/**
 * LocalStorageService — implements the StorageService interface for local disk.
 * Swap this class for S3StorageService by updating storage.factory.js only.
 */
export class LocalStorageService {
  /**
   * Writes the multer buffer to the correct subdirectory under uploads/.
   * Using the pre-assigned assetId as the filename keeps publicUrl and storagePath
   * in sync without a second DB lookup during file serving.
   *
   * @param {import('express').Request['file']} file - Multer file object (memoryStorage)
   * @param {string} subdir - 'images' | 'pdfs' | 'videos'
   * @param {string} assetId - Pre-generated cuid used as both DB id and filename
   * @returns {Promise<import('./storage.interface.js').StorageResult>}
   */
  async save(file, subdir, assetId) {
    const meta = ALLOWED_MIME_TYPES[file.mimetype];
    if (!meta) {
      throw new AppError('Unsupported MIME type reached storage layer', 415, ERROR_CODES.UNSUPPORTED_FILE_TYPE);
    }

    const filename = `${assetId}.${meta.ext}`;
    const absolutePath = path.join(UPLOAD_DIRS[subdir], filename);

    try {
      await fsPromises.writeFile(absolutePath, file.buffer);
    } catch (err) {
      throw new AppError(`Storage write failed: ${err.message}`, 500, ERROR_CODES.STORAGE_FAILURE, false);
    }

    return {
      storagePath: `${subdir}/${filename}`,
      publicUrl: `/api/files/${assetId}`,
      filename,
    };
  }

  /**
   * Removes a file from local disk. Called on soft-delete to free storage.
   * @param {string} storagePath - Relative path from uploads root e.g. "images/abc.jpg"
   */
  async delete(storagePath) {
    const absolutePath = path.join(UPLOAD_DIRS[storagePath.split('/')[0]], path.basename(storagePath));
    try {
      await fsPromises.unlink(absolutePath);
    } catch (err) {
      // ENOENT is acceptable — file may have already been removed
      if (err.code !== 'ENOENT') {
        throw new AppError(`Storage delete failed: ${err.message}`, 500, ERROR_CODES.STORAGE_FAILURE, false);
      }
    }
  }

  /**
   * Opens a readable stream for binary serving.
   * @param {string} storagePath
   * @returns {import('stream').Readable}
   */
  createReadStream(storagePath) {
    const parts = storagePath.split('/');
    const subdir = parts[0];
    const filename = parts.slice(1).join('/');
    const absolutePath = path.join(UPLOAD_DIRS[subdir], filename);
    return fs.createReadStream(absolutePath);
  }
}

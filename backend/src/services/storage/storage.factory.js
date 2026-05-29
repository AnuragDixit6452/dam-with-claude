import { config } from '../../config/app.config.js';
import { LocalStorageService } from './local.storage.js';

/**
 * Returns the active StorageService implementation based on STORAGE_PROVIDER env var.
 * ADR: Open/Closed principle — adding S3 support only requires adding a new class
 * and one `case` here, with zero changes to upload or service logic.
 *
 * @returns {import('./storage.interface.js').StorageService}
 */
export function createStorageService() {
  switch (config.STORAGE_PROVIDER) {
    case 'local':
      return new LocalStorageService();
    // case 's3':
    //   return new S3StorageService();
    default:
      throw new Error(`Unknown STORAGE_PROVIDER: ${config.STORAGE_PROVIDER}`);
  }
}

// Singleton — one instance shared across the app lifetime
export const storageService = createStorageService();

/**
 * StorageService interface definition (JSDoc contract).
 * Any storage implementation (local, S3, GCS) must satisfy this shape.
 * Swap implementations in storage.factory.js without touching business logic.
 *
 * @typedef {Object} StorageResult
 * @property {string} storagePath  - Relative path: "images/abc123.jpg"
 * @property {string} publicUrl    - Client-facing URL: "/api/files/<assetId>"
 * @property {string} filename     - Generated filename with extension
 *
 * @typedef {Object} StorageService
 * @property {function(file: import('express').Request['file'], subdir: string, assetId: string): Promise<StorageResult>} save
 * @property {function(storagePath: string): Promise<void>} delete
 * @property {function(storagePath: string): import('stream').Readable} createReadStream
 */

// This file is interface documentation only — no runtime exports.
export {};

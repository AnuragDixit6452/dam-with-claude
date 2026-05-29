import multer from 'multer';
import { ALLOWED_MIME_TYPES } from '../../constants/fileTypes.constants.js';
import { UnsupportedFileError } from '../../shared/errors/UnsupportedFileError.js';
import { config } from '../../config/app.config.js';

// ADR: memoryStorage keeps the file as a Buffer, which the StorageService then persists.
// This preserves the storage abstraction — the upload layer never writes to disk directly.
// Trade-off: large files (up to 100MB) occupy heap during the request.
// TODO: For production scale, replace with a streaming storage engine to avoid buffering.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    // Reject before multer writes anything — error surfaced in upload controller
    cb(new UnsupportedFileError(file.mimetype));
  }
};

export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.MAX_FILE_SIZE_MB * 1024 * 1024,
    files: 1,
  },
});

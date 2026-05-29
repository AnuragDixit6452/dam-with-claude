/**
 * Maps every accepted MIME type to its FileType enum value, extension, and storage subdirectory.
 * Used by both the multer fileFilter and the StorageService to route files correctly.
 */
export const ALLOWED_MIME_TYPES = {
  'image/jpeg':        { fileType: 'IMAGE', ext: 'jpg',  subdir: 'images' },
  'image/png':         { fileType: 'IMAGE', ext: 'png',  subdir: 'images' },
  'image/gif':         { fileType: 'IMAGE', ext: 'gif',  subdir: 'images' },
  'image/webp':        { fileType: 'IMAGE', ext: 'webp', subdir: 'images' },
  'application/pdf':   { fileType: 'PDF',   ext: 'pdf',  subdir: 'pdfs'   },
  'video/mp4':         { fileType: 'VIDEO', ext: 'mp4',  subdir: 'videos' },
  'video/quicktime':   { fileType: 'VIDEO', ext: 'mov',  subdir: 'videos' },
  'video/webm':        { fileType: 'VIDEO', ext: 'webm', subdir: 'videos' },
};

/** Enum values that mirror the Prisma FileType enum */
export const FILE_TYPE_ENUM = {
  IMAGE: 'IMAGE',
  PDF: 'PDF',
  VIDEO: 'VIDEO',
};

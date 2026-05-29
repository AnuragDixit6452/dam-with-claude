import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './app.config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Resolve upload base dir relative to the project root (two levels above src/config/)
export const UPLOAD_BASE_DIR = path.resolve(__dirname, '../../', config.UPLOAD_DIR);

export const UPLOAD_DIRS = {
  images: path.join(UPLOAD_BASE_DIR, 'images'),
  pdfs: path.join(UPLOAD_BASE_DIR, 'pdfs'),
  videos: path.join(UPLOAD_BASE_DIR, 'videos'),
  tmp: path.join(UPLOAD_BASE_DIR, 'tmp'),
};

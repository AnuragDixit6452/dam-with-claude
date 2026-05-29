import { Router } from 'express';
import { uploadMiddleware } from './multer.config.js';
import { uploadController } from './upload.controller.js';
import { uploadRateLimiter } from '../../middlewares/security/rateLimiter.middleware.js';

const router = Router();

router.post(
  '/upload',
  uploadRateLimiter,
  uploadMiddleware.single('file'),
  uploadController.handleUpload,
);

export { router as uploadRouter };

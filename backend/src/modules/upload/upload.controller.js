import { uploadBodySchema } from './upload.dto.js';
import { uploadService } from './upload.service.js';
import { success } from '../../shared/utils/responseFormatter.js';
import { ValidationError } from '../../shared/errors/ValidationError.js';

export const uploadController = {
  async handleUpload(req, res, next) {
    try {
      const parsed = uploadBodySchema.safeParse(req.body);
      if (!parsed.success) {
        throw new ValidationError('Invalid upload body', parsed.error.flatten().fieldErrors);
      }

      const asset = await uploadService.processUpload(req.file, parsed.data);
      res.status(201).json(success(asset, req.id));
    } catch (err) {
      next(err);
    }
  },
};

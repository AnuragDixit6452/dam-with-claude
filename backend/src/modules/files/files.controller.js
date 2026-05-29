import { assetRepository } from '../../repositories/asset.repository.js';
import { storageService } from '../../services/storage/storage.factory.js';
import { NotFoundError } from '../../shared/errors/NotFoundError.js';

export const filesController = {
  async serveFile(req, res, next) {
    try {
      const asset = await assetRepository.findById(req.params.id);

      if (!asset || asset.deletedAt) {
        throw new NotFoundError('Asset');
      }

      const isDownload = req.query.download === 'true';

      res.setHeader('Content-Type', asset.mimeType);
      res.setHeader('Content-Length', asset.size);
      res.setHeader(
        'Content-Disposition',
        isDownload
          ? `attachment; filename="${asset.filename}"`
          : `inline; filename="${asset.filename}"`,
      );

      const stream = storageService.createReadStream(asset.storagePath);

      stream.on('error', (err) => {
        if (err.code === 'ENOENT') {
          next(new NotFoundError('Asset file'));
        } else {
          next(err);
        }
      });

      stream.pipe(res);
    } catch (err) {
      next(err);
    }
  },
};

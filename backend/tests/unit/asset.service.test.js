import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the storage service and repositories before importing the service
vi.mock('../../src/repositories/asset.repository.js', () => ({
  assetRepository: {
    findById: vi.fn(),
    update: vi.fn(),
    softDelete: vi.fn(),
    addTag: vi.fn(),
    removeTag: vi.fn(),
  },
}));

vi.mock('../../src/repositories/tag.repository.js', () => ({
  tagRepository: {
    findByName: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock('../../src/services/storage/storage.factory.js', () => ({
  storageService: {
    delete: vi.fn().mockResolvedValue(undefined),
  },
}));

import { assetService } from '../../src/services/asset.service.js';
import { assetRepository } from '../../src/repositories/asset.repository.js';
import { tagRepository } from '../../src/repositories/tag.repository.js';
import { storageService } from '../../src/services/storage/storage.factory.js';
import { NotFoundError } from '../../src/shared/errors/NotFoundError.js';

const mockAsset = {
  id: 'asset-001',
  filename: 'hero.jpg',
  storagePath: 'images/asset-001.jpg',
  publicUrl: '/api/files/asset-001',
  mimeType: 'image/jpeg',
  fileType: 'IMAGE',
  size: 500_000,
  width: 1920,
  height: 1080,
  duration: null,
  description: 'Hero image',
  deletedAt: null,
  uploadedAt: new Date(),
  updatedAt: new Date(),
  tags: [{ id: 'tag-1', name: 'brand-assets', label: 'Brand Assets' }],
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('assetService.deleteAsset', () => {
  it('sets deletedAt and removes file from storage', async () => {
    assetRepository.findById.mockResolvedValue(mockAsset);
    assetRepository.softDelete.mockResolvedValue(undefined);

    const result = await assetService.deleteAsset('asset-001');

    expect(storageService.delete).toHaveBeenCalledWith('images/asset-001.jpg');
    expect(assetRepository.softDelete).toHaveBeenCalledWith('asset-001');
    expect(result).toBe(true);
  });

  it('throws NotFoundError if asset does not exist', async () => {
    assetRepository.findById.mockResolvedValue(null);

    await expect(assetService.deleteAsset('ghost')).rejects.toThrow(NotFoundError);
  });

  it('throws NotFoundError if asset is already soft-deleted', async () => {
    assetRepository.findById.mockResolvedValue({ ...mockAsset, deletedAt: new Date() });

    await expect(assetService.deleteAsset('asset-001')).rejects.toThrow(NotFoundError);
  });
});

describe('assetService.updateAsset — tag replacement', () => {
  it('replaces all tags when tags array is provided', async () => {
    assetRepository.findById.mockResolvedValue(mockAsset);
    tagRepository.findByName.mockResolvedValue({ id: 'tag-new', name: 'marketing', label: 'Marketing' });
    assetRepository.update.mockResolvedValue({ ...mockAsset, tags: [{ id: 'tag-new', name: 'marketing', label: 'Marketing' }] });

    await assetService.updateAsset('asset-001', { tags: ['marketing'] });

    expect(assetRepository.update).toHaveBeenCalledWith('asset-001', {
      description: mockAsset.description,
      tagIds: ['tag-new'],
    });
  });

  it('removes all tags when tags: [] is provided', async () => {
    assetRepository.findById.mockResolvedValue(mockAsset);
    assetRepository.update.mockResolvedValue({ ...mockAsset, tags: [] });

    await assetService.updateAsset('asset-001', { tags: [] });

    expect(assetRepository.update).toHaveBeenCalledWith('asset-001', {
      description: mockAsset.description,
      tagIds: [],
    });
  });

  it('does not touch tags if tags field is omitted from input', async () => {
    assetRepository.findById.mockResolvedValue(mockAsset);
    assetRepository.update.mockResolvedValue(mockAsset);

    await assetService.updateAsset('asset-001', { description: 'Updated' });

    expect(assetRepository.update).toHaveBeenCalledWith('asset-001', {
      description: 'Updated',
      tagIds: undefined,
    });
  });
});

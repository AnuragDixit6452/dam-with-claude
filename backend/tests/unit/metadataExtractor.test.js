import { describe, it, expect } from 'vitest';
import sharp from 'sharp';
import { extractImageMetadata, extractVideoMetadata } from '../../src/shared/utils/metadataExtractor.js';

async function createTestImageBuffer(width = 100, height = 80) {
  return sharp({
    create: { width, height, channels: 3, background: { r: 200, g: 100, b: 50 } },
  })
    .png()
    .toBuffer();
}

describe('extractImageMetadata', () => {
  it('returns correct width and height from a PNG buffer', async () => {
    const buffer = await createTestImageBuffer(320, 240);
    const result = await extractImageMetadata(buffer);
    expect(result.width).toBe(320);
    expect(result.height).toBe(240);
  });

  it('returns correct dimensions for a non-square image', async () => {
    const buffer = await createTestImageBuffer(1920, 1080);
    const { width, height } = await extractImageMetadata(buffer);
    expect(width).toBe(1920);
    expect(height).toBe(1080);
  });

  it('returns { width: null, height: null } for non-image binary data', async () => {
    const garbage = Buffer.from('this is not an image');
    const result = await extractImageMetadata(garbage);
    expect(result.width).toBeNull();
    expect(result.height).toBeNull();
  });
});

describe('extractVideoMetadata', () => {
  it('returns { duration: null } (stub pending ffprobe integration)', () => {
    const result = extractVideoMetadata();
    expect(result).toEqual({ duration: null });
  });
});

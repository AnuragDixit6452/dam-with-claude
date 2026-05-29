import sharp from 'sharp';

/**
 * Extracts width and height from an image.
 * Accepts a file path (string) or a raw buffer — sharp handles both.
 *
 * @param {string | Buffer} input
 * @returns {Promise<{ width: number | null, height: number | null }>}
 */
export async function extractImageMetadata(input) {
  try {
    const meta = await sharp(input).metadata();
    return {
      width: meta.width ?? null,
      height: meta.height ?? null,
    };
  } catch {
    // Non-image data passed through this path returns null dimensions gracefully
    return { width: null, height: null };
  }
}

/**
 * Stubs video duration extraction.
 * TODO: integrate ffprobe (fluent-ffmpeg) for real duration extraction in production.
 *
 * @returns {{ duration: null }}
 */
export function extractVideoMetadata() {
  return { duration: null };
}

import { z } from 'zod';

/**
 * Validates optional fields sent alongside the multipart file.
 * The file itself is validated by Multer's fileFilter + limits.
 */
export const uploadBodySchema = z.object({
  description: z.string().max(1000).optional(),
  // Comma-separated tag names e.g. "brand-assets,marketing"
  tags: z
    .string()
    .optional()
    .transform((val) =>
      val
        ? val
            .split(',')
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean)
        : [],
    ),
});

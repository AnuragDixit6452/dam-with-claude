/**
 * Converts a display label into a URL-safe slug.
 * "Brand Assets" → "brand-assets"
 * Strips anything that isn't a letter, digit, space, or hyphen.
 */
export function slugify(label) {
  return label
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

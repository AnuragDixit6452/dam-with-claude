/**
 * SearchService builds Prisma-compatible filter objects from user-supplied search params.
 * Kept separate from AssetService so the search logic is independently testable.
 *
 * TODO: migrate buildSearchFilter to use pg_trgm or Postgres tsvector for
 *       production-scale ranked full-text search across millions of assets.
 */

/**
 * Merges a free-text search query into an existing Prisma filter object.
 * Uses ILIKE on filename, description, and tag labels.
 *
 * @param {string} query
 * @param {object} [existingWhere]
 * @returns {object} Prisma where clause fragment
 */
export function buildSearchFilter(query, existingWhere = {}) {
  if (!query?.trim()) return existingWhere;

  return {
    ...existingWhere,
    OR: [
      { filename: { contains: query, mode: 'insensitive' } },
      { description: { contains: query, mode: 'insensitive' } },
      { tags: { some: { tag: { label: { contains: query, mode: 'insensitive' } } } } },
    ],
  };
}

/**
 * Checks whether a plain asset object matches a search query.
 * Used in unit tests to validate search logic without a DB.
 *
 * @param {object} asset
 * @param {string} query
 * @returns {boolean}
 */
export function assetMatchesQuery(asset, query) {
  if (!query?.trim()) return true;
  const q = query.toLowerCase();
  const inFilename = asset.filename?.toLowerCase().includes(q);
  const inDescription = asset.description?.toLowerCase().includes(q);
  const inTags = asset.tags?.some((t) => t.label?.toLowerCase().includes(q));
  return !!(inFilename || inDescription || inTags);
}

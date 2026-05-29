import { describe, it, expect } from 'vitest';
import { assetMatchesQuery, buildSearchFilter } from '../../src/services/search.service.js';

const assets = [
  {
    id: '1',
    filename: 'hero-banner.jpg',
    description: 'Main hero banner for the website',
    tags: [{ label: 'Brand Assets' }, { label: 'Marketing' }],
  },
  {
    id: '2',
    filename: 'product-render.png',
    description: null,
    tags: [{ label: 'Product Photos' }],
  },
  {
    id: '3',
    filename: 'brand-guidelines.pdf',
    description: 'Official brand guidelines document',
    tags: [{ label: 'Internal' }],
  },
];

describe('assetMatchesQuery — unit (no DB)', () => {
  it('matches by filename substring (case-insensitive)', () => {
    const matches = assets.filter((a) => assetMatchesQuery(a, 'hero'));
    expect(matches).toHaveLength(1);
    expect(matches[0].id).toBe('1');
  });

  it('matches by description substring', () => {
    const matches = assets.filter((a) => assetMatchesQuery(a, 'guidelines document'));
    expect(matches).toHaveLength(1);
    expect(matches[0].id).toBe('3');
  });

  it('matches by tag label', () => {
    const matches = assets.filter((a) => assetMatchesQuery(a, 'marketing'));
    expect(matches).toHaveLength(1);
    expect(matches[0].id).toBe('1');
  });

  it('returns all assets when query is empty string', () => {
    const matches = assets.filter((a) => assetMatchesQuery(a, ''));
    expect(matches).toHaveLength(3);
  });

  it('returns all assets when query is null/undefined', () => {
    expect(assets.filter((a) => assetMatchesQuery(a, null))).toHaveLength(3);
    expect(assets.filter((a) => assetMatchesQuery(a, undefined))).toHaveLength(3);
  });

  it('returns no assets for a query that matches nothing', () => {
    const matches = assets.filter((a) => assetMatchesQuery(a, 'xyzzy-no-match'));
    expect(matches).toHaveLength(0);
  });
});

describe('buildSearchFilter', () => {
  it('returns an empty where unchanged when query is empty', () => {
    const result = buildSearchFilter('', { deletedAt: null });
    expect(result).toEqual({ deletedAt: null });
  });

  it('merges OR clause into existing where for a non-empty query', () => {
    const result = buildSearchFilter('banner', { deletedAt: null });
    expect(result.deletedAt).toBeNull();
    expect(result.OR).toBeDefined();
    expect(result.OR).toHaveLength(3);
  });
});

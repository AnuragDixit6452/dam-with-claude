/**
 * Integration tests for GraphQL asset queries and mutations.
 * Requires TEST_DATABASE_URL — skipped automatically when not set.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { createId } from '@paralleldrive/cuid2';
import { createApp } from '../../src/app.js';

const SKIP = !process.env.TEST_DATABASE_URL;
const describeIf = SKIP ? describe.skip : describe;

const GQL_URL = '/graphql';

let app;
let prisma;
let seededAssetIds = [];

async function gql(app, query, variables = {}) {
  return request(app)
    .post(GQL_URL)
    .send({ query, variables })
    .set('Content-Type', 'application/json');
}

beforeAll(async () => {
  if (SKIP) return;
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  app = createApp();
  prisma = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL } } });

  // Seed minimal test data
  const ids = [createId(), createId(), createId()];
  seededAssetIds = ids;

  await prisma.asset.createMany({
    data: [
      { id: ids[0], filename: 'test-image.jpg', storagePath: 'images/test-image.jpg', publicUrl: `/api/files/${ids[0]}`, mimeType: 'image/jpeg', fileType: 'IMAGE', size: 100_000, width: 800, height: 600, uploadedAt: new Date() },
      { id: ids[1], filename: 'test-doc.pdf',   storagePath: 'pdfs/test-doc.pdf',     publicUrl: `/api/files/${ids[1]}`, mimeType: 'application/pdf', fileType: 'PDF', size: 500_000, uploadedAt: new Date(Date.now() - 60_000) },
      { id: ids[2], filename: 'deleted.jpg',    storagePath: 'images/deleted.jpg',    publicUrl: `/api/files/${ids[2]}`, mimeType: 'image/jpeg', fileType: 'IMAGE', size: 200_000, width: 400, height: 300, deletedAt: new Date(), uploadedAt: new Date(Date.now() - 120_000) },
    ],
  });
});

afterAll(async () => {
  if (SKIP || !prisma) return;
  await prisma.assetTag.deleteMany({ where: { assetId: { in: seededAssetIds } } });
  await prisma.asset.deleteMany({ where: { id: { in: seededAssetIds } } });
  await prisma.$disconnect();
});

describeIf('GraphQL — assets query', () => {
  it('returns paginated results excluding soft-deleted assets', async () => {
    const res = await gql(app, `{ assets { edges { node { id filename } } totalCount pageInfo { hasNextPage } } }`);
    expect(res.status).toBe(200);
    const { edges, totalCount } = res.body.data.assets;
    const ids = edges.map((e) => e.node.id);
    expect(ids).not.toContain(seededAssetIds[2]); // soft-deleted excluded
    expect(totalCount).toBeGreaterThanOrEqual(2);
  });

  it('filters by fileType', async () => {
    const res = await gql(
      app,
      `query($filter: AssetFilterInput) { assets(filter: $filter) { edges { node { fileType } } } }`,
      { filter: { fileType: ['IMAGE'] } },
    );
    expect(res.status).toBe(200);
    const types = res.body.data.assets.edges.map((e) => e.node.fileType);
    expect(types.every((t) => t === 'IMAGE')).toBe(true);
  });

  it('returns matching assets for a search query', async () => {
    const res = await gql(
      app,
      `query($filter: AssetFilterInput) { assets(filter: $filter) { edges { node { filename } } } }`,
      { filter: { search: 'test-image' } },
    );
    expect(res.status).toBe(200);
    const filenames = res.body.data.assets.edges.map((e) => e.node.filename);
    expect(filenames.some((f) => f.includes('test-image'))).toBe(true);
  });
});

describeIf('GraphQL — updateAsset mutation', () => {
  it('updates description and replaces tags', async () => {
    const res = await gql(
      app,
      `mutation($id: ID!, $input: UpdateAssetInput!) { updateAsset(id: $id, input: $input) { id description tags { name } } }`,
      { id: seededAssetIds[0], input: { description: 'Updated description', tags: [] } },
    );
    expect(res.status).toBe(200);
    expect(res.body.data.updateAsset.description).toBe('Updated description');
    expect(res.body.data.updateAsset.tags).toHaveLength(0);
  });
});

describeIf('GraphQL — deleteAsset mutation', () => {
  it('soft-deletes asset and excludes it from subsequent list queries', async () => {
    const deleteRes = await gql(
      app,
      `mutation($id: ID!) { deleteAsset(id: $id) }`,
      { id: seededAssetIds[1] },
    );
    expect(deleteRes.body.data.deleteAsset).toBe(true);

    const listRes = await gql(
      app,
      `{ assets { edges { node { id } } } }`,
    );
    const ids = listRes.body.data.assets.edges.map((e) => e.node.id);
    expect(ids).not.toContain(seededAssetIds[1]);
  });
});

/**
 * Integration tests for GraphQL tag queries and mutations.
 * Requires TEST_DATABASE_URL — skipped automatically when not set.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { createId } from '@paralleldrive/cuid2';
import { createApp } from '../../src/app.js';

const SKIP = !process.env.TEST_DATABASE_URL;
const describeIf = SKIP ? describe.skip : describe;

let app;
let prisma;
let createdTagIds = [];

async function gql(app, query, variables = {}) {
  return request(app)
    .post('/graphql')
    .send({ query, variables })
    .set('Content-Type', 'application/json');
}

beforeAll(async () => {
  if (SKIP) return;
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  app = createApp();
  prisma = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL } } });
});

afterAll(async () => {
  if (SKIP || !prisma) return;
  if (createdTagIds.length) {
    await prisma.assetTag.deleteMany({ where: { tagId: { in: createdTagIds } } });
    await prisma.tag.deleteMany({ where: { id: { in: createdTagIds } } });
  }
  await prisma.$disconnect();
});

describeIf('GraphQL — tags query', () => {
  it('returns an array of tags with assetCount', async () => {
    const res = await gql(app, `{ tags { id name label assetCount } }`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.tags)).toBe(true);
    res.body.data.tags.forEach((t) => {
      expect(typeof t.assetCount).toBe('number');
    });
  });
});

describeIf('GraphQL — tagSuggestions query', () => {
  it('returns tags matching the query string', async () => {
    const seedTag = await prisma.tag.create({
      data: { id: createId(), name: 'gql-test-' + Date.now(), label: 'GQL Test Suggestion' },
    });
    createdTagIds.push(seedTag.id);

    const res = await gql(
      app,
      `query($q: String!) { tagSuggestions(query: $q) { name label } }`,
      { q: 'GQL Test' },
    );
    expect(res.status).toBe(200);
    expect(res.body.data.tagSuggestions.length).toBeGreaterThan(0);
  });
});

describeIf('GraphQL — createTag mutation', () => {
  it('creates a tag and auto-derives the slug', async () => {
    const res = await gql(
      app,
      `mutation($input: CreateTagInput!) { createTag(input: $input) { id name label assetCount } }`,
      { input: { label: 'My Test Tag ' + Date.now() } },
    );
    expect(res.status).toBe(200);
    const tag = res.body.data.createTag;
    expect(tag.name).toMatch(/^my-test-tag/);
    expect(tag.assetCount).toBe(0);
    createdTagIds.push(tag.id);
  });

  it('returns a conflict error if the tag slug already exists', async () => {
    const label = 'Duplicate Tag ' + Date.now();
    await gql(app, `mutation($i: CreateTagInput!) { createTag(input: $i) { id } }`, { i: { label } });
    const res = await gql(
      app,
      `mutation($i: CreateTagInput!) { createTag(input: $i) { id } }`,
      { i: { label } },
    );
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors[0].message).toMatch(/already exists/i);
  });
});

/**
 * Integration tests for POST /api/upload.
 * Requires TEST_DATABASE_URL — skipped automatically when not set.
 * Tests run against a real DB + real file storage (tmp directory).
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';
import { createApp } from '../../src/app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SKIP = !process.env.TEST_DATABASE_URL;
const describeIf = SKIP ? describe.skip : describe;

let app;
let prisma;
let testImageBuffer;
let createdAssetIds = [];

beforeAll(async () => {
  if (SKIP) return;
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  app = createApp();
  prisma = new PrismaClient({ datasources: { db: { url: process.env.TEST_DATABASE_URL } } });
  testImageBuffer = await sharp({
    create: { width: 200, height: 150, channels: 3, background: { r: 100, g: 150, b: 200 } },
  })
    .jpeg()
    .toBuffer();
});

afterAll(async () => {
  if (SKIP || !prisma) return;
  if (createdAssetIds.length) {
    await prisma.assetTag.deleteMany({ where: { assetId: { in: createdAssetIds } } });
    await prisma.asset.deleteMany({ where: { id: { in: createdAssetIds } } });
  }
  await prisma.$disconnect();
});

describeIf('POST /api/upload', () => {
  it('201 — valid JPEG upload returns asset metadata', async () => {
    const res = await request(app)
      .post('/api/upload')
      .attach('file', testImageBuffer, { filename: 'test-photo.jpg', contentType: 'image/jpeg' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.mimeType).toBe('image/jpeg');
    expect(res.body.data.fileType).toBe('IMAGE');
    expect(res.body.data.width).toBe(200);
    expect(res.body.data.height).toBe(150);
    createdAssetIds.push(res.body.data.id);
  });

  it('201 — upload with description and tags', async () => {
    const res = await request(app)
      .post('/api/upload')
      .attach('file', testImageBuffer, { filename: 'tagged.jpg', contentType: 'image/jpeg' })
      .field('description', 'A test image')
      .field('tags', 'marketing,brand-assets');

    expect(res.status).toBe(201);
    expect(res.body.data.description).toBe('A test image');
    expect(res.body.data.tags.map((t) => t.name)).toContain('marketing');
    createdAssetIds.push(res.body.data.id);
  });

  it('400 — no file attached', async () => {
    const res = await request(app).post('/api/upload');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('415 — unsupported MIME type rejected', async () => {
    const txtBuffer = Buffer.from('hello world');
    const res = await request(app)
      .post('/api/upload')
      .attach('file', txtBuffer, { filename: 'readme.txt', contentType: 'text/plain' });
    expect(res.status).toBe(415);
    expect(res.body.error.code).toBe('UNSUPPORTED_FILE_TYPE');
  });

  it('413 — file exceeding size limit rejected', async () => {
    // Create a 101MB buffer (just over the 100MB limit)
    const oversized = Buffer.alloc(101 * 1024 * 1024);
    const res = await request(app)
      .post('/api/upload')
      .attach('file', oversized, { filename: 'huge.jpg', contentType: 'image/jpeg' });
    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('FILE_TOO_LARGE');
  });
});

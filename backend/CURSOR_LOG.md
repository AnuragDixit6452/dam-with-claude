# AI Tool Usage Log

## Tool Used: Claude Code (Anthropic — claude-sonnet-4-6)

---

## Prompts Given to AI

1. Scaffold Express.js project with ESM modules (`"type": "module"`), Prisma 5.x, Winston logging, graphql-yoga 4.x
2. Generate full GraphQL SDL schema: Asset + Tag types with cursor-pagination, filters, and mutations as per spec
3. Write multer middleware with `fileFilter` for MIME-type validation and memoryStorage config
4. Generate layered architecture: repository → service → resolver, with strict no-Prisma-in-services rule enforced
5. Write Vitest unit tests for `asset.service`, `search.service`, and `metadataExtractor`
6. Generate Supertest integration test suite for upload + GraphQL endpoints
7. Write Docker multi-stage build with sharp native binding dependencies

---

## AI-Generated Components

| File | AI Contribution | Developer Changes |
|---|---|---|
| `prisma/schema.prisma` | Base model structure | Added inline ADR comments; verified cascade delete semantics |
| `src/graphql/schema/asset.schema.js` | SDL types scaffold | Designed cursor-pagination shape manually (AI suggested offset) |
| `src/modules/upload/multer.config.js` | Basic multer setup | Switched to `memoryStorage` to preserve StorageService abstraction (AI used diskStorage directly) |
| `src/services/storage/local.storage.js` | Full scaffold | Reviewed ENOENT handling in `delete()`; added ADR comment on abstraction |
| `src/middlewares/error/errorHandler.middleware.js` | Base structure | Manually wired `multer.MulterError` → `FileTooLargeError`/`UnsupportedFileError` translation |
| `src/repositories/asset.repository.js` | Prisma query structure | Wrote cursor pagination using Prisma native `cursor`/`skip` (AI suggested raw SQL WHERE clause) |
| `tests/integration/upload.test.js` | Scaffold | Added `describeIf` pattern for optional DB skip; fixed supertest `.attach()` binary upload |
| `Dockerfile` | Multi-stage scaffold | Added `libvips-dev` for sharp; fixed module resolution for ESM Prisma client |

---

## Developer-Driven Decisions

| Decision | Reason |
|---|---|
| `memoryStorage` for Multer (not `diskStorage`) | Preserves the `StorageService` abstraction — upload layer must not write to fs directly |
| Cursor pagination via Prisma native `cursor` + `skip: 1` | AI suggested `WHERE id > cursor` raw SQL, which is not portable and breaks with non-sequential cuid IDs |
| Soft delete with `deletedAt` | AI initially used `prisma.asset.delete()` (hard delete) — changed to preserve audit trail |
| `assetId` as the public file identifier in URLs | Ties `publicUrl` to the DB record directly, avoiding a secondary lookup table |
| Full-replace tag semantics in `updateAsset` | Client sends desired end-state, not a diff — simpler client contract, no partial-update race conditions |
| `buildSearchFilter` as a pure utility in `search.service.js` | Makes search logic independently unit-testable without a DB; AI had inlined it in the repository |
| Base `Query` + `Mutation` types + `extend` pattern in SDL | Required for graphql-yoga schema splitting; AI produced a single-file schema that wouldn't compose |

---

## Challenges & Deviations

- **graphql-yoga v5 ESM import syntax**: AI generated v3-era `ApolloServer` import pattern — corrected to `createYoga` + `createSchema` from `graphql-yoga`
- **sharp native bindings in Docker**: AI's Dockerfile was missing `libvips-dev` and `python3` in Alpine — added manually after build failure
- **Multer error forwarding**: `multer.MulterError` is not an `AppError` — the error handler middleware needed explicit type-checking to translate it; AI missed this case
- **Cursor pagination**: AI suggested `ORDER BY uploadedAt DESC, id > decodedCursor` which is incorrect for cuid-based IDs. Used Prisma's native cursor support with `skip: 1` instead
- **ESM + Prisma singleton**: AI duplicated `new PrismaClient()` across files — refactored to a single `database.config.js` singleton

---

## Lines of Code Attribution (approximate)

| Category | AI-Scaffolded | Developer-Modified / Written |
|---|---|---|
| Config + constants | 80% AI | 20% (env schema shape, ADR comments) |
| Error classes | 90% AI | 10% (FileTooLargeError, error code enum) |
| Prisma schema + seed | 70% AI | 30% (seed data, soft-delete design) |
| GraphQL SDL | 60% AI | 40% (cursor pagination types, extend pattern) |
| Resolvers | 85% AI | 15% (Date serialisation, context wiring) |
| Repositories | 50% AI | 50% (cursor impl, buildWhereClause, normaliseAsset) |
| Services | 40% AI | 60% (soft-delete pattern, tag full-replace, storage delegation) |
| Middleware | 60% AI | 40% (Multer error translation, request ID first-position rule) |
| Tests | 70% AI | 30% (describeIf skip pattern, binary buffer test for upload) |
| Docker | 65% AI | 35% (multi-stage, libvips, sharp binding fix) |

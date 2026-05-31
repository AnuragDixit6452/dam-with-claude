# DAM FullStack

A full-stack Digital Asset Management system — upload, organise, search, and preview images, PDFs, and videos through a brutalist Neo-POP interface.

**Backend**: Node.js 20 · Express 4 · graphql-yoga 5 · Prisma 5 · PostgreSQL 15 · Zod 3  
**Frontend**: React 18 · Vite 5 · Apollo Client 3 · Tailwind CSS 3 · Framer Motion 11

---

## What it does

- **Upload** images (JPEG, PNG, GIF, WebP), PDFs, and videos (MP4, MOV, WebM) up to 100 MB via drag-and-drop or file browser
- **Organise** assets with free-form tags; tags are created on the fly and reused across assets
- **Search** by filename, description, or tag — simultaneously, across all three
- **Filter** by file type, tag, and upload date range; filters sync to the URL so views are shareable and survive refresh
- **Sort** by upload date, filename, or file size (ascending or descending)
- **Preview** images inline; PDFs and videos show a styled format placeholder when browser embedding is not possible
- **Edit** asset descriptions and tags after upload
- **Delete** assets (soft delete — metadata is retained, binary is removed)
- **Download** any asset directly from the detail panel
- **Paginate** through large libraries with cursor-based "Load more"
- **Toggle** between grid and list view
- **Switch** between light and dark mode

---

## Architecture Decision Records

### ADR-001: Hybrid REST + GraphQL API

**Decision**: File upload and file serving use REST endpoints. Everything else (queries, mutations, tag management) uses GraphQL.

**Why**: GraphQL's `multipart/form-data` story requires the `graphql-multipart-request-spec` extension — an extra layer that complicates the upload pipeline without adding value. REST `POST /api/upload` maps directly to multer's multipart handling and produces a clear, inspectable request. Streaming binary files for `GET /api/files/:id` is equally natural as a plain HTTP response with `Content-Type` and `Content-Length` headers — GraphQL cannot express that at all. Everything that *is* well-suited to GraphQL (filtering, sorting, pagination, partial field selection) goes through `POST /graphql`.

**Consequences**:
- Upload and file-serve logic lives in dedicated Express modules; GraphQL resolvers are query/mutation only
- The client uses Axios for uploads (progress events) and Apollo Client for everything else
- No schema stitching complexity for binary data

---

### ADR-002: multer `memoryStorage` instead of `diskStorage`

**Decision**: Uploaded files are buffered in memory (`req.file.buffer`) before being handed to `StorageService`.

**Why**: `diskStorage` writes the file to a specific path on disk before the application code runs. This ties the upload path to the local filesystem and makes the storage destination a multer concern rather than a service concern. With `memoryStorage`, the `StorageService` interface is the only place that decides *where* a file lands — swapping to S3 requires changing only `storage.factory.js`.

**Trade-off**: Files up to 100 MB occupy heap memory for the duration of the request. For the current local deployment this is acceptable. A production deployment at scale should replace `memoryStorage` with a streaming passthrough to object storage.

---

### ADR-003: Cursor Pagination over Offset Pagination

**Decision**: All list queries use `cursor + skip: 1` (Prisma native cursor pagination), not `OFFSET / LIMIT`.

**Why**: Offset pagination has two problems at scale. First, `SELECT ... OFFSET N` forces the database to scan and discard `N` rows even when only the next page is needed — it degrades as O(n). Second, if a new asset is uploaded while a user pages through results, offset shifts every subsequent page, causing duplicates or missing items. Cursor pagination is stable: the cursor points to a specific record, and new inserts don't affect pages the user hasn't reached yet.

**Implementation detail**: Cursors are base64-encoded asset IDs. The "fetch N+1, check if length > N" pattern determines `hasNextPage` without a separate `COUNT` query on every page.

---

### ADR-004: Soft Delete via `deletedAt`

**Decision**: `DELETE` mutations set `deletedAt` on the asset record. Hard delete does not exist at the database level.

**Why**: Binary files are deleted from storage immediately (disk space is freed), but the metadata row is preserved. This provides an audit trail, enables future recovery tooling, and avoids breaking any in-flight GraphQL queries that hold a reference to the asset ID. All `WHERE` clauses in the repository include `deletedAt: null` so soft-deleted assets are invisible to normal queries.

---

### ADR-005: `storagePath` vs `publicUrl` Decoupling

**Decision**: The `Asset` model stores two path fields: `storagePath` (an internal implementation-specific relative path, e.g. `images/abc123.jpg`) and `publicUrl` (the client-facing URL, e.g. `/api/files/abc123`).

**Why**: If the storage backend changes (local → S3), the `publicUrl` format changes but `storagePath` can remain a logical key within that backend. No business logic needs to know how to construct a URL from a path — it reads `publicUrl` directly. The `storagePath` is never exposed in the GraphQL schema.

---

### ADR-006: Tag `name` / `label` Split

**Decision**: Every tag has a `name` (slugified, unique, used as the query key, e.g. `brand-assets`) and a `label` (display text, e.g. `Brand Assets`).

**Why**: Without slugification, users can create `Brand Assets`, `brand assets`, and `Brand-Assets` as three separate tags that are semantically identical. The `name` field enforces uniqueness at the database level. The `label` preserves the user's original capitalisation for display. Tags are looked up by `name` in filter queries, so ILIKE search on tags is consistent regardless of how the label was entered.

---

### ADR-007: Full-Replace Semantics for Tag Updates

**Decision**: `updateAsset(id, { tags: ["a", "b"] })` deletes all existing tag relations and creates the new set. There is no "add tag" / "remove tag" delta in the update mutation (those exist as separate `addTagToAsset` / `removeTagFromAsset` mutations for fine-grained control).

**Why**: Full-replace keeps the client simple: it sends the desired end-state, not a diff. The server applies a single `deleteMany + create` inside Prisma's transaction. The alternative — computing the diff server-side — adds complexity for minimal gain since the client already knows the full current state from the Apollo cache.

---

### ADR-008: URL-Synced Filter State

**Decision**: All active filters (search query, file type, tags, date range, sort order) are stored in the URL search parameters, not in React component state.

**Why**: Filter state in component state is ephemeral — it vanishes on refresh and cannot be shared as a link. URL state is first-class: a filtered view can be bookmarked, shared with a colleague, or returned to via the browser's back button. The `useFilters` hook encapsulates all reads and writes to `URLSearchParams`, so no component manages filter state directly.

---

### ADR-009: Apollo Client for GraphQL

**Decision**: The frontend uses Apollo Client 3 with its default in-memory normalised cache.

**Why**: Apollo's normalised cache means that when `updateAsset` returns a mutated `Asset` object, every component that rendered that asset (the grid card, the detail panel, any filtered list) updates automatically without a manual refetch. This is not possible with a fetch-based GraphQL client. The only exception is `deleteAsset` and uploads, which do trigger explicit `refetchQueries` because they change the list membership, not just a cached object.

---

## Project Structure

```
dam-eccentric/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          Database schema
│   │   └── seed.js                30 sample assets + 10 tags
│   ├── src/
│   │   ├── app.js                 Express app factory + graphql-yoga mount
│   │   ├── server.js              HTTP server entry point
│   │   ├── config/                App config, Winston logger, Prisma singleton
│   │   ├── constants/             Allowed MIME types, FileType enum, error codes
│   │   ├── graphql/
│   │   │   ├── context.js         Injects services + requestId into every resolver
│   │   │   ├── schema/            SDL type definitions (asset + tag, extend pattern)
│   │   │   └── resolvers/         Thin resolvers — delegate to services
│   │   ├── middlewares/
│   │   │   ├── security/          Helmet, CORS, rate limiters
│   │   │   ├── logging/           Morgan → Winston HTTP log
│   │   │   ├── requestId.middleware.js
│   │   │   └── error/             Global error handler + 404 handler
│   │   ├── modules/
│   │   │   ├── upload/            multer config, upload controller/service/DTO/routes
│   │   │   └── files/             File-serve controller + routes
│   │   ├── repositories/          Prisma queries ONLY (asset + tag)
│   │   ├── services/
│   │   │   ├── asset.service.js   Business logic: findMany, findById, updateAsset, deleteAsset
│   │   │   ├── tag.service.js     Tag CRUD
│   │   │   ├── search.service.js  ILIKE search helpers
│   │   │   └── storage/
│   │   │       ├── storage.interface.js   JSDoc interface contract
│   │   │       ├── storage.factory.js     Singleton factory (local | s3)
│   │   │       └── local.storage.js       Filesystem implementation
│   │   └── shared/
│   │       ├── errors/            AppError hierarchy (NotFound, Validation, FileTooLarge, etc.)
│   │       └── utils/             Response formatter, metadata extractor (sharp), slugify
│   └── tests/
│       ├── unit/                  asset.service, metadataExtractor, search.service
│       └── integration/           upload endpoint, GraphQL assets query, GraphQL tags
└── frontend/
    └── src/
        ├── components/
        │   ├── assets/            AssetCard, AssetRow, AssetGrid, AssetList,
        │   │                        AssetDetail (modal panel), AssetPreview, ViewToggle
        │   ├── layout/            AppShell, Header, Sidebar
        │   ├── search/            FilterBar, SearchBar, ActiveFilters
        │   ├── tags/              TagInput (inline create), TagPill
        │   └── upload/            DropZone, UploadProgress, UploadQueue
        ├── context/               ThemeContext (dark/light toggle)
        ├── design-system/         Badge, Button, Card, Input, Modal, Skeleton,
        │                            ThemeToggle, Toast — all Neo-POP styled
        ├── graphql/
        │   ├── client.js          Apollo Client singleton (InMemoryCache)
        │   ├── queries/           GET_ASSETS, GET_ASSET, GET_TAGS
        │   └── mutations/         UPDATE_ASSET, DELETE_ASSET, ADD_TAG, REMOVE_TAG, CREATE_TAG
        ├── hooks/
        │   ├── useAssets.js       Apollo query wrapper with cursor pagination
        │   ├── useFilters.js      URL-synced filter state
        │   └── useUpload.js       Axios upload with progress, auto-refetch on success
        ├── pages/
        │   ├── LandingPage.jsx    Animated portal → dashboard transition
        │   └── DashboardPage.jsx  Main application shell
        └── utils/                 fileHelpers (size, extension, dimensions, duration)
                                     dateHelpers (relative time, formatted date)
```

---

## GraphQL API

All queries and mutations are served at `POST /graphql`. The GraphiQL IDE is available at `GET /graphql` in development.

### Queries

```graphql
# Cursor-paginated asset list with optional filter, sort
query GetAssets(
  $filter: AssetFilterInput
  $orderBy: AssetOrderBy
  $first: Int
  $after: String
) {
  assets(filter: $filter, orderBy: $orderBy, first: $first, after: $after) {
    edges {
      cursor
      node {
        id filename publicUrl mimeType fileType
        size width height duration description uploadedAt updatedAt
        tags { id name label }
      }
    }
    pageInfo { hasNextPage hasPreviousPage startCursor endCursor }
    totalCount
  }
}

# Single asset by ID
query GetAsset($id: ID!) {
  asset(id: $id) { ... }
}

# All tags (for filter dropdown)
query GetTags { tags { id name label assetCount } }

# Tag autocomplete
query TagSuggestions($query: String!, $limit: Int) {
  tagSuggestions(query: $query, limit: $limit) { id name label }
}
```

**Filter input fields:**
| Field | Type | Description |
|---|---|---|
| `fileType` | `[FileType!]` | `IMAGE`, `PDF`, `VIDEO` — multi-select |
| `tags` | `[String!]` | Tag slugs — assets must match at least one |
| `search` | `String` | ILIKE on filename, description, and tag labels simultaneously |
| `uploadedAfter` | `String` | ISO date string (inclusive lower bound) |
| `uploadedBefore` | `String` | ISO date string (inclusive upper bound) |

**Sort options:** `UPLOADED_AT_DESC` (default), `UPLOADED_AT_ASC`, `SIZE_DESC`, `SIZE_ASC`, `FILENAME_ASC`, `FILENAME_DESC`

### Mutations

```graphql
# Update description and/or tags (full-replace on tags)
mutation UpdateAsset($id: ID!, $input: UpdateAssetInput!) {
  updateAsset(id: $id, input: $input) { id description tags { id name label } }
}

# Soft-delete asset + remove binary from storage
mutation DeleteAsset($id: ID!) { deleteAsset(id: $id) }

# Fine-grained tag operations
mutation AddTag($assetId: ID!, $tagId: ID!)    { addTagToAsset(assetId: $assetId, tagId: $tagId) { ... } }
mutation RemoveTag($assetId: ID!, $tagId: ID!) { removeTagFromAsset(assetId: $assetId, tagId: $tagId) { ... } }

# Create a standalone tag
mutation CreateTag($input: CreateTagInput!) { createTag(input: $input) { id name label } }

# Delete a tag (cascades to all asset-tag join records)
mutation DeleteTag($id: ID!) { deleteTag(id: $id) }
```

---

## REST API

### `POST /api/upload`

Upload a single file. Uses `multipart/form-data`.

| Field | Type | Required | Notes |
|---|---|---|---|
| `file` | binary | Yes | Max 100 MB; JPEG, PNG, GIF, WebP, PDF, MP4, MOV, WebM |
| `description` | string | No | Free-text asset description |
| `tags` | string | No | Comma-separated tag slugs, e.g. `"brand-assets,marketing"` |

**Success `201`:**
```json
{
  "success": true,
  "data": {
    "id": "cuid...",
    "filename": "hero.jpg",
    "publicUrl": "/api/files/cuid...",
    "mimeType": "image/jpeg",
    "fileType": "IMAGE",
    "size": 2450000,
    "width": 1920,
    "height": 1080,
    "duration": null,
    "description": null,
    "uploadedAt": "2026-05-28T10:00:00.000Z",
    "tags": []
  }
}
```

**Error responses:**
| Status | Code | Condition |
|---|---|---|
| `413` | `FILE_TOO_LARGE` | File exceeds `MAX_FILE_SIZE_MB` |
| `415` | `UNSUPPORTED_FILE_TYPE` | MIME type not in the allowlist |
| `422` | `VALIDATION_ERROR` | Malformed request body |
| `429` | `UPLOAD_LIMIT_EXCEEDED` | Exceeds 20 uploads / hour per IP |

### `GET /api/files/:id`

Stream a binary file. The `id` is the asset's CUID.

- Default: `Content-Disposition: inline` — browser renders the file
- `?download=true`: `Content-Disposition: attachment` — browser downloads it

**Error:** `404` if the asset does not exist or has been soft-deleted.

### `GET /api/health`

Returns `{ "status": "ok", "timestamp": "..." }`. Pings the database on first call.

---

## Middleware Stack

Every request passes through this chain in order:

```
1. requestId        — attaches req.id from X-Request-ID header or generates a new cuid
2. helmet           — sets Content-Security-Policy, X-Frame-Options, etc.
3. cors             — validates Origin against ALLOWED_ORIGINS env var
4. globalRateLimiter — 100 requests / 15 min per IP (REST endpoints only)
5. express.json()   — parses JSON body (10 KB cap)
6. httpLogger       — Morgan formats → Winston writes one line per request
   ↓
   Route handler
   ↓
7. notFound         — 404 for any unmatched route
8. errorHandler     — catches all thrown errors, formats consistent envelope
```

**Error envelope (always):**
```json
{
  "success": false,
  "error": { "code": "NOT_FOUND", "message": "Asset not found" },
  "meta": { "requestId": "abc123", "timestamp": "2026-05-28T10:00:00.000Z" }
}
```

---

## Upload Pipeline Detail

```
POST /api/upload
  → uploadRateLimiter (20 uploads / hour per IP)
  → multer memoryStorage
      → fileFilter: rejects unsupported MIME types (415)
      → limits.fileSize: rejects files > MAX_FILE_SIZE_MB (413)
      → req.file.buffer contains the raw bytes
  → Zod validates req.body (description, tags)
  → uploadService.processUpload()
      1. storageService.save()        writes buffer → uploads/{images|pdfs|videos}/{assetId}.ext
      2. extractImageMetadata()       sharp extracts width + height for IMAGE types
      3. _resolveTagIds()             find-or-create each tag slug in the DB
      4. assetRepository.create()     prisma.asset.create() with tag relations
  → 201 { success: true, data: Asset }
```

---

## Frontend Feature Details

### Upload

- `react-dropzone` handles drag-over, drag-accept, drag-reject, and click-to-browse
- Animated **marching ants** SVG border on drag-active state; red border + error message on drag-reject
- Upload queue shows real-time per-file progress bars (via Axios `onUploadProgress`)
- Successful uploads auto-dismiss after 3 seconds; errors persist until manually dismissed
- Apollo cache is invalidated (`refetchQueries`) on each successful upload so the grid updates immediately
- Upload modal can also be opened by the header "Upload" button or by appending `?upload=1` to the URL

### Asset Grid / List

- **Grid view**: 4-column responsive grid; each card has a 4:3 thumbnail, file type badge, filename, size, upload time, and tag pills; hover reveals Eye / Download / Delete action buttons with Neo-POP coloured backgrounds
- **List view**: compact rows with a 48×48 thumbnail, type badge, filename, tags, size, and time; hover reveals the same action set
- Non-image thumbnails (PDFs, videos) show the file extension in large semi-transparent monospace text — matching the detail panel format placeholder
- **Skeleton loaders** replace cards/rows during the initial GraphQL fetch

### Asset Detail Panel

- Slides in as a full-screen overlay (desktop: left 60% preview, right 40% metadata)
- **Keyboard-style navigation**: Previous / Next arrows with counter (e.g. "3 of 24") navigate through the current filtered set without closing the panel
- Inline **description editing** with Save / Cancel
- Inline **tag management**: type to search existing tags, press Enter to add; click a tag's × to remove it
- **Soft delete** with two-step confirmation (button turns red on first click, executes on second)
- Direct **download** link using `Content-Disposition: attachment`

### Filters (URL-synced)

All filter state lives in URL search params — the page is fully shareable and refresh-safe.

| URL param | Filter | Example |
|---|---|---|
| `?q=hero` | Full-text search | filename / description / tags |
| `?type=IMAGE&type=PDF` | File type (multi) | can select multiple |
| `?tag=brand-assets` | Tag filter | exact slug match |
| `?after=2026-01-01` | Uploaded after | ISO date |
| `?before=2026-06-01` | Uploaded before | ISO date |
| `?sort=SIZE_DESC` | Sort order | any `AssetOrderBy` value |

Active filters render as dismissable chips below the filter bar. "Clear all" removes every param at once.

### Design System

All UI components follow a **Neo-POP / New Brutalism** visual language:
- **Zero border-radius** on all interactive elements (intentional brutalist aesthetic)
- **Solid offset drop shadows** with no blur — `4px 4px 0px <color>` — shadows shift on hover to simulate a press effect
- **High-saturation accent palette**: cyan `#00D4FF` (images), lime `#CCFF00` (PDFs), magenta `#FF00E5` (videos), neon green `#00C853` (success), red `#FF1744` (danger)
- **Type-specific colouring** carried consistently from card thumbnail → detail badge → format placeholder → shadow colour
- **Monospace + uppercase** for all metadata labels, tags, and UI labels (DM Mono font)
- **Dark mode** implemented via CSS custom properties on `:root.dark`; toggle persists to `localStorage` via ThemeContext
- Custom **Neo-POP scrollbar** (cyan thumb, solid border, no rounded corners)
- **`animate-pulse-neon`** class on the drag-active upload label; marching ants SVG animation on the drop zone border

---

## Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 15+ (or Docker)

### Backend

> **First-time setup:** the app will not start without a `.env` file. Copy the example and fill in your database URL before anything else.

```bash
cd backend

# 1. Copy environment template — required before any other step
cp .env.example .env
# Open .env and set DATABASE_URL to your PostgreSQL instance

# 2. Install dependencies
npm install

# 3. Generate Prisma client + apply schema
npm run db:generate
npm run db:push         # or: npm run db:migrate

# 4. Seed with 30 sample assets + 10 tags
npm run db:seed

# 5. Start development server (--watch hot reload)
npm run dev
```

Backend runs at `http://localhost:4000`  
GraphiQL IDE at `http://localhost:4000/graphql`  
Health check at `http://localhost:4000/api/health`

**Key environment variables (`backend/.env.example`):**

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | — | PostgreSQL connection string — **must be set** |
| `STORAGE_PROVIDER` | `local` | Storage backend (`local` only today; `s3` slot prepared) |
| `UPLOAD_DIR` | `./uploads` | Root directory for local file storage |
| `MAX_FILE_SIZE_MB` | `100` | Per-file size cap |
| `ALLOWED_ORIGINS` | `http://localhost:5173` | CORS origin allowlist (comma-separated) |
| `UPLOAD_RATE_LIMIT_MAX` | `20` | Max uploads per window per IP |
| `UPLOAD_RATE_LIMIT_WINDOW_MS` | `3600000` | Rate limit window (1 hour) |

### Frontend

> **First-time setup:** copy the environment template so Vite knows where the backend is running.

```bash
cd frontend

# 1. Copy environment template — required before starting
cp .env.example .env
# Default values point to the local backend (no edits needed for local dev):
#   VITE_API_URL=http://localhost:4000/api
#   VITE_GRAPHQL_URL=http://localhost:4000/graphql

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## Running Tests

```bash
cd backend

# Run all tests (unit + integration)
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

**Unit tests** (`tests/unit/`):
- `asset.service.test.js` — findMany cursor logic, soft-delete flow, tag resolution
- `metadataExtractor.test.js` — sharp image dimension extraction
- `search.service.test.js` — ILIKE filter construction

**Integration tests** (`tests/integration/`):
- `upload.test.js` — multipart upload, MIME rejection, oversized file rejection
- `assets.graphql.test.js` — GraphQL query/mutation pipeline against a real database
- `tags.graphql.test.js` — tag create, suggest, and delete

---

## Known Limitations & Future Work

| Area | Current State | Production Path |
|---|---|---|
| **Storage** | Local filesystem (`uploads/`) | Swap `LocalStorageService` for `S3StorageService` in `storage.factory.js` — zero other changes needed |
| **Search** | PostgreSQL `ILIKE` (case-insensitive substring) | Migrate to `pg_trgm` or `tsvector` for ranked full-text search at scale |
| **Video duration** | Stubbed — `duration` is always `null` | Integrate `fluent-ffmpeg` + `ffprobe` in `metadataExtractor.js` |
| **Auth** | None — single-tenant, no authentication | Add JWT middleware + user ownership on `Asset` model |
| **Upload streaming** | Files buffered in memory | Replace multer `memoryStorage` with a streaming passthrough engine for large files |
| **Pagination direction** | Forward-only cursor pagination | Add `last` + `before` arguments for backwards paging |
| **PDF/video preview** | Format placeholder ("Download to view") | Embed a PDF.js renderer or a signed streaming URL for in-browser viewing |
| **Thumbnails** | Served at full resolution | Generate resized thumbnails with sharp on upload; serve them on the card grid |

---

## AI Usage Disclosure

This project was built with AI assistance (Claude). The architecture, schema design, ADRs, and implementation decisions were all made deliberately — AI was used to accelerate implementation of already-decided patterns, not to generate opaque black-box code. Every ADR above reflects a real trade-off that was evaluated and chosen consciously.

Specific areas where AI assistance was used: scaffolding the Express middleware chain, writing Prisma query builders, implementing the Apollo Client cache invalidation strategy, and the Neo-POP CSS token system. Core data-model decisions (cursor pagination, soft delete, storage abstraction, tag slugification) were designed before implementation.

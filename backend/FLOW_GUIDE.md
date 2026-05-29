# DAM Eccentric — System Flow Guide

## Startup

```
node src/server.js
  → createApp()          app.js       Builds Express instance + wires middleware stack
  → createYoga()         app.js       Mounts graphql-yoga at /graphql
  → app.listen(4000)     server.js    Starts HTTP server
  → prisma.$queryRaw     on /health   Verifies DB on first health check
```

---

## Middleware Stack (every request passes through in this order)

```
Request
  1. requestIdMiddleware    → attaches req.id (from header or new cuid)
  2. helmetMiddleware       → sets security headers
  3. corsMiddleware         → validates Origin header
  4. globalRateLimiter      → 100 req / 15 min per IP (REST only)
  5. express.json()         → parses JSON body (10kb cap)
  6. httpLoggerMiddleware   → Morgan → Winston HTTP log line
  ↓
  Route handler
  ↓
  7. notFoundMiddleware     → 404 if no route matched
  8. errorHandlerMiddleware → catches all thrown errors, formats envelope
```

---

## Flow 1 — File Upload `POST /api/upload`

```
Client (multipart/form-data)
  │
  ▼
uploadRateLimiter          20 uploads / hour per IP
  │
  ▼
uploadMiddleware.single()  multer.config.js
  ├─ fileFilter()          checks file.mimetype against ALLOWED_MIME_TYPES
  │   └─ unsupported?  →   throws UnsupportedFileError → 415
  ├─ limits.fileSize       100 MB cap
  │   └─ exceeded?     →   multer throws MulterError → translated to 415 / 413
  └─ memoryStorage         file lands in req.file.buffer
  │
  ▼
uploadController.handleUpload()           upload.controller.js
  └─ uploadBodySchema.safeParse(req.body) validates description + tags fields
  │
  ▼
uploadService.processUpload(file, body)   upload.service.js
  ├─ assetId = createId()                 generates cuid for the new asset
  ├─ storageService.save(file, subdir, assetId)
  │     └─ LocalStorageService.save()     local.storage.js
  │           writes file.buffer → uploads/{images|pdfs|videos}/{assetId}.{ext}
  │           returns { storagePath, publicUrl }
  ├─ extractImageMetadata(file.buffer)    sharp → width + height (images only)
  ├─ _resolveTagIds(tags)                 find-or-create tags in DB
  └─ assetRepository.create(...)          prisma.asset.create()
  │
  ▼
201 { success: true, data: Asset }
```

---

## Flow 2 — File Serve `GET /api/files/:id`

```
Client
  │
  ▼
filesController.serveFile()              files.controller.js
  ├─ assetRepository.findById(id)        prisma.asset.findUnique()
  │   └─ not found / deletedAt set?  →  throws NotFoundError → 404
  ├─ sets Content-Type, Content-Length
  ├─ Content-Disposition: inline         (attachment if ?download=true)
  └─ storageService.createReadStream()   opens fs.ReadStream from storagePath
        stream.pipe(res)                 binary streamed directly to client
```

---

## Flow 3 — GraphQL Query `POST /graphql`

```
Client { query: "{ assets(filter: ...) { ... } }" }
  │
  ▼
graphql-yoga                             schema/index.js
  └─ createContext()                     context.js
        injects { prisma, assetService, tagService, requestId }
  │
  ▼
asset.resolvers.js — Query.assets()
  └─ assetService.findMany(filter, orderBy, first, after)   asset.service.js
        ├─ limit = min(first, 100)
        ├─ assetRepository.findMany()    asset.repository.js
        │     ├─ buildWhereClause(filter)   ILIKE search on filename/description/tags
        │     ├─ cursor = base64-decode(after) → Prisma cursor: { id }
        │     └─ prisma.asset.findMany({ where, orderBy, take: limit+1, cursor, skip:1 })
        ├─ hasNextPage = rows.length > limit
        └─ returns AssetConnection { edges, pageInfo, totalCount }
  │
  ▼
200 { data: { assets: { edges: [...], pageInfo: {...}, totalCount: N } } }
```

---

## Flow 4 — GraphQL Mutation `deleteAsset`

```
Client { mutation: "mutation { deleteAsset(id: "abc") }" }
  │
  ▼
asset.resolvers.js — Mutation.deleteAsset()
  └─ assetService.deleteAsset(id)         asset.service.js
        ├─ assetRepository.findById(id)   → NotFoundError if missing or already deleted
        ├─ storageService.delete(storagePath)
        │     └─ fs.unlink()              removes binary from disk (ENOENT ignored)
        └─ assetRepository.softDelete(id) prisma.asset.update({ deletedAt: new Date() })
  │
  ▼
200 { data: { deleteAsset: true } }
```

---

## Error Path

```
Any thrown error (AppError or unknown)
  │
  ▼
errorHandlerMiddleware                    error/errorHandler.middleware.js
  ├─ multer.MulterError?     → FileTooLargeError / generic 400
  ├─ AppError (operational)? → res.status(err.statusCode).json(failure envelope)
  ├─ AppError (non-op)?      → logs stack, returns 500 (sanitised in production)
  └─ Unknown error?          → logs stack, returns 500

Response shape (always):
  { success: false, error: { code, message, details? }, meta: { requestId, timestamp } }
```

---

## Key Architectural Rules

| Rule | Where enforced |
|---|---|
| Prisma only in repositories | Resolvers + services import services/repositories, never `prisma` directly |
| Storage only via `storageService` | `UploadService` calls `storageService.save()` — never `fs.writeFile()` |
| Business logic only in services | Controllers and resolvers are thin call-and-return wrappers |
| Soft delete only | `assetRepository.softDelete()` sets `deletedAt`; hard delete does not exist |
| Cursor pagination | All list queries use `cursor`+`skip:1` — no offset anywhere |

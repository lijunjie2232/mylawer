---
title: Security Best Practices
description: Authentication, CORS, webhook verification, and attachment safety.
---

## 1. JWT Authentication & RBAC

- **HS256 JWT**: Issued on `/api/user/login` and `/api/admin/login` using `JWT_SECRET` (must be at least 16 characters).
- **Roles**: `USER` and `ADMIN`. Admin routes (`/api/admin/*`) enforce `authenticateToken` + `authorizeRole('ADMIN')`, and prevent deleting the last remaining admin.
- **Production Startup Warnings**: When `NODE_ENV=production`, `src/config/environment.ts` logs `[SECURITY]` warnings if `JWT_SECRET` still looks like a placeholder or `DEFAULT_ADMIN_PASSWORD` is still `Admin123!@#`.

## 2. CORS Configuration

Configure allowed origins via the `CORS_ORIGIN` environment variable (comma-separated). In `src/server.ts`:

```ts
const corsOrigin = config.app.corsOrigin;
this.app.use(cors(corsOrigin ? { origin: corsOrigin.split(',').map(o => o.trim()) } : {}));
```

Always set `CORS_ORIGIN` explicitly in production (e.g., `CORS_ORIGIN=https://your-domain.com`).

## 3. LINE Webhook Verification

`POST /webhook` uses `lineSignatureMiddleware` (`@line/bot-sdk` `validateSignature`) against the raw request body buffer (`req.rawBody`) and `LINE_CHANNEL_SECRET` to reject forged requests.

## 4. File Attachment Safety (`src/attachments/`)

- Rejects non-`application/octet-stream` uploads (`415`), oversized files (`ATTACHMENT_MAX_FILE_BYTES`, default 10 MiB, `413`), and excess files per message (`ATTACHMENT_MAX_FILES_PER_MESSAGE`, default 5).
- Blocks known binary extensions/magic bytes and scanned/image-only PDFs (`415`).
- Sanitizes filenames (`fileLeafName`), stores blobs read-only (`0o400`) under SHA-256 content-addressed paths, and scopes `read_uploaded_file` strictly to files admitted to the active session.
- Wraps untrusted attachment content in `<attached-file>` tags with prompt-injection defense instructions in the system prompt.

## 5. Logging & Secret Masking

`src/utils/logger.ts` automatically masks sensitive keys (`api_key`, `token`, `secret`, `password`, `auth`, `url`) and secret-like values (`sk-...`, `eyJ...`, `postgresql://...`) in structured JSON logs. Set `LOG_LEVEL=info` in production to minimize log volume.

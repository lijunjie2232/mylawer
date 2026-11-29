---
title: API Reference
description: Complete REST API and SSE streaming specification for Law Assistant.
---

Interactive OpenAPI 3.0 documentation is served at `/docs` (Swagger UI) and `/docs-json` (raw OpenAPI JSON) whenever the server is running.

## Authentication Model

- **Bearer JWT**: `Authorization: Bearer <token>`
- **Public / Optional Auth**: Health, `/models`, `/api/legal/query`, `/api/legal/query/stream`, `/api/sessions/new`, and `/api/attachments/upload` use `optionalAuth` (work for both anonymous and authenticated users; authenticated sessions persist to PostgreSQL).
- **Required Auth**: `/api/user/profile`, `/api/user/delete`, and all `/api/chat/*` routes require a valid Bearer JWT.
- **Admin Auth**: `/api/admin/dashboard` and `/api/admin/users*` require an `ADMIN` role JWT.

---

## Health & System

- `GET /health` — Returns `{ status: "ok", timestamp, uptime }`.
- `GET /api/info` — Returns server status metadata.
- `GET /models` — Queries the LLM provider and returns `{ success, models, defaultModel, timestamp }`.
- `GET /api/docs` — Returns a JSON summary of available endpoints.

---

## Legal Consultation & Streaming

### `POST /api/legal/query/stream` (`optionalAuth`)

Streams Server-Sent Events (`text/event-stream`).

**Request Body:**
```json
{
  "question": "日本の民法における消滅時効の期間は？",
  "sessionId": "optional-session-id",
  "model": "optional-model-name",
  "attachmentReceiptIds": ["optional-receipt-id"],
  "continue": false,
  "retry": false
}
```

**SSE Events (`data: <json>\n\n`):**
- Envelope: `start`, `session` (`{ sessionId, turn }`), `complete` (`{ finalResponse, modelUsed, sessionId, turn }`), `error`
- Live deltas (not persisted): `assistant/delta`, `assistant/reasoning-delta`
- Durable events (persisted to `SessionEvent` for authenticated sessions): `turn/start`, `turn/end`, `step/start`, `step/end`, `user/message`, `assistant/message`, `tool/call`, `tool/result`, `error`

### `POST /api/legal/query` (`optionalAuth`)

Synchronous JSON consultation endpoint accepting `{ question?, model?, sessionId?, attachmentReceiptIds? }` and returning `{ success, question, answer, modelUsed, sessionId, timestamp }`.

---

## File Attachments

### `POST /api/attachments/upload?sessionId=<id>&name=<filename>` (`optionalAuth`)

- **Headers**: `Content-Type: application/octet-stream`
- **Body**: Raw binary stream (supported text formats or embedded-text PDF)
- **Response (`200`)**:
```json
{
  "success": true,
  "receiptId": "rcpt_...",
  "file": {
    "attachmentId": "sha256:...",
    "name": "contract.pdf",
    "bytes": 42150,
    "mediaType": "application/pdf",
    "pageCount": 4,
    "charCount": 6820
  }
}
```
Pass the returned `receiptId` in `attachmentReceiptIds` on your next `/api/legal/query` or `/api/legal/query/stream` call.

---

## Sessions & Chat History

- `POST /api/sessions/new` (`optionalAuth`) — Generates a new session ID (UUID for authenticated users; `session_*` for anonymous).
- `GET /api/sessions/stats` — Returns in-memory session statistics.
- `DELETE /api/sessions/:sessionId/clear` — Clears memory, LangGraph Postgres checkpoint thread, and staged/admitted attachments.
- `GET /api/chat/sessions` (JWT) — List authenticated user's sessions.
- `POST /api/chat/sessions` (JWT) — Create a session (`{ title? }`).
- `GET /api/chat/sessions/:sessionId/messages` (JWT) — List messages in a session.
- `GET /api/chat/sessions/:sessionId/events` (JWT) — Retrieve ordered durable `SessionEvent` log (`seq asc`) for timeline replay.
- `DELETE /api/chat/sessions/:sessionId` (JWT) — Delete a session and its messages/events.

---

## User & Admin

- `POST /api/user/signup` — Register `{ email, password, name }`.
- `POST /api/user/login` — Authenticate `{ email, password }` → `{ token, expiresIn, user }`.
- `GET /api/user/profile` (JWT) — Get current user profile.
- `DELETE /api/user/delete` (JWT) — Permanently delete current user and cascade sessions/messages/events.
- `POST /api/admin/login` — Admin-only login (`403` for non-`ADMIN`).
- `GET /api/admin/dashboard` (Admin JWT) — Server metrics and user counts.
- `GET /api/admin/users`, `GET /api/admin/users/:userId`, `PUT /api/admin/users/:userId`, `DELETE /api/admin/users/:userId` (Admin JWT) — User management.

---

## LINE Webhook

- `POST /webhook` — Receives LINE Messaging API events (requires valid `x-line-signature` HMAC-SHA256 header). Responds `200 OK` immediately.

## Error Format

Errors return JSON with `success: false` and `error` (plus `code` on structured endpoints such as attachments):

```json
{
  "success": false,
  "code": "FILE_TOO_LARGE",
  "error": "File exceeds maximum allowed size"
}
```

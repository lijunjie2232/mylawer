---
title: API リファレンス
description: 法律アシスタントの REST API および SSE ストリーミング仕様。
---

サーバー起動中は `/docs`（Swagger UI）および `/docs-json`（OpenAPI 3.0 JSON）から対話的な API 仕様を確認できます。

## 認証モデル

- **Bearer JWT**: `Authorization: Bearer <token>`
- **公開 / 任意認証 (`optionalAuth`)**: `/health`, `/models`, `/api/legal/query`, `/api/legal/query/stream`, `/api/sessions/new`, `/api/attachments/upload` は匿名・ログイン両対応（ログイン時は PostgreSQL に履歴を永続化）。
- **認証必須**: `/api/user/profile`, `/api/user/delete`, およびすべての `/api/chat/*` エンドポイント。
- **管理者権限必須 (`ADMIN`)**: `/api/admin/dashboard`, `/api/admin/users*`。

---

## ヘルス・システム

- `GET /health` — `{ status: "ok", timestamp, uptime }` を返却。
- `GET /api/info` — サーバー稼働情報を返却。
- `GET /models` — LLM プロバイダーから有効モデル一覧を取得し `{ success, models, defaultModel, timestamp }` を返却。
- `GET /api/docs` — エンドポイント一覧 JSON を返却。

---

## 法律相談・ストリーミング

### `POST /api/legal/query/stream` (`optionalAuth`)

Server-Sent Events (`text/event-stream`) でリアルタイム応答を配信します。

**リクエストボディ:**
```json
{
  "question": "日本の民法における消滅時効の期間は？",
  "sessionId": "任意のセッションID",
  "model": "任意のモデル名",
  "attachmentReceiptIds": ["任意のレシートID"],
  "continue": false,
  "retry": false
}
```

**SSE イベント (`data: <json>\n\n`):**
- エンベロープ: `start`, `session` (`{ sessionId, turn }`), `complete` (`{ finalResponse, modelUsed, sessionId, turn }`), `error`
- ライブデルタ（永続化なし）: `assistant/delta`, `assistant/reasoning-delta`
- 永続イベント（認証セッションでは `SessionEvent` に保存）: `turn/start`, `turn/end`, `step/start`, `step/end`, `user/message`, `assistant/message`, `tool/call`, `tool/result`, `error`

### `POST /api/legal/query` (`optionalAuth`)

同期 JSON 相談エンドポイント。`{ question?, model?, sessionId?, attachmentReceiptIds? }` を受け取り `{ success, question, answer, modelUsed, sessionId, timestamp }` を返却します。

---

## ファイル添付

### `POST /api/attachments/upload?sessionId=<id>&name=<filename>` (`optionalAuth`)

- **ヘッダー**: `Content-Type: application/octet-stream`
- **ボディ**: 生バイナリストリーム（対応テキスト形式または埋め込みテキスト PDF）
- **レスポンス (`200`)**:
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
返却された `receiptId` を次回の `/api/legal/query` または `/api/legal/query/stream` の `attachmentReceiptIds` に渡します。

---

## セッション・会話履歴

- `POST /api/sessions/new` (`optionalAuth`) — 新規セッション ID を発行（認証時は UUID、匿名時は `session_*`）。
- `GET /api/sessions/stats` — メモリ内セッション統計を返却。
- `DELETE /api/sessions/:sessionId/clear` — メモリ・LangGraph Postgres チェックポイント・添付ステージングをクリア。
- `GET /api/chat/sessions` (JWT) — 認証ユーザーのセッション一覧を取得。
- `POST /api/chat/sessions` (JWT) — セッションを作成（`{ title? }`）。
- `GET /api/chat/sessions/:sessionId/messages` (JWT) — セッション内のメッセージ一覧を取得。
- `GET /api/chat/sessions/:sessionId/events` (JWT) — タイムライン再現用の永続 `SessionEvent` 列（`seq asc`）を取得。
- `DELETE /api/chat/sessions/:sessionId` (JWT) — セッションおよび関連メッセージ・イベントを削除。

---

## ユーザー・管理者

- `POST /api/user/signup` — ユーザー登録（`{ email, password, name }`）。
- `POST /api/user/login` — ログイン（`{ email, password }` → `{ token, expiresIn, user }`）。
- `GET /api/user/profile` (JWT) — 現在のユーザー情報を取得。
- `DELETE /api/user/delete` (JWT) — アカウントおよび関連セッション・メッセージ・イベントを完全削除。
- `POST /api/admin/login` — 管理者ログイン（非 `ADMIN` は `403`）。
- `GET /api/admin/dashboard` (Admin JWT) — サーバー指標およびユーザー統計。
- `GET /api/admin/users`, `GET /api/admin/users/:userId`, `PUT /api/admin/users/:userId`, `DELETE /api/admin/users/:userId` (Admin JWT) — ユーザー管理。

---

## LINE Webhook

- `POST /webhook` — LINE Messaging API イベントを受信（`x-line-signature` 検証必須、即座に `200 OK` を返却）。

## エラーレスポンス形式

エラー時は `success: false` および `error`（添付 API 等では構造化エラー `code` を含む）を返却します：

```json
{
  "success": false,
  "code": "FILE_TOO_LARGE",
  "error": "File exceeds maximum allowed size"
}
```

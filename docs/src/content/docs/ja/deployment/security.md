---
title: セキュリティベストプラクティス
description: JWT 認証、CORS、Webhook 署名検証、および添付ファイル保護。
---

## 1. JWT 認証と RBAC

- **HS256 JWT**: `/api/user/login` および `/api/admin/login` で `JWT_SECRET`（16文字以上必須）を用いて署名発行されます。
- **ロール制御**: `USER` と `ADMIN` をサポート。管理者ルート（`/api/admin/*`）は `authenticateToken` + `authorizeRole('ADMIN')` を強制し、最後の管理者の削除を禁止します。
- **本番起動時の警告**: `NODE_ENV=production` 時、`JWT_SECRET` が既定値のまま、または `DEFAULT_ADMIN_PASSWORD` が `Admin123!@#` のままの場合、`src/config/environment.ts` が `[SECURITY]` 警告を出力します。

## 2. CORS 設定

環境変数 `CORS_ORIGIN`（カンマ区切り）で許可オリジンを制御します（`src/server.ts`）：

```ts
const corsOrigin = config.app.corsOrigin;
this.app.use(cors(corsOrigin ? { origin: corsOrigin.split(',').map(o => o.trim()) } : {}));
```

本番環境では必ず明示的なオリジン（例: `CORS_ORIGIN=https://your-domain.com`）を設定してください。

## 3. LINE Webhook 署名検証

`POST /webhook` は `lineSignatureMiddleware`（`@line/bot-sdk` の `validateSignature`）により生リクエストボディ（`req.rawBody`）と `LINE_CHANNEL_SECRET` で `x-line-signature` を検証し、不正なリクエストを拒否します。

## 4. ファイル添付の安全性 (`src/attachments/`)

- `Content-Type: application/octet-stream` 以外（`415`）、サイズ上限超過（`ATTACHMENT_MAX_FILE_BYTES`, デフォルト 10 MiB, `413`）、メッセージあたり件数上限超過（`ATTACHMENT_MAX_FILES_PER_MESSAGE`, デフォルト 5 件）を拒否します。
- バイナリ拡張子/マジックバイトおよび埋め込みテキストのないスキャン PDF を拒否（`415`）します。
- ファイル名をサニタイズし、SHA-256 コンテンツアドレス配下に読み取り専用（`0o400`）で保存。`read_uploaded_file` は当該セッションで受理されたファイルのみ閲覧可能です。
- 添付内容は `<attached-file>` タグで隔離し、システムプロンプト側でプロンプトインジェクション防御を行います。

## 5. ログと機密情報マスキング

`src/utils/logger.ts` は `api_key`, `token`, `secret`, `password`, `auth`, `url` 等のキーや機密パターン（`sk-...`, `eyJ...`, `postgresql://...`）を JSON ログ出力時に自動マスクします。本番では `LOG_LEVEL=info` の設定を推奨します。

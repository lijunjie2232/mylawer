---
title: Docker および本番デプロイ
description: Docker Compose またはネイティブ Node.js + PostgreSQL によるデプロイ構成。
---

法律アシスタントは環境に合わせて 3 つのデプロイ方式に対応しています。

## 1. オールインワン Docker デモ (`docker-compose-demo.yaml`)

`Dockerfile_demo`（`postgres:18.4-trixie` + Node.js 24 + `supervisord`）により、PostgreSQL と Node.js アプリを 1 コンテナ（`las`）で起動します。

```bash
cp .env.example .env
# .env に LLM_API_KEY, JWT_SECRET, POSTGRES_PASSWORD 等を設定
docker compose -f docker-compose-demo.yaml up -d --build
```

- `.env` から `${VAR}` 展開で環境変数を読み込み、ポート `3000` を公開します。
- `webmcp` のヘッドレスブラウザ安定動作のため `shm_size: "1gb"` を確保しています。
- **永続化の注意**: `docker-compose-demo.yaml` の `volumes:` セクションはデモ用途のためデフォルトでコメントアウトされています。データを永続化する場合は `postgres_data` と `postgres_logs` のコメントを解除してください。
- **MCP フィルターの注意**: `docker-compose-demo.yaml` では `ALLOWED_MCP_TOOLS` が compose ファイル内に明示指定されているため、変更する場合は compose ファイル側を編集してください。

## 2. アプリ・DB 分離構成 (`docker-compose.yaml`)

アプリケーション（`las-app`, `Dockerfile`）と PostgreSQL（`las-sql`）を専用ブリッジネットワーク（`las-net`）上の別コンテナとして起動し、`postgres_data` / `postgres_logs` ボリュームで永続化します：

```bash
docker compose up -d --build
```

- `.env.prod` を `/app/.env` として、また `./third/legal-mcp/config.yaml` をコンテナへマウントします。
- `.env.prod` の `DATABASE_URL` がサービス名 `sql`（例: `postgresql://las_user:las_passwd@sql:5432/las?schema=public`）を指していること、および `ports` と `PORT` が一致していることを確認してください。

## 3. ネイティブ Node.js + リソース最適化 Docker PostgreSQL (`postgresql-dev.yml`)

単一マシンで省メモリかつ高速に運用する場合（ホスト側の Node.js 24 と `~/.cache/camoufox` キャッシュを直接利用）に推奨される構成です：

```bash
# 1. リソース制限付き PostgreSQL を 127.0.0.1:15432 で起動
docker compose --env-file .env.prod -f postgresql-dev.yml up -d --wait

# 2. マイグレーションおよび初期管理者作成
DOTENV_CONFIG_PATH=.env.prod pnpm db:migrate:deploy
DOTENV_CONFIG_PATH=.env.prod pnpm db:init-admin

# 3. ビルドおよびヒープ上限付きで起動
pnpm db:generate && pnpm build && pnpm build:frontend
DOTENV_CONFIG_PATH=.env.prod node --max-old-space-size=512 --optimize-for-size dist/index.js --server
```

`postgresql-dev.yml` は PostgreSQL を `512m` RAM / `1.0` CPU（`shared_buffers=128MB`, `max_connections=40`, `work_mem=4MB`）に制限し、`127.0.0.1:15432` のみにバインドします。`systemd` ユーザーサービス（`MemoryHigh=768M`, `MemoryMax=1536M`, `CPUQuota=200%`）と組み合わせることで自動再起動と安定運用が可能です。

## 監視とログ確認

```bash
docker logs -f las            # オールインワンデモ
docker logs -f las-postgres   # PostgreSQL コンテナ
curl http://localhost:3000/health
```

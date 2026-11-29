---
title: クイックスタート
description: Docker Compose を使用して数分で法律アシスタントを起動。
---

法律アシスタントを体験する最も速い方法は、事前設定済みのオールインワン Docker デモ構成を使用することです。アプリケーションサーバー、Web フロントエンド、PostgreSQL データベース、および MCP サーバー（`legal-mcp`・`webmcp`）がすべて含まれています。

## 前提条件

- **Docker** と **Docker Compose** (`docker compose`) がインストールされていること。
- **LLM API キー**（OpenAI / Anthropic / OpenRouter 互換）。

## 3 ステップセットアップ（Docker オールインワン）

### 1. クローンと準備

```bash
git clone https://github.com/lijunjie2232/mylawer.git
cd mylawer
git submodule update --init --recursive
cp .env.example .env
```

### 2. LLM の設定

`.env` ファイルを編集して API キーを設定します（本番利用時は `JWT_SECRET` と `POSTGRES_PASSWORD` も必ず変更してください）：

```bash
LLM_MODEL_PROVIDER=openai
LLM_API_KEY=sk-....
```

### 3. Docker Compose で実行

```bash
docker compose -f docker-compose-demo.yaml up -d --build
```

> **ローカル開発の代替手順**: PostgreSQL のみ Docker で起動し、Node.js をホスト側で実行する場合：
> ```bash
> docker compose -f postgresql-dev.yml up -d --wait
> pnpm install
> cd third/legal-mcp/js_legal && pnpm install && pnpm build && cd ../../..
> cd third/webmcp && pnpm install && pnpm binary:sync && cd ../..
> pnpm db:generate && pnpm db:migrate:dev && pnpm db:init-admin
> pnpm dev:full
> ```

## 動作確認

起動後、以下からシステムにアクセスできます：

- **ウェブ UI**: [http://localhost:3000](http://localhost:3000)
- **API ドキュメント (Swagger UI)**: [http://localhost:3000/docs](http://localhost:3000/docs)
- **ヘルスチェック**: [http://localhost:3000/health](http://localhost:3000/health)

### デフォルトの管理者クレデンシャル

- **メール**: `admin@example.com`
- **パスワード**: `Admin123!@#`

## 次のステップ

- [LLM プロバイダーの設定](../../config/llm/) について学ぶ。
- [ウェブ UI の機能](../../guides/web-ui/) を探索する。
- ローカルで開発したい場合は [手動インストールガイド](../../getting-started/installation/) を確認する。

---
title: 手動インストール
description: ローカル開発およびネイティブデプロイのための法律アシスタント手動インストールガイド。
---

このガイドでは、ローカルマシン上で法律アシスタントを手動インストールして開発・本番運用する手順を説明します。

## 前提条件

- **Node.js**: v20 以上（v24 推奨）。
- **pnpm**: v10（v9 以上対応、ワークスペースでは `pnpm@10.29.2` を指定）。
- **PostgreSQL**: v16 以上の稼働中インスタンス（同梱の `postgresql-dev.yml` を利用可能）。
- **Git**: リポジトリおよびサブモジュールのクローン用。

## インストールステップ

### 1. リポジトリのクローン

```bash
git clone https://github.com/lijunjie2232/mylawer.git
cd mylawer
git submodule update --init --recursive
```

### 2. 依存関係のインストール

法律アシスタントは pnpm ワークスペースでバックエンド・フロントエンド・MCP サーバーを管理しています。

```bash
pnpm install
```

### 3. 環境設定

サンプルの環境変数ファイルをコピーして編集します：

```bash
cp .env.example .env
```

`DATABASE_URL` が PostgreSQL インスタンスを指していることを確認してください（`postgresql-dev.yml` を使用する場合はポート `15432`）：

```bash
DATABASE_URL="postgresql://las_user:las_passwd@localhost:15432/las?schema=public"
```

`.env.prod` など別ファイルを読み込む場合は `DOTENV_CONFIG_PATH=.env.prod` を指定できます。

### 4. データベースのセットアップ

Prisma クライアントを生成し、マイグレーションおよび初期管理者アカウントを作成します：

```bash
pnpm db:generate
pnpm db:migrate:dev    # 本番環境では pnpm db:migrate:deploy
pnpm db:init-admin
```

### 5. フロントエンドおよび MCP サーバーのビルド

```bash
# フロントエンドのビルド
pnpm build:frontend

# legal-mcp (Node.js/TypeScript 版) のビルドと設定配置
cd third/legal-mcp/js_legal && pnpm install && pnpm build && cd ../../..
cp -n third/legal-mcp/config.example.yaml third/legal-mcp/config.yaml

# webmcp の Camoufox ブラウザバイナリ同期（src/MCPServerWrapper.js を直接実行するためビルド不要）
cd third/webmcp && pnpm install && pnpm binary:sync && cd ../..

# メインバックエンドのビルド
pnpm build
```

## アプリケーションの実行

### 開発モード

```bash
# バックエンド + Vite フロントエンド開発サーバー（推奨）
pnpm dev:full

# バックエンド + フロントエンドのウォッチビルド
pnpm dev

# バックエンドのみホットリロード起動
pnpm dev:server
```

### 本番モード

```bash
pnpm build
pnpm start:server
# node dist/index.js --server と同等
```

## トラブルシューティング

### MCP サーバーが接続されない

- **`legal-mcp`**: `third/legal-mcp/js_legal/build/index.js` が生成されていること、および `third/legal-mcp/config.yaml` が存在することを確認してください。
- **`webmcp`**: `third/webmcp` で依存関係がインストール済みであり、ブラウザバイナリが同期されていること（Camoufox は `pnpm binary:sync`、`BROWSER_ENGINE=cloakbrowser` 時は `pnpm binary:sync:cloakbrowser`）を確認してください。

### データベースの権限

`DATABASE_URL` のユーザーにテーブル作成およびマイグレーション権限（Prisma テーブルおよび LangGraph チェックポイントテーブル）があることを確認してください。

## 次のステップ

- [LLM プロバイダー](../../config/llm/) を設定する。
- [システム概要](../../concepts/overview/) について学ぶ。

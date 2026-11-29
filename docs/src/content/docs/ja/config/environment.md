---
title: 環境変数
description: 法律アシスタントがサポートするすべての環境変数リファレンス。
---

法律アシスタントは起動時に Zod（`src/config/environment.ts`）で環境変数を検証します。デフォルトでは `.env` を読み込みますが、`DOTENV_CONFIG_PATH` を指定すると任意のファイル（例: `.env.prod`）を読み込めます。

## 一般・サーバー設定

| 変数名 | 型 | デフォルト | 必須 | 説明 |
| :--- | :--- | :--- | :---: | :--- |
| `DOTENV_CONFIG_PATH` | string | `.env` | 任意 | 起動時に読み込む環境変数ファイルパス。 |
| `NODE_ENV` | `development` \| `production` \| `test` | `development` | 任意 | Prisma クエリログ出力、エラースタック表示、本番セキュリティ警告を制御。 |
| `PORT` | number | `3000` | 任意 | HTTP サーバーの待ち受けポート。 |
| `CORS_ORIGIN` | string (CSV) | *(リクエスト Origin を反映)* | 任意 | 許可する CORS オリジン（カンマ区切り）。 |
| `LOG_LEVEL` | `error` \| `warn` \| `info` \| `debug` | `info` | 任意 | JSON 構造化ログの出力レベル。 |

## LLM 設定

| 変数名 | 型 | デフォルト | 必須 | 説明 |
| :--- | :--- | :--- | :---: | :--- |
| `LLM_MODEL_PROVIDER` | string | `openai` | 任意 | LangChain プロバイダー（`openai`, `anthropic`, `ollama`）。 |
| `LLM_BASE_URL` | string | `https://api.openai.com/v1` | 任意 | API リクエストおよび `/models` 取得のベース URL。 |
| `LLM_API_KEY` | string | — | **必須** | LLM プロバイダーの API キー。 |
| `LLM_MODEL_NAME` | string | `gpt-4o-mini` | 任意 | `/models` 取得失敗時のフォールバックモデル名。 |
| `DEFAULT_MODEL` | string | *(先頭の有効モデル)* | 任意 | 優先使用するデフォルトモデル ID。 |
| `ALLOW_MODELS` | string (`,` / `;`) | *(全モデル許可)* | 任意 | 許可するモデル ID のホワイトリスト。 |
| `LLM_MAX_TOKENS` | number | `8192` | 任意 | 最大出力トークン数（モデル上限に合わせて自動クランプ）。 |
| `LLM_TEMPERATURE` | number | `0.7` | 任意 | サンプリング温度（`.env.example` では `0.3`）。 |
| `USE_FREE_MODEL` | boolean | `false` | 任意 | `true` の場合、`FREE_MODEL_BASE_URL` から無料ツール対応モデルを自動取得。 |
| `FREE_MODEL_BASE_URL` | string | `https://openrouter.ai/api/v1` | 任意 | `USE_FREE_MODEL=true` 時のベース URL。 |

## データベース・接続プール設定

| 変数名 | 型 | デフォルト | 必須 | 説明 |
| :--- | :--- | :--- | :---: | :--- |
| `DATABASE_URL` | URL | — | **必須** | Prisma および LangGraph `PostgresSaver` 用の PostgreSQL 接続 URL。 |
| `DB_TYPE` | string | `postgresql` | 任意 | データベース種別識別子。 |
| `DB_POOL_MAX` | number | `10` | 任意 | Prisma `pg.Pool` の最大接続数。 |
| `CHECKPOINT_POOL_MAX` | number | `5` | 任意 | LangGraph `PostgresSaver` `pg.Pool` の最大接続数。 |
| `POSTGRES_USER` | string | `las_user` | Docker | Docker Compose / `supervisord` 用の PostgreSQL ユーザー名。 |
| `POSTGRES_PASSWORD` | string | — | Docker | Docker Compose 用の PostgreSQL パスワード。 |
| `POSTGRES_DB` | string | `las` | Docker | Docker Compose 用のデータベース名。 |
| `RUN_MIGRATIONS` | boolean | `true` | Docker | Docker デモ起動時にマイグレーションを自動実行するか。 |
| `INIT_ADMIN` | boolean | `true` | Docker | Docker デモ起動時に初期管理者アカウントを作成するか。 |

## 認証・セキュリティ設定

| 変数名 | 型 | デフォルト | 必須 | 説明 |
| :--- | :--- | :--- | :---: | :--- |
| `JWT_SECRET` | string (16文字以上) | — | **必須** | HS256 JWT 署名シークレット。 |
| `JWT_EXPIRES_IN` | number (秒) | `86400` | 任意 | アクセストークン有効期限（24時間）。 |
| `SESSION_TOKEN_EXPIRES_IN` | number (秒) | `604800` | 任意 | クライアント側セッショントークン有効期限（7日間）。 |
| `DEFAULT_ADMIN_EMAIL` | email | `admin@example.com` | 任意 | `pnpm db:init-admin` で作成する管理者メールアドレス。 |
| `DEFAULT_ADMIN_PASSWORD` | string (8文字以上) | `Admin123!@#` | 任意 | 初期管理者パスワード（本番では必ず変更してください）。 |

## ファイル添付設定

| 変数名 | 型 | デフォルト | 必須 | 説明 |
| :--- | :--- | :--- | :---: | :--- |
| `ATTACHMENT_DIR` | string | `data/attachments/v1` | 任意 | コンテンツアドレス型ローカル添付ストレージの保存先ディレクトリ。 |
| `ATTACHMENT_MAX_FILE_BYTES` | integer | `10485760` (10 MiB) | 任意 | 1ファイルあたりの最大アップロードサイズ（バイト）。 |
| `ATTACHMENT_MAX_FILES_PER_MESSAGE` | integer | `5` | 任意 | 1メッセージあたりの最大添付ファイル数。 |

## MCP・ブラウザ・外部連携

| 変数名 | 型 | デフォルト | 必須 | 説明 |
| :--- | :--- | :--- | :---: | :--- |
| `ALLOWED_MCP_TOOLS` | string (`,` / `;`) | *(全ツール許可)* | 任意 | `serverName_toolName` 形式の MCP ツールホワイトリスト。 |
| `BROWSER_ENGINE` | `camoufox` \| `cloakbrowser` | `camoufox` | 任意 | `webmcp` で使用するブラウザエンジン。 |
| `LINE_CHANNEL_SECRET` | string | — | 任意 | LINE Messaging API チャネルシークレット。 |
| `LINE_ACCESS_TOKEN` | string | — | 任意 | LINE Messaging API チャネルアクセストークン。 |
| `TAVILY_API_KEY` | string | — | 任意 | 任意の Tavily 検索 API キー。 |
| `JINA_API_KEY` | string | — | 任意 | 任意の Jina Reader API キー。 |

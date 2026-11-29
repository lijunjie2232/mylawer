---
title: システム概要
description: 法律アシスタントのアーキテクチャ構成を理解する。
---

法律アシスタントは、**LangChain**・**LangGraph**・**PostgreSQL**・**Model Context Protocol (MCP)** を組み合わせたモジュラーかつイベント駆動なアーキテクチャを採用しています。

## アーキテクチャの 4 層構造

### 1. インターフェース層
- **Web UI** (`frontend/`): React 19 + Vite + Material UI (MUI) による SPA。リアルタイム SSE ストリーミング、思考過程・ツール呼び出しのタイムライン表示、ドラッグ＆ドロップでのファイル添付、停止/再開/再試行、送信キューに対応。
- **LINE Bot** (`src/handlers/lineBotHandler.ts`): HMAC-SHA256 署名検証付きの Express Webhook (`/webhook`)。ローディング表示および `replyMessage` → `pushMessage` フォールバックに対応。
- **CLI** (`src/index.ts`): 対話型 REPL および単発クエリ実行に対応したコマンドラインインターフェース。

### 2. サーバー・永続化層 (`src/server.ts`, `src/routes/`, `src/services/`)
- **Express 5 API**: JWT 認証・RBAC、チャットセッション管理、SSE ストリーミング (`/api/legal/query/stream`)、バイナリストリーム添付アップロード (`/api/attachments/upload`)、Swagger UI (`/docs`) を提供。
- **PostgreSQL + Prisma 7**: ユーザー・ロール・チャットセッション・メッセージに加え、追記型の永続イベントログ `SessionEvent` (`turn/*`, `step/*`, `user/message`, `assistant/message`, `tool/call`, `tool/result`) を保存。
- **LangGraph チェックポインター (`PostgresMemoryManager`)**: 会話状態を PostgreSQL (`checkpoints`, `checkpoint_blobs`, `checkpoint_writes`) に永続化し、マルチターン会話や中断からの再開 (`continue: true`) を実現。
- **添付ファイルストア (`src/attachments/`)**: SHA-256 によるコンテンツアドレス型ローカル保存（重複排除・抽出テキストキャッシュ）に加え、UTF-8/UTF-16/Shift_JIS/EUC-JP 判定および `pdfjs-dist` による埋め込みテキスト PDF 抽出を実行。

### 3. エージェント・スキル層 (`src/agents/`)
- **LangChain / LangGraph エージェント (`LegalAgent`)**: プロンプトキャッシュ効率を意識した静的システムプロンプトに、`skills/` から読み込んだドメインスキル（例: `skills/legal-advisor/SKILL.md` の Verify-First 相談手順）を注入。
- **ミドルウェアパイプライン (`src/agents/hooks.ts`)**:
  - `runtimeContextMiddleware`（システムプロンプトキャッシュを壊さずに `Asia/Tokyo` 日付と Verify-First リマインダーを注入）
  - `modelRetryMiddleware` および `maxTokensClampMiddleware`（プロバイダ上限超過 400 エラー時に自動で `maxTokens` をクランプして再試行）
  - `toolTimeoutMiddleware`（30秒タイムアウト）および `repeatToolGuardMiddleware`（同一引数の連続呼び出し抑止）
  - `toolCallLimitMiddleware`（1ターン最大 10 回のツール呼び出し制限）
  - `summarizationMiddleware`（12,000 トークンまたは 30 メッセージ超過時に自動要約）
- **組み込み添付ファイルツール (`read_uploaded_file`)**: 大容量の添付ファイルをセッション単位でページ分割閲覧・キーワード検索。
- **ランタイム事前ウォームアップ**: サーバー起動時にスキル読み込み・MCP 接続・PostgresSaver・デフォルトモデルのエージェント初期化を並列実行し、初回チャットのコールドスタート待ちを解消。

### 4. MCP ツール層 (`src/mcp/`, `third/`)
- **`legal-mcp`** (`third/legal-mcp/js_legal`): Kuromoji 形態素解析インデックス化された Elasticsearch から日本法令を検索・取得する Node.js/TypeScript 製 stdio MCP サーバー。
- **`webmcp`** (`third/webmcp`): Camoufox（デフォルト）または CloakBrowser を用いて複数エンジン検索・HTML/PDF 解析を行う Node.js 製 stdio MCP サーバー。

## リクエスト処理フロー

1. ユーザーが Web UI / CLI / LINE Bot から質問（および任意の `attachmentReceiptIds`）を送信します。
2. `LegalChatService` が添付ファイルを受理し、セッションを準備、`ModelManager` で利用モデルを解決します。
3. `LegalAgent` が LangGraph をストリーミング実行し、必要に応じて `legal-mcp`・`webmcp`・`read_uploaded_file` を呼び出します。
4. `assistant/delta` / `assistant/reasoning-delta` を SSE で即時配信しつつ、確定イベントを非同期で `SessionEvent` / `Message` テーブルへ永続化します。
5. 最終的な構造化回答（結論 / 根拠 / 補足 / 免責）を返却し、PostgreSQL チェックポイントを更新します。

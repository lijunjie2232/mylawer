# 法律アシスタント (Law Assistant)
[![English Version](https://img.shields.io/badge/Readme-en-blue)](./README_en.md)

LangChain・LangGraph と Model Context Protocol (MCP) を基盤としたインテリジェントな法的コンサルティングアシスタントです。日本の法令・判例検索と最新ウェブ情報の検証（Verify-First）を組み合わせ、根拠のある法的回答を提供します。

## 🚀 ライブデモ

**[🌐 オンラインデモを試す](https://l2533584225-las.hf.space)**

## 🌟 主な特徴

- 🤖 **インテリジェント Q&A & スキル駆動エージェント**: OpenAI / Anthropic 互換 LLM、リトライ・ツールタイムアウト・重複呼び出し防止・自動会話要約ミドルウェアおよび `skills/` ベースの専門プロンプトを搭載。
- 🔍 **法的ドキュメント検索 (`legal-mcp`)**: Elasticsearch（Kuromoji 日本語形態素解析）を通じた日本法令の高速検索・条文取得。
- 🌐 **リアルタイムウェブ検索 (`webmcp`)**: Camoufox / CloakBrowser を用いた複数エンジン検索・ウェブページ本文/PDF解析。
- 📎 **ファイル添付分析**: テキスト系ファイル（`.txt`, `.md`, `.csv`, `.json`, `.html` 等）および埋め込みテキスト PDF（`pdfjs-dist`）のアップロード・内容検索（`read_uploaded_file` ツール）に対応。
- ⚡ **リアルタイム SSE ストリーミング & 永続イベントログ**: 思考過程・ツール呼び出し・回答生成をリアルタイム表示。中断からの再開（Continue）・再試行（Retry）・送信キューに対応し、LangGraph PostgreSQL チェックポイントと永続イベントログを保持。
- 📱 **マルチインターフェース**: **Web UI**（React + Material UI）、**CLI**、**LINE Bot** に対応。
- 🔐 **認証・権限管理**: JWT 認証、セッション履歴管理、ロールベースアクセス制御（`USER` / `ADMIN`）および管理者 API。

## 🚀 クイックスタート

### Docker Compose（オールインワン・デモ構成）

```bash
git clone https://github.com/lijunjie2232/mylawer.git
cd mylawer
git submodule update --init --recursive
cp .env.example .env
```

`.env` を編集して `LLM_API_KEY` 等を設定後、起動します：

```bash
docker compose -f docker-compose-demo.yaml up -d --build
```

起動後、[http://localhost:3000](http://localhost:3000) にアクセスしてください。
- **初期管理者メール**: `admin@example.com`
- **初期管理者パスワード**: `Admin123!@#`

### ローカル開発 / ネイティブ実行（Docker PostgreSQL 利用）

```bash
docker compose -f postgresql-dev.yml up -d --wait
pnpm install
pnpm db:generate
pnpm db:migrate:deploy
pnpm db:init-admin
pnpm dev:full
```

## 📚 ドキュメント

詳細なガイドは Starlight ドキュメントサイトを参照してください：

- **ドキュメントサイト (日本語)**: [https://lijunjie2232.github.io/mylawer/ja/](https://lijunjie2232.github.io/mylawer/ja/)（ローカル: [docs/src/content/docs/ja/index.mdx](./docs/src/content/docs/ja/index.mdx)）
- **クイックスタート**: [スタートガイド](https://lijunjie2232.github.io/mylawer/ja/getting-started/quickstart/)
- **システム概要**: [アーキテクチャ](https://lijunjie2232.github.io/mylawer/ja/concepts/overview/)
- **設定リファレンス**: [環境変数](https://lijunjie2232.github.io/mylawer/ja/config/environment/)
- **API リファレンス**: [API 仕様](https://lijunjie2232.github.io/mylawer/ja/reference/api/)（サーバー起動中は `/docs` で Swagger UI を閲覧可能）

## 🛠️ 技術スタック

- **Backend**: Node.js 24, Express 5, TypeScript, Zod
- **AI Orchestration**: LangChain, LangGraph, `@langchain/langgraph-checkpoint-postgres`
- **Protocol & Submodules**: Model Context Protocol (MCP) — [`legal-mcp`](./third/legal-mcp/README.md), [`webmcp`](./third/webmcp/README.md), [`webmcp-r`](./third/webmcp-r/README.md)
- **Frontend**: React 19, Vite, TypeScript, Material UI (MUI)
- **Database**: PostgreSQL 18, Prisma 7 (`@prisma/adapter-pg`)
- **Deployment**: Docker Compose, supervisord, systemd

## 🤝 貢献

プルリクエストは大歓迎です。大きな変更を加える場合は、まず Issue を立てて議論してください。

## 📄 ライセンス

[LICENSE](./LICENSE) ファイルを参照してください（GPL-3.0-only）。

---

⚠️ **免責事項**: このアシスタントが提供する情報は参考用であり、法的助言を構成するものではありません。重要な判断を下す前に、必ず資格を持つ弁護士に相談してください。

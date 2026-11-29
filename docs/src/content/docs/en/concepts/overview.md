---
title: System Overview
description: Understanding the architecture of Law Assistant.
---

Law Assistant uses a modular, event-driven architecture powered by **LangChain**, **LangGraph**, **PostgreSQL**, and the **Model Context Protocol (MCP)**.

## Architectural Layers

### 1. Interface Layer
- **Web UI** (`frontend/`): React 19 + Vite + Material UI (MUI) single-page app with real-time SSE streaming, collapsible reasoning/tool trace cards, drag-and-drop file attachments, Stop/Continue/Retry controls, and message queueing.
- **LINE Bot** (`src/handlers/lineBotHandler.ts`): Express webhook (`/webhook`) with HMAC-SHA256 signature validation, loading indicators, and reply/push fallback.
- **CLI** (`src/index.ts`): Interactive REPL and one-shot command-line legal query interface.

### 2. Server & Persistence Layer (`src/server.ts`, `src/routes/`, `src/services/`)
- **Express 5 API**: Handles authentication (JWT + RBAC), chat session CRUD, streaming SSE responses (`/api/legal/query/stream`), raw binary attachment uploads (`/api/attachments/upload`), and OpenAPI Swagger docs (`/docs`).
- **PostgreSQL + Prisma 7**: Stores users, roles, chat sessions, messages, and append-only durable `SessionEvent` logs (`turn/*`, `step/*`, `user/message`, `assistant/message`, `tool/call`, `tool/result`).
- **LangGraph Checkpointer (`PostgresMemoryManager`)**: Persists multi-turn LangGraph agent state in PostgreSQL (`checkpoints`, `checkpoint_blobs`, `checkpoint_writes`), enabling seamless conversation continuity and interrupted-turn resumption (`continue: true`).
- **Attachment Store (`src/attachments/`)**: Content-addressed local storage (SHA-256 deduplication, sidecar extracted-text cache) with UTF-8/UTF-16/Shift_JIS/EUC-JP decoding and `pdfjs-dist` embedded-text PDF extraction.

### 3. Agent & Skills Layer (`src/agents/`)
- **LangChain / LangGraph Agent (`LegalAgent`)**: Combines a static, prompt-cache-friendly system prompt with dynamic domain skills loaded from `skills/` (e.g., `skills/legal-advisor/SKILL.md` for Verify-First legal research).
- **Middleware Pipeline (`src/agents/hooks.ts`)**:
  - `runtimeContextMiddleware` (injects `Asia/Tokyo` date and Verify-First reminder without busting the system prompt cache)
  - `modelRetryMiddleware` & `maxTokensClampMiddleware` (auto-clamps provider token limits on 400 errors)
  - `toolTimeoutMiddleware` (30s cooperative timeout) & `repeatToolGuardMiddleware`
  - `toolCallLimitMiddleware` (max 10 tool calls per run)
  - `summarizationMiddleware` (automatic history summarization beyond 12,000 tokens or 30 messages)
- **Built-in Attachment Tool (`read_uploaded_file`)**: Session-scoped paginated reader and keyword searcher for large uploaded documents.
- **Runtime Warmup**: On startup, the server initializes skills, MCP servers, Postgres checkpointer, and the default model agent in parallel to eliminate first-request cold starts.

### 4. MCP Tool Layer (`src/mcp/`, `third/`)
- **`legal-mcp`** (`third/legal-mcp/js_legal`): Node.js/TypeScript stdio MCP server querying Kuromoji-indexed Japanese laws in Elasticsearch.
- **`webmcp`** (`third/webmcp`): Node.js stdio MCP server providing multi-engine web search and HTML/PDF page parsing via Camoufox (default) or CloakBrowser.

## Request Data Flow

1. A user submits a question (and optional staged `attachmentReceiptIds`) via Web UI, CLI, or LINE Bot.
2. `LegalChatService` admits attachments, creates/loads the session, and resolves the requested model via `ModelManager`.
3. `LegalAgent` streams LangGraph execution events, invoking `legal-mcp`, `webmcp`, and/or `read_uploaded_file` as needed.
4. Live deltas (`assistant/delta`, `assistant/reasoning-delta`) stream immediately over SSE while durable events are persisted asynchronously to `SessionEvent` and `Message`.
5. The final structured Japanese legal response (Conclusion / Legal Basis / Notes / Disclaimer) is delivered and checkpointed in PostgreSQL.

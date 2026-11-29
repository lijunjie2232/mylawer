---
title: Environment Variables
description: Complete reference of environment variables supported by Law Assistant.
---

Law Assistant validates environment variables at startup using Zod (`src/config/environment.ts`). By default it reads `.env`; set `DOTENV_CONFIG_PATH` to load another file (e.g., `.env.prod`).

## General & Server

| Variable | Type | Default | Required | Description |
| :--- | :--- | :--- | :---: | :--- |
| `DOTENV_CONFIG_PATH` | string | `.env` | No | Path to the `.env` file loaded at startup. |
| `NODE_ENV` | `development` \| `production` \| `test` | `development` | No | Controls Prisma query logging, error stack exposure, and production security warnings. |
| `PORT` | number | `3000` | No | HTTP server listening port. |
| `CORS_ORIGIN` | string (CSV) | *(reflects request origin)* | No | Comma-separated list of allowed CORS origins. |
| `LOG_LEVEL` | `error` \| `warn` \| `info` \| `debug` | `info` | No | Structured JSON log verbosity. |

## LLM Configuration

| Variable | Type | Default | Required | Description |
| :--- | :--- | :--- | :---: | :--- |
| `LLM_MODEL_PROVIDER` | string | `openai` | No | LangChain provider (`openai`, `anthropic`, `ollama`). |
| `LLM_BASE_URL` | string | `https://api.openai.com/v1` | No | Base URL for API calls and `/models` discovery. |
| `LLM_API_KEY` | string | — | **Yes** | API key for the LLM provider. |
| `LLM_MODEL_NAME` | string | `gpt-4o-mini` | No | Fallback model if `/models` discovery fails. |
| `DEFAULT_MODEL` | string | *(first enabled model)* | No | Preferred default model ID. |
| `ALLOW_MODELS` | string (`,` / `;`) | *(all models)* | No | Whitelist of allowed model IDs. |
| `LLM_MAX_TOKENS` | number | `8192` | No | Max output tokens (auto-clamped to provider limits). |
| `LLM_TEMPERATURE` | number | `0.7` | No | Sampling temperature (`.env.example` suggests `0.3`). |
| `USE_FREE_MODEL` | boolean | `false` | No | When `true`, discovers free tool-capable models via `FREE_MODEL_BASE_URL`. |
| `FREE_MODEL_BASE_URL` | string | `https://openrouter.ai/api/v1` | No | Base URL used when `USE_FREE_MODEL=true`. |

## Database & Connection Pooling

| Variable | Type | Default | Required | Description |
| :--- | :--- | :--- | :---: | :--- |
| `DATABASE_URL` | URL | — | **Yes** | PostgreSQL connection URL for Prisma and LangGraph `PostgresSaver`. |
| `DB_TYPE` | string | `postgresql` | No | Database type identifier. |
| `DB_POOL_MAX` | number | `10` | No | Max connections in the Prisma `pg.Pool`. |
| `CHECKPOINT_POOL_MAX` | number | `5` | No | Max connections in the LangGraph `PostgresSaver` `pg.Pool`. |
| `POSTGRES_USER` | string | `las_user` | Docker | PostgreSQL username for Docker Compose / `supervisord`. |
| `POSTGRES_PASSWORD` | string | — | Docker | PostgreSQL password for Docker Compose. |
| `POSTGRES_DB` | string | `las` | Docker | PostgreSQL database name for Docker Compose. |
| `RUN_MIGRATIONS` | boolean | `true` | Docker | Run Prisma migrations on Docker demo startup. |
| `INIT_ADMIN` | boolean | `true` | Docker | Seed default admin account on Docker demo startup. |

## Authentication & Security

| Variable | Type | Default | Required | Description |
| :--- | :--- | :--- | :---: | :--- |
| `JWT_SECRET` | string (≥16 chars) | — | **Yes** | HS256 JWT signing secret. |
| `JWT_EXPIRES_IN` | number (sec) | `86400` | No | Access token TTL (24 hours). |
| `SESSION_TOKEN_EXPIRES_IN` | number (sec) | `604800` | No | Client session token TTL (7 days). |
| `DEFAULT_ADMIN_EMAIL` | email | `admin@example.com` | No | Default admin email seeded by `pnpm db:init-admin`. |
| `DEFAULT_ADMIN_PASSWORD` | string (≥8 chars) | `Admin123!@#` | No | Default admin password (change in production). |

## File Attachments

| Variable | Type | Default | Required | Description |
| :--- | :--- | :--- | :---: | :--- |
| `ATTACHMENT_DIR` | string | `data/attachments/v1` | No | Local content-addressed storage root for uploaded files. |
| `ATTACHMENT_MAX_FILE_BYTES` | integer | `10485760` (10 MiB) | No | Maximum size per uploaded file in bytes. |
| `ATTACHMENT_MAX_FILES_PER_MESSAGE` | integer | `5` | No | Maximum attachments allowed per message. |

## MCP, Browser & Integrations

| Variable | Type | Default | Required | Description |
| :--- | :--- | :--- | :---: | :--- |
| `ALLOWED_MCP_TOOLS` | string (`,` / `;`) | *(all tools)* | No | MCP tool whitelist in `serverName_toolName` format. |
| `BROWSER_ENGINE` | `camoufox` \| `cloakbrowser` | `camoufox` | No | Browser engine passed to `webmcp`. |
| `LINE_CHANNEL_SECRET` | string | — | No | LINE Messaging API channel secret. |
| `LINE_ACCESS_TOKEN` | string | — | No | LINE Messaging API channel access token. |
| `TAVILY_API_KEY` | string | — | No | Optional Tavily search API key. |
| `JINA_API_KEY` | string | — | No | Optional Jina Reader API key. |

---
title: Quick Start
description: Get Law Assistant up and running in minutes using Docker Compose.
---

The fastest way to experience Law Assistant is using the pre-configured all-in-one Docker Demo setup. It includes the application server, web frontend, PostgreSQL database, and bundled MCP servers (`legal-mcp` and `webmcp`).

## Prerequisites

- **Docker** and **Docker Compose** (`docker compose`) installed.
- An **LLM API Key** (OpenAI, Anthropic, or OpenRouter-compatible).

## 3-Step Setup (Docker All-in-One)

### 1. Clone and Prepare

```bash
git clone https://github.com/lijunjie2232/mylawer.git
cd mylawer
git submodule update --init --recursive
cp .env.example .env
```

### 2. Configure LLM

Edit `.env` and set your API key (and strong `JWT_SECRET` / `POSTGRES_PASSWORD` for production):

```bash
LLM_MODEL_PROVIDER=openai
LLM_API_KEY=sk-....
```

### 3. Start with Docker Compose

```bash
docker compose -f docker-compose-demo.yaml up -d --build
```

> **Local development alternative**: If you prefer running Node.js on your host with PostgreSQL in Docker:
> ```bash
> docker compose -f postgresql-dev.yml up -d --wait
> pnpm install
> cd third/legal-mcp/js_legal && pnpm install && pnpm build && cd ../../..
> cd third/webmcp && pnpm install && pnpm binary:sync && cd ../..
> pnpm db:generate && pnpm db:migrate:dev && pnpm db:init-admin
> pnpm dev:full
> ```

## Verification

Once running, access the system at:

- **Web UI**: [http://localhost:3000](http://localhost:3000)
- **API Docs (Swagger UI)**: [http://localhost:3000/docs](http://localhost:3000/docs)
- **Health Check**: [http://localhost:3000/health](http://localhost:3000/health)

### Default Admin Credentials

- **Email**: `admin@example.com`
- **Password**: `Admin123!@#`

## Next Steps

- Learn how to [configure different LLM providers](../../config/llm/).
- Explore the [Web UI features](../../guides/web-ui/).
- Check the [Manual Installation guide](../../getting-started/installation/) for full local development instructions.

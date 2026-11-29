---
title: Manual Installation
description: Step-by-step guide to installing Law Assistant for local development and native deployment.
---

This guide covers installing Law Assistant directly on your machine for development or native production deployment.

## Prerequisites

- **Node.js**: v20 or higher (v24 recommended).
- **pnpm**: v10 (v9+ supported; workspace uses `pnpm@10.29.2`).
- **PostgreSQL**: v16+ running instance (or use the bundled `postgresql-dev.yml` Docker service).
- **Git**: To clone the repository and submodules.

## Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/lijunjie2232/mylawer.git
cd mylawer
git submodule update --init --recursive
```

### 2. Install Dependencies

Law Assistant uses a pnpm workspace to manage the backend, frontend, and MCP servers.

```bash
pnpm install
```

### 3. Environment Configuration

Copy the example environment file and edit it:

```bash
cp .env.example .env
```

Ensure `DATABASE_URL` points to your PostgreSQL instance (e.g., port `15432` if using `postgresql-dev.yml`):

```bash
DATABASE_URL="postgresql://las_user:las_passwd@localhost:15432/las?schema=public"
```

You can also load a custom env file (such as `.env.prod`) by setting `DOTENV_CONFIG_PATH=.env.prod`.

### 4. Database Setup

Generate the Prisma client, apply migrations, and create the default admin account:

```bash
pnpm db:generate
pnpm db:migrate:dev    # or pnpm db:migrate:deploy in production
pnpm db:init-admin
```

### 5. Build Frontend & MCP Servers

```bash
# Build frontend
pnpm build:frontend

# Build legal-mcp (Node.js/TypeScript implementation)
cd third/legal-mcp/js_legal && pnpm install && pnpm build && cd ../../..
cp -n third/legal-mcp/config.example.yaml third/legal-mcp/config.yaml

# Sync Camoufox browser binary for webmcp (no TS build needed; runs src/MCPServerWrapper.js directly)
cd third/webmcp && pnpm install && pnpm binary:sync && cd ../..

# Build main backend application
pnpm build
```

## Running the Application

### Development Mode

```bash
# Backend + Vite frontend dev server (recommended)
pnpm dev:full

# Backend + frontend watch build
pnpm dev

# Backend only with hot-reload
pnpm dev:server
```

### Production Mode

```bash
pnpm build
pnpm start:server
# Equivalent to: node dist/index.js --server
```

## Troubleshooting

### MCP Server Not Connecting

- **`legal-mcp`**: Verify `third/legal-mcp/js_legal/build/index.js` exists (`pnpm build` inside `third/legal-mcp/js_legal`) and `third/legal-mcp/config.yaml` is present.
- **`webmcp`**: Verify dependencies are installed in `third/webmcp` and the browser binary is synced (`pnpm binary:sync` for Camoufox, or `pnpm binary:sync:cloakbrowser` if `BROWSER_ENGINE=cloakbrowser`).

### Database Permissions

Ensure the user in `DATABASE_URL` has permissions to create tables and run migrations (both Prisma tables and LangGraph checkpoint tables).

## Next Steps

- Configure your [LLM Providers](../../config/llm/).
- Learn about the [System Overview](../../concepts/overview/).

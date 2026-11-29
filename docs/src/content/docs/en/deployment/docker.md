---
title: Docker & Production Deployment
description: Deploying Law Assistant with Docker Compose or native Node.js + PostgreSQL.
---

Law Assistant supports three deployment topologies depending on your environment.

## 1. All-in-One Docker Demo (`docker-compose-demo.yaml`)

Uses `Dockerfile_demo` (`postgres:18.4-trixie` + Node.js 24 + `supervisord`) to run PostgreSQL and the Node.js server inside a single container (`las`).

```bash
cp .env.example .env
# Edit .env with LLM_API_KEY, JWT_SECRET, POSTGRES_PASSWORD, etc.
docker compose -f docker-compose-demo.yaml up -d --build
```

- Reads variables from `.env` via `${VAR}` interpolation and exposes port `3000`.
- Runs with `shm_size: "1gb"` for headless browser stability in `webmcp`.
- **Persistence note**: The `volumes:` section in `docker-compose-demo.yaml` is commented out by default for ephemeral demos. Uncomment `postgres_data` and `postgres_logs` to persist database state across container recreations.
- **MCP filter note**: `docker-compose-demo.yaml` sets `ALLOWED_MCP_TOOLS` explicitly in the compose file; edit it there if you want a different tool set.

## 2. Split App + PostgreSQL (`docker-compose.yaml`)

Runs the application (`las-app`, built from `Dockerfile`) and PostgreSQL (`las-sql`) as separate containers on a dedicated bridge network (`las-net`) with persistent volumes (`postgres_data`, `postgres_logs`):

```bash
docker compose up -d --build
```

- Mounts `.env.prod` to `/app/.env` and `./third/legal-mcp/config.yaml` into the container.
- Ensure `DATABASE_URL` in `.env.prod` points to the `sql` service host (e.g., `postgresql://las_user:las_passwd@sql:5432/las?schema=public`) and that `ports` match `PORT`.

## 3. Native Node.js + Tuned Docker PostgreSQL (`postgresql-dev.yml`)

Recommended for low-footprint single-machine production deployments where Node.js 24 and browser caches (`~/.cache/camoufox`) live directly on the host:

```bash
# 1. Start resource-capped PostgreSQL on 127.0.0.1:15432
docker compose --env-file .env.prod -f postgresql-dev.yml up -d --wait

# 2. Run migrations and seed admin
DOTENV_CONFIG_PATH=.env.prod pnpm db:migrate:deploy
DOTENV_CONFIG_PATH=.env.prod pnpm db:init-admin

# 3. Build and run with bounded V8 heap
pnpm db:generate && pnpm build && pnpm build:frontend
DOTENV_CONFIG_PATH=.env.prod node --max-old-space-size=512 --optimize-for-size dist/index.js --server
```

`postgresql-dev.yml` caps PostgreSQL at `512m` RAM / `1.0` CPU (`shared_buffers=128MB`, `max_connections=40`, `work_mem=4MB`) and binds to `127.0.0.1:15432` only. Pair with a `systemd` user service (`MemoryHigh=768M`, `MemoryMax=1536M`, `CPUQuota=200%`) for automatic restarts.

## Monitoring & Logs

```bash
docker logs -f las            # All-in-one demo
docker logs -f las-postgres   # PostgreSQL container
curl http://localhost:3000/health
```

# Law Assistant
[![日本語版](https://img.shields.io/badge/Document-日本語-blue)](./README.md)

An intelligent Japanese legal consulting assistant powered by LangChain, LangGraph, and the Model Context Protocol (MCP). It combines Verify-First legal document retrieval with real-time web verification to deliver structured, cited guidance.

## 🚀 Live Demo

**[🌐 Try the Online Demo](https://l2533584225-las.hf.space)**

## 🌟 Key Features

- 🤖 **Intelligent Q&A & Skill-Driven Agent**: OpenAI / Anthropic-compatible LLM orchestration with retry, tool timeout, repeat-call guard, automatic summarization middleware, and `skills/`-based domain prompts.
- 🔍 **Legal Document Search (`legal-mcp`)**: Kuromoji-powered Japanese law search and article retrieval backed by Elasticsearch.
- 🌐 **Real-Time Web Search (`webmcp`)**: Multi-engine web search and HTML/PDF page parsing via Camoufox / CloakBrowser.
- 📎 **File Attachment Analysis**: Upload text documents (`.txt`, `.md`, `.csv`, `.json`, `.html`, etc.) and embedded-text PDFs (`pdfjs-dist`), with built-in session-scoped `read_uploaded_file` search/pagination.
- ⚡ **Real-Time SSE Streaming & Durable Event Logs**: Live reasoning, tool execution trace, Stop/Continue/Retry, message queueing, and PostgreSQL-backed LangGraph checkpoints & session events.
- 📱 **Multi-Interface**: **Web UI** (React + Material UI), **CLI**, and **LINE Bot**.
- 🔐 **Auth & RBAC**: JWT authentication, persistent chat sessions, role-based access control (`USER` / `ADMIN`), and Admin API.

## 🚀 Quick Start

### Docker Compose (All-in-One Demo)

```bash
git clone https://github.com/lijunjie2232/mylawer.git
cd mylawer
git submodule update --init --recursive
cp .env.example .env
```

Edit `.env` to set `LLM_API_KEY` (and any other credentials), then start:

```bash
docker compose -f docker-compose-demo.yaml up -d --build
```

Once running, visit [http://localhost:3000](http://localhost:3000).
- **Default Admin Email**: `admin@example.com`
- **Default Admin Password**: `Admin123!@#`

### Local Development / Native Run (with Docker PostgreSQL)

```bash
docker compose -f postgresql-dev.yml up -d --wait
pnpm install
pnpm db:generate
pnpm db:migrate:deploy
pnpm db:init-admin
pnpm dev:full
```

## 📚 Documentation

For comprehensive guides, see the Starlight documentation site:

- **English Docs**: [https://lijunjie2232.github.io/mylawer/en/](https://lijunjie2232.github.io/mylawer/en/) (local: [docs/src/content/docs/en/index.mdx](./docs/src/content/docs/en/index.mdx))
- **Getting Started**: [Quick Start Guide](https://lijunjie2232.github.io/mylawer/en/getting-started/quickstart/)
- **Architecture**: [System Overview](https://lijunjie2232.github.io/mylawer/en/concepts/overview/)
- **Configuration**: [Environment Variables](https://lijunjie2232.github.io/mylawer/en/config/environment/)
- **API Reference**: [API Specification](https://lijunjie2232.github.io/mylawer/en/reference/api/) (interactive Swagger UI available at `/docs` when running)

## 🛠️ Tech Stack

- **Backend**: Node.js 24, Express 5, TypeScript, Zod
- **AI Orchestration**: LangChain, LangGraph, `@langchain/langgraph-checkpoint-postgres`
- **Protocol & Submodules**: Model Context Protocol (MCP) — [`legal-mcp`](./third/legal-mcp/README_EN.md), [`webmcp`](./third/webmcp/README_en.md), [`webmcp-r`](./third/webmcp-r/README.md)
- **Frontend**: React 19, Vite, TypeScript, Material UI (MUI)
- **Database**: PostgreSQL 18, Prisma 7 (`@prisma/adapter-pg`)
- **Deployment**: Docker Compose, supervisord, systemd

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

## 📄 License

See the [LICENSE](./LICENSE) file for details (GPL-3.0-only).

---

⚠️ **Disclaimer**: The information provided by this assistant is for reference only and does not constitute legal advice. Always consult with a qualified attorney before making critical decisions.

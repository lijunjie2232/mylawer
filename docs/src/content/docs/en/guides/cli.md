---
title: Command Line Interface (CLI)
description: Using Law Assistant from your terminal.
---

Law Assistant includes a built-in CLI (`src/index.ts`, binary `law-assistant` -> `dist/index.js`) for interactive legal Q&A or single-shot queries.

## Available Flags

```bash
node dist/index.js --help      # or -h : Show usage help
node dist/index.js --server    # or -s : Start HTTP & LINE Bot server mode
```

> Any unrecognized `-*` flag exits with status code `1`.

## Interactive Mode

Start an interactive REPL session:

```bash
pnpm build && pnpm start
# or during development:
pnpm exec tsx src/index.ts
```

Inside the interactive prompt:
- Type any Japanese or English legal question and press Enter.
- Type `help` to show CLI commands.
- Type `quit` or `exit` to exit cleanly.

## Single-Shot Query Mode

Pass your question directly as positional arguments:

```bash
node dist/index.js "日本の民法における時効の期間について教えてください"
```

The agent connects to MCP servers, runs the query, prints the response to stdout, and exits.

## Using a Custom Environment File

You can load an alternate `.env` file (such as `.env.prod`) via `DOTENV_CONFIG_PATH`:

```bash
DOTENV_CONFIG_PATH=.env.prod node dist/index.js "労働基準法の解雇予告について"
```

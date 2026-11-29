---
title: MCP & Tools
description: How Law Assistant integrates Model Context Protocol (MCP) servers.
---

Law Assistant uses the **Model Context Protocol (MCP)** to give the AI agent standardized, decoupled access to external search engines and legal databases.

## Bundled MCP Servers

On server startup, `src/mcp/mcpInitializer.ts` connects to two bundled MCP servers in parallel over `stdio` (each capped with `--max-old-space-size=256`):

### 1. `legal-mcp` (Japanese Legal Document Search)
- **Repository**: [lijunjie2232/legal-mcp](https://github.com/lijunjie2232/legal-mcp)
- **Runtime used by Law Assistant**: `third/legal-mcp/js_legal/build/index.js` (Node.js/TypeScript implementation; the submodule also includes Python and Rust implementations).
- **Available Tools** (5):
  - `legal-mcp_search_laws`: Search Japanese laws via Kuromoji-indexed Elasticsearch with era and law-type filters.
  - `legal-mcp_get_law_by_id`: Retrieve formatted Markdown text and metadata for a specific law ID.
  - `legal-mcp_get_raw_json_by_id`: Retrieve full raw JSON data for a law ID.
  - `legal-mcp_get_cluster_status`: Check Elasticsearch cluster health and document count.
  - `legal-mcp_get_index_state`: Inspect detailed index statistics (documents, store size, shards, replicas).

### 2. `webmcp` (Real-Time Web Search & Page Parsing)
- **Repository**: [lijunjie2232/webmcp](https://github.com/lijunjie2232/webmcp)
- **Runtime used by Law Assistant**: `third/webmcp/src/MCPServerWrapper.js` (uses **Camoufox** by default, or **CloakBrowser** via `BROWSER_ENGINE=cloakbrowser`). A native Rust port (`third/webmcp-r`) is also included as a submodule.
- **Available Tools** (6):
  - `webmcp_search`: Single-engine web search (`yahoojapan` default, plus `google`, `bing`, `duckduckgo`) with automatic fallback.
  - `webmcp_search_multiple`: Parallel search across multiple engines.
  - `webmcp_deep_search`: Multi-engine search combined with concurrent page parsing and URL deduplication.
  - `webmcp_parse_url`: Extract main text (with Markdown links) or PDF content from a URL.
  - `webmcp_get_available_engines`: List supported search engines.
  - `webmcp_set_language`: Set search locale/language (default `ja-JP`).

### Built-in Non-MCP Tool
In addition to MCP tools, `LegalAgent` automatically registers **`read_uploaded_file`** (`src/agents/attachmentTool.ts`), allowing the agent to paginate or keyword-search files uploaded to the current session.

## Tool Filtering

Control which MCP tools are exposed to the LLM using `ALLOWED_MCP_TOOLS` (comma- or semicolon-separated `serverName_toolName` entries). See [Tool Filtering Configuration](../../config/tools/) for details.

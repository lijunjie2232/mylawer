---
title: Tool Filtering
description: Restricting MCP tools exposed to the AI agent via ALLOWED_MCP_TOOLS.
---

Use `ALLOWED_MCP_TOOLS` to control which MCP tools are converted into LangChain tools (`src/mcp/mcpToolAdapter.ts`). Reducing the tool set lowers prompt token overhead and prevents unwanted tool calls.

## Format

Tools use `serverName_toolName` syntax, separated by commas (`,`) or semicolons (`;`). Leave empty or unset to allow all tools.

```bash
ALLOWED_MCP_TOOLS=webmcp_search,webmcp_parse_url,webmcp_get_available_engines,legal-mcp_search_laws
```

## Available MCP Tools

### `legal-mcp` (5 tools)

| Tool Name | Description |
| :--- | :--- |
| `legal-mcp_search_laws` | Search Japanese laws and regulations (Kuromoji ES) |
| `legal-mcp_get_law_by_id` | Retrieve formatted full text and metadata by law ID |
| `legal-mcp_get_raw_json_by_id` | Retrieve complete raw JSON data by law ID |
| `legal-mcp_get_cluster_status` | Get Elasticsearch cluster health and document count |
| `legal-mcp_get_index_state` | Get index statistics (documents, store size, shards, replicas) |

### `webmcp` (6 tools)

| Tool Name | Description |
| :--- | :--- |
| `webmcp_search` | Single-engine web search (default `yahoojapan`) with fallback |
| `webmcp_search_multiple` | Parallel multi-engine web search |
| `webmcp_deep_search` | Multi-engine search + concurrent page parsing |
| `webmcp_parse_url` | Extract text (Markdown links) or PDF content from a URL |
| `webmcp_get_available_engines` | List available search engines |
| `webmcp_set_language` | Set search locale (default `ja-JP`) |

> **Note**: The built-in `read_uploaded_file` attachment tool is not an MCP tool and is always available when files are attached to a session.

## Testing Tool Filtering

```bash
pnpm exec tsx tests/test_mcp_tool_filtering.ts
```

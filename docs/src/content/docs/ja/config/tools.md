---
title: ツールフィルタリング
description: ALLOWED_MCP_TOOLS を用いた AI エージェント向け MCP ツールの制御。
---

`ALLOWED_MCP_TOOLS` を設定すると、LangChain ツールとして変換・公開する MCP ツールをホワイトリスト制御できます（`src/mcp/mcpToolAdapter.ts`）。不要なツールを除外することでプロンプトのトークン消費を抑え、意図しないツール呼び出しを防ぎます。

## 書式

`serverName_toolName` 形式で指定し、カンマ（`,`）またはセミコロン（`;`）で区切ります。空または未設定の場合はすべてのツールを許可します。

```bash
ALLOWED_MCP_TOOLS=webmcp_search,webmcp_parse_url,webmcp_get_available_engines,legal-mcp_search_laws
```

## 利用可能な MCP ツール一覧

### `legal-mcp`（5 ツール）

| ツール名 | 説明 |
| :--- | :--- |
| `legal-mcp_search_laws` | Kuromoji インデックスによる日本法令検索 |
| `legal-mcp_get_law_by_id` | 法令 ID からのフォーマット済み全文・メタデータ取得 |
| `legal-mcp_get_raw_json_by_id` | 法令 ID からの完全な生 JSON データ取得 |
| `legal-mcp_get_cluster_status` | Elasticsearch クラスタのヘルスおよび文書数確認 |
| `legal-mcp_get_index_state` | インデックス詳細統計（文書数・容量・シャード/レプリカ） |

### `webmcp`（6 ツール）

| ツール名 | 説明 |
| :--- | :--- |
| `webmcp_search` | 単一エンジン検索（デフォルト `yahoojapan`、自動フォールバック付き） |
| `webmcp_search_multiple` | 複数エンジンでの並列検索 |
| `webmcp_deep_search` | 複数エンジン検索 + 並列ページ本文解析 |
| `webmcp_parse_url` | URL から本文（Markdown リンク保持）または PDF テキストを抽出 |
| `webmcp_get_available_engines` | 利用可能な検索エンジン一覧を取得 |
| `webmcp_set_language` | 検索ロケールを設定（デフォルト `ja-JP`） |

> **補足**: 組み込みの添付ファイル閲覧ツール `read_uploaded_file` は MCP ツールではないため、`ALLOWED_MCP_TOOLS` に関わらずファイル添付時に自動利用されます。

## フィルタリングのテスト

```bash
pnpm exec tsx tests/test_mcp_tool_filtering.ts
```

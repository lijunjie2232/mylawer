---
title: MCP とツール
description: 法律アシスタントにおける Model Context Protocol (MCP) サーバーの統合。
---

法律アシスタントは **Model Context Protocol (MCP)** を採用し、AI エージェントが外部の法令データベースや検索エンジンへ標準化されたインターフェースでアクセスできるようにしています。

## 同梱の MCP サーバー

サーバー起動時、`src/mcp/mcpInitializer.ts` が 2 つの MCP サーバーへ `stdio` 経由で並列接続します（各子プロセスは `--max-old-space-size=256` でメモリ上限を設定）：

### 1. `legal-mcp`（日本法令検索）
- **リポジトリ**: [lijunjie2232/legal-mcp](https://github.com/lijunjie2232/legal-mcp)
- **利用ランタイム**: `third/legal-mcp/js_legal/build/index.js`（Node.js/TypeScript 版。サブモジュール内には Python 版および Rust 版も含まれています）。
- **利用可能ツール（5種）**:
  - `legal-mcp_search_laws`: Kuromoji インデックス化された Elasticsearch に対し、元号・法令種別フィルター付きで日本法令を検索。
  - `legal-mcp_get_law_by_id`: 法令 ID からメタデータと構造化条文を Markdown 形式で取得。
  - `legal-mcp_get_raw_json_by_id`: 法令 ID から完全な生 JSON データを取得。
  - `legal-mcp_get_cluster_status`: Elasticsearch クラスタのヘルスおよび総文書数を確認。
  - `legal-mcp_get_index_state`: インデックスの詳細統計（文書数・容量・シャード/レプリカ数）を取得。

### 2. `webmcp`（リアルタイムウェブ検索・ページ解析）
- **リポジトリ**: [lijunjie2232/webmcp](https://github.com/lijunjie2232/webmcp)
- **利用ランタイム**: `third/webmcp/src/MCPServerWrapper.js`（デフォルトは **Camoufox**、`BROWSER_ENGINE=cloakbrowser` で **CloakBrowser** に切替可能）。また Rust 移植版（`third/webmcp-r`）もサブモジュールとして同梱されています。
- **利用可能ツール（6種）**:
  - `webmcp_search`: 単一エンジン検索（デフォルト `yahoojapan`、`google` / `bing` / `duckduckgo` 対応・自動フォールバック付き）。
  - `webmcp_search_multiple`: 複数検索エンジンでの並列検索。
  - `webmcp_deep_search`: 複数エンジン検索 + URL 重複排除 + 並列ページ本文解析。
  - `webmcp_parse_url`: 指定 URL から本文（Markdown リンク保持）または PDF テキストを抽出。
  - `webmcp_get_available_engines`: 利用可能な検索エンジン一覧を取得。
  - `webmcp_set_language`: 検索ロケール（デフォルト `ja-JP`）を変更。

### 組み込みツール（非 MCP）
MCP ツールに加えて、`LegalAgent` はセッション単位の添付ファイル閲覧ツール **`read_uploaded_file`**（`src/agents/attachmentTool.ts`）を自動登録します。

## ツールフィルタリング

環境変数 `ALLOWED_MCP_TOOLS`（カンマまたはセミコロン区切りの `serverName_toolName` 形式）により、エージェントへ公開する MCP ツールを制限できます。詳細は [ツールフィルタリング設定](../../config/tools/) を参照してください。

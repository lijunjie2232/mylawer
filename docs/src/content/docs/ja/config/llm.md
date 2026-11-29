---
title: LLM 設定
description: OpenAI・Anthropic・OpenRouter およびモデルホワイトリストの設定。
---

法律アシスタントは LangChain `initChatModel` を基盤とした統合モデル管理（`src/models/modelManager.ts`）を採用しており、`/models` の動的取得とトークン上限の自動クランプに対応しています。

## 基本設定

```bash
LLM_MODEL_PROVIDER=openai      # openai | anthropic | ollama
LLM_BASE_URL=https://api.openai.com/v1
LLM_API_KEY=sk-...
LLM_MODEL_NAME=gpt-4o-mini     # /models 取得失敗時のフォールバック
LLM_MAX_TOKENS=8192            # デフォルト: 8192（モデルごとに自動クランプ）
LLM_TEMPERATURE=0.3            # コード上のデフォルト: 0.7
```

## モデルホワイトリストとデフォルトモデル

多数のモデルを公開する OpenAI 互換ゲートウェイに接続する場合、`ALLOW_MODELS`（カンマまたはセミコロン区切り）と `DEFAULT_MODEL` で利用モデルを絞り込めます：

```bash
ALLOW_MODELS=MiniCPM-V-4.7-35B-A3B;Qwen3.8-27B;DeepSeek-V4-Flash
DEFAULT_MODEL=MiniCPM-V-4.7-35B-A3B
```

- `GET /models` は `${LLM_BASE_URL}/models` を取得して `ALLOW_MODELS` でフィルタリングし、`DEFAULT_MODEL` を先頭に並べて返却します。
- `ALLOW_MODELS` を空にすると、プロバイダーが返す全モデルが利用可能になります。

## 無料モデルモード (OpenRouter)

:::caution
`USE_FREE_MODEL=true` を設定すると、`LLM_BASE_URL` の代わりに `FREE_MODEL_BASE_URL`（デフォルト: `https://openrouter.ai/api/v1`）からツール呼び出し対応の無料モデル一覧を取得します。
:::

```bash
USE_FREE_MODEL=true
FREE_MODEL_BASE_URL=https://openrouter.ai/api/v1
LLM_API_KEY=sk-or-v1-...
```

## 自動保護機構

- **最大トークン自動クランプ (`maxTokensClampMiddleware`)**: プロバイダーが `max_tokens` / `max_completion_tokens` 上限超過による `400` エラーを返した場合、エラーメッセージから上限値を抽出して自動調整・即時リトライします。
- **一時エラーリトライ (`modelRetryMiddleware`)**: 一時的な API エラーを最大 2 回自動リトライします。
- **モデル単位のエージェントキャッシュ**: `MemorySaverManager` がモデル設定ごとに `LegalAgent` インスタンスをキャッシュするため、会話途中でのモデル切替も低オーバーヘッドで動作します。

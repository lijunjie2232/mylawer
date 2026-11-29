---
title: LLM Configuration
description: Configuring OpenAI, Anthropic, OpenRouter, and model allowlists.
---

Law Assistant uses a unified LLM manager (`src/models/modelManager.ts`) built on LangChain `initChatModel` with dynamic `/models` discovery and automatic token-limit clamping.

## Standard Provider Configuration

```bash
LLM_MODEL_PROVIDER=openai      # openai | anthropic | ollama
LLM_BASE_URL=https://api.openai.com/v1
LLM_API_KEY=sk-...
LLM_MODEL_NAME=gpt-4o-mini     # fallback if /models fails
LLM_MAX_TOKENS=8192            # default: 8192 (auto-clamped per model)
LLM_TEMPERATURE=0.3            # code default: 0.7
```

## Model Allowlist & Default Model

When connecting to an OpenAI-compatible gateway exposing many models, restrict and prioritize models with `ALLOW_MODELS` (comma- or semicolon-separated) and `DEFAULT_MODEL`:

```bash
ALLOW_MODELS=MiniCPM-V-4.7-35B-A3B;Qwen3.8-27B;DeepSeek-V4-Flash
DEFAULT_MODEL=MiniCPM-V-4.7-35B-A3B
```

- `GET /models` queries `${LLM_BASE_URL}/models`, filters by `ALLOW_MODELS` (if set), and places `DEFAULT_MODEL` first.
- Leaving `ALLOW_MODELS` empty exposes all models returned by the provider.

## Free Model Mode (OpenRouter)

:::caution
When `USE_FREE_MODEL=true`, Law Assistant discovers free tool-capable models from `FREE_MODEL_BASE_URL` (default: `https://openrouter.ai/api/v1`) instead of `LLM_BASE_URL`.
:::

```bash
USE_FREE_MODEL=true
FREE_MODEL_BASE_URL=https://openrouter.ai/api/v1
LLM_API_KEY=sk-or-v1-...
```

## Automatic Safeguards

- **Max-Token Clamping (`maxTokensClampMiddleware`)**: If a provider rejects a request with a `400` `max_tokens` / `max_completion_tokens` limit error, the middleware extracts the provider's limit, clamps `maxTokens`, and retries automatically.
- **Transient Retries (`modelRetryMiddleware`)**: Retries transient provider errors up to 2 times.
- **Agent Caching**: `MemorySaverManager` caches initialized `LegalAgent` instances per model configuration (`provider|baseUrl|name|maxTokens|temperature`), so switching models mid-session works seamlessly without unnecessary re-initialization.

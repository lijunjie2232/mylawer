---
title: LINE Bot Integration
description: Connecting Law Assistant to a LINE Official Account.
---

Law Assistant natively supports LINE Messaging API webhooks via `POST /webhook` (`src/handlers/lineBotHandler.ts`).

## 1. Configure LINE Developers Console

1. Create a **Messaging API** channel in the [LINE Developers Console](https://developers.line.biz/console/).
2. Copy your **Channel Secret** and issue a **Channel Access Token**.
3. Set the **Webhook URL** to `https://your-domain.com/webhook` and enable **Use webhook**.

## 2. Environment Configuration

Add the credentials to your `.env` (or `.env.prod`):

```bash
LINE_CHANNEL_SECRET=your_channel_secret
LINE_ACCESS_TOKEN=your_channel_access_token
```

For local testing, expose your port with a tunnel (e.g., `ngrok http 3000` or Cloudflare Tunnel).

## 3. Behavior & Security

- **Signature Validation**: Every `POST /webhook` request is validated against `x-line-signature` (HMAC-SHA256 of the raw request body via `@line/bot-sdk` `validateSignature`).
- **Asynchronous Processing**: The server immediately returns `200 OK` to LINE and processes events asynchronously.
- **Supported Events**:
  - `message` (text messages): Maintains a persistent per-user/group/room session (`line_<targetId>`), displays a 60-second loading animation in 1:1 chats, and runs `LegalAgent`.
  - `follow`: Sends a Japanese welcome message.
  - `unfollow` & `postback`: Handled and logged.
- **Long Replies & Fallback**: Responses longer than 4,500 characters are truncated to fit LINE message limits. If the `replyToken` expires before the LLM finishes, the handler automatically falls back from `replyMessage` to `pushMessage`.

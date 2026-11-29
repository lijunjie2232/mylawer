---
title: LINE Bot 連携
description: 法律アシスタントを LINE 公式アカウントと連携する。
---

法律アシスタントは `POST /webhook`（`src/handlers/lineBotHandler.ts`）を通じて LINE Messaging API とネイティブ連携します。

## 1. LINE Developers Console の設定

1. [LINE Developers Console](https://developers.line.biz/console/) で **Messaging API** チャネルを作成します。
2. **チャネルシークレット**と**チャネルアクセストークン**を取得します。
3. **Webhook URL** に `https://your-domain.com/webhook` を設定し、「Webhook の利用」を有効化します。

## 2. 環境変数の設定

`.env`（または `.env.prod`）に認証情報を設定します：

```bash
LINE_CHANNEL_SECRET=your_channel_secret
LINE_ACCESS_TOKEN=your_channel_access_token
```

ローカル検証時は `ngrok http 3000` や Cloudflare Tunnel 等で公開 URL を作成してください。

## 3. 動作仕様とセキュリティ

- **署名検証**: すべての `POST /webhook` リクエストに対し、`@line/bot-sdk` の `validateSignature` を用いて生ボディの HMAC-SHA256 署名（`x-line-signature`）を検証します。
- **非同期応答**: LINE プラットフォームへ即座に `200 OK` を返却し、エージェント処理は非同期で実行します。
- **対応イベント**:
  - `message`（テキストメッセージ）: ユーザー/グループ/ルーム単位の永続セッション（`line_<targetId>`）を維持し、1対1チャットでは最大 60 秒のローディングアニメーションを表示しながら `LegalAgent` で回答を生成します。
  - `follow`: 日本語のウェルカムメッセージを返却します。
  - `unfollow` / `postback`: 受信およびログ記録を行います。
- **長文対策・フォールバック**: 4,500 文字を超える回答は LINE の文字数制限に合わせて切り詰めます。回答生成中に `replyToken` が期限切れになった場合は、`replyMessage` から `pushMessage` へ自動フォールバックします。

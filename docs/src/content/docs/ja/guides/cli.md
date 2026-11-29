---
title: コマンドラインインターフェース (CLI)
description: ターミナルから法律アシスタントを操作する。
---

法律アシスタントには、対話型 REPL と単発クエリ実行に対応した CLI（`src/index.ts`、バイナリ `law-assistant` → `dist/index.js`）が組み込まれています。

## 利用可能なフラグ

```bash
node dist/index.js --help      # または -h : ヘルプを表示
node dist/index.js --server    # または -s : HTTP & LINE Bot サーバーモードで起動
```

> 上記以外の未知の `-*` フラグを指定すると終了コード `1` で終了します。

## 対話モード

対話型プロンプトを起動します：

```bash
pnpm build && pnpm start
# 開発時:
pnpm exec tsx src/index.ts
```

プロンプト内では以下が利用できます：
- 法律に関する質問を入力して Enter で回答を取得
- `help` で使い方を表示
- `quit` または `exit` で終了

## 単発クエリモード

位置引数として質問を直接渡すことで、1 回限りのクエリを実行して標準出力へ回答を出力します：

```bash
node dist/index.js "日本の民法における時効の期間について教えてください"
```

## 環境変数ファイルの指定

`DOTENV_CONFIG_PATH` を指定すると、`.env` 以外の設定ファイル（`.env.prod` 等）を読み込んで実行できます：

```bash
DOTENV_CONFIG_PATH=.env.prod node dist/index.js "労働基準法の解雇予告について"
```

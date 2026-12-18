# API モックデモ

フロントエンド勉強会「APIモック (Mockoon / MSW)」のデモ用アプリです。

バックエンド API が存在しない状態から、Mockoon と MSW それぞれを使ってモックレスポンスを返す流れを段階的に体験できます。

## 技術スタック

| カテゴリ | 使用技術 |
|---|---|
| フレームワーク | Next.js 14 (App Router) |
| 言語 | TypeScript |
| スタイリング | Tailwind CSS |
| API モック (外部ツール) | Mockoon CLI |
| API モック (ブラウザ) | MSW (Mock Service Worker) v2 |

## デモシナリオ

| ステップ | 内容 |
|---|---|
| STEP 0 | API なしでリクエスト → エラーを確認 |
| STEP 2.1 | Mockoon で静的レスポンスを返す |
| STEP 2.2 | Mockoon + Faker.js でランダムなダミーデータを返す |
| STEP 2.3 | Mockoon でクエリパラメータによる条件分岐（200 / 500）|
| STEP 3.1 | MSW に切り替え、ブラウザレベルでインターセプト |
| STEP 3.2 | MSW でクエリパラメータによるレスポンスの出し分け |
| STEP 3.3 | MSW の `delay()` でレスポンス遅延を確認 |

## 事前準備

Node.js (LTS) が必要です。mise を使う場合は以下で自動インストールされます。

```bash
mise install
```

## アプリの起動

```bash
# 依存パッケージのインストール（初回のみ）
npm install

# 開発サーバーを起動
npm run dev
```

ブラウザで http://localhost:3000 を開くとデモ画面が表示されます。

## Mockoon のセットアップ

Mockoon CLI をインストールしていない場合は以下で実行できます（インストール不要）。

```bash
# STEP 2.1 — 静的レスポンス
npx @mockoon/cli start --data ./mockoon/01-static.json

# STEP 2.2 — Faker.js ダミーデータ
npx @mockoon/cli start --data ./mockoon/02-faker.json

# STEP 2.3 — 条件分岐
npx @mockoon/cli start --data ./mockoon/03-conditional.json
```

各ステップで使う環境ファイルは `mockoon/` ディレクトリに配置済みです。  
Mockoon は **ポート 3001** で起動します。

## ファイル構成

```
api-mock-demo/
├── mockoon/
│   ├── 01-static.json        # STEP 2.1 用 Mockoon 環境設定
│   ├── 02-faker.json         # STEP 2.2 用 Mockoon 環境設定（Faker.js）
│   └── 03-conditional.json   # STEP 2.3 用 Mockoon 環境設定（条件分岐）
├── public/
│   └── mockServiceWorker.js  # MSW Service Worker（npx msw init で生成済み）
└── src/
    ├── app/
    │   └── page.tsx          # デモ画面
    └── mocks/
        ├── handlers.ts       # MSW ハンドラー定義
        └── browser.ts        # MSW Worker セットアップ
```

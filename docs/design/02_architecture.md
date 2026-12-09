# 02 方式設計書（アーキテクチャ・CI/CD） — YaT家計簿

> 「TODO」は未確定。担当ロール: SE（基本設計工程）

## 変更履歴

| 日付 | 版 | 内容 |
|------|----|------|
| 2026-12-06 | 0.1 | 雛形作成 |
| 2026-12-09 | 0.2 | 基本設計。アクセス制御を middleware から proxy（Next.js 16）に変更。公開キーを publishable key に変更。パッケージ管理を npm に確定し、確定済みのバージョンを記入。プレビュー環境の DB・本番 URL・ブランチ保護を確定 |
| 2026-12-09 | 0.3 | 設計レビュー（R1）を受けて、入力チェックに Zod を採用（2 節・4.1 節） |
| 2026-12-09 | 0.3 | 設計レビューを経て PM が承認（確定版） |

---

## 1. 全体構成

```
ブラウザ
  │
  ▼
Vercel（Next.js App Router）
  ├─ 画面（Server Components / Client Components）
  └─ Server Actions（登録・更新・削除などの処理）
        │  supabase-js（@supabase/ssr）
        ▼
Supabase
  ├─ Auth（メール＋パスワード）
  └─ Postgres（transactions テーブル＋RLS）
```

## 2. 技術スタックとバージョン

| 区分 | 採用 | バージョン |
|------|------|-----------|
| 実行環境 | Node.js（LTS） | 24 系 |
| フレームワーク | Next.js（App Router）・React | Next.js 16.5.0・React 19.3.1 |
| 言語 | TypeScript | 5 系 |
| UI | Tailwind CSS ＋ shadcn/ui | Tailwind CSS 4.3.3・shadcn/ui は導入時に記入 |
| DB・認証 | Supabase（`@supabase/supabase-js`・`@supabase/ssr`・Supabase CLI） | 導入時に記入 |
| 入力チェック | Zod | 導入時に記入 |
| 単体テスト | Vitest | 導入時に記入 |
| E2E テスト | Playwright | 導入時に記入 |
| パッケージ管理 | npm | Node.js に付属のもの |

- バージョンは `package.json` の値と一致させる。「導入時に記入」の欄は、開発環境構築（No.5）・各実装で導入したときに記入する
- パッケージ管理は npm にする（create-next-app で `package-lock.json` が作成済みで、追加の学習が不要なため）

## 3. フォルダ構成（予定）

```
yat-account-book/
├─ app/                 画面（ルーティング）
├─ components/          UI 部品
├─ lib/                 Supabase クライアント・共通処理・入力チェック
├─ supabase/
│   └─ migrations/      DB 変更の SQL
├─ tests/
│   ├─ unit/            Vitest
│   └─ e2e/             Playwright
├─ docs/                設計書・テスト文書
└─ .github/workflows/   GitHub Actions
```

- 開発環境構築（No.5）・実装の開始時に確定する

## 4. 認証とアクセス制御

- 認証は Supabase Auth のメール＋パスワード
- ログイン状態は Cookie で保持する（`@supabase/ssr`）
- ログイン状態の振り分け（FR-11・FR-12）とログイン状態（Cookie）の更新は、Next.js の proxy（`proxy.ts`）で行う
  - Next.js 16 で middleware は proxy に名前が変わった（役割は同じ。`middleware.ts` は非推奨）
  - Server Components は Cookie を書き換えられないため、期限切れのログイン状態の更新は proxy で行う（Supabase 公式ガイドの構成）
- 各画面・Server Actions でも、処理の前にログイン中のユーザーを確認する（proxy だけに頼らない）
- データの分離は RLS で行う（画面側のチェックだけに頼らない）

### 4.1 入力チェックの実現方法

- 入力チェックの規則は、Zod（入力チェック用の定番ライブラリ）のスキーマとして 1 か所（`lib/` 配下）に書き、画面（Client Components）とサーバー（Server Actions）の両方で同じスキーマを使う（01 の 4 節「同じ規則を使う」を実現するため）
- サーバー側のチェック結果（項目ごとのエラー）は、React の `useActionState` で画面に返して表示する（Next.js 公式のフォームのガイドの構成）
- エラー文言は 03 の 7 節の文言をスキーマに書く
- 注意: Zod は v3 と v4 で書き方が一部違う。ネット上の古い例（v3）をそのまま写さず、導入したバージョンの公式ドキュメントに合わせる

## 5. 環境

| 環境 | 用途 | DB | URL |
|------|------|----|-----|
| ローカル | 開発 | Supabase CLI（Docker） | http://localhost:3000 |
| CI | 自動テスト | Supabase CLI（GitHub Actions 上） | − |
| プレビュー | PR ごとの確認 | 本番の Supabase を共用する | Vercel が自動発行 |
| 本番 | 公開 | Supabase（無料プロジェクト） | Vercel が発行する `〜.vercel.app`（独自ドメインは使わない） |

- プレビュー環境で本番の Supabase を共用する理由: 利用者が YaT だけで実害がほぼなく、Supabase の無料枠（同時に動かせるプロジェクトは 2 つまで）を使い切らないため
- 注意: DB の変更（マイグレーション）を含む PR では、本番 DB へ反映するまでプレビュー環境が正しく動かない場合がある

## 6. 環境変数

| 名前 | 用途 | 公開可否 |
|------|------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase の URL | 公開可 |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase の公開キー（publishable key。`sb_publishable_...` の形式。RLS 前提） | 公開可 |

- 従来の anon キーではなく publishable key を使う（Supabase が移行を進めており、従来のキーは廃止予定のため）
- 秘密のキー（secret key・service_role キー）には `NEXT_PUBLIC_` を付けない。付けるとブラウザに配信されてしまう
- ローカルは `.env.local`（git 管理外）、本番は Vercel の環境変数、CI は GitHub Secrets に置く
- `service_role` キーはアプリで使わない

## 7. CI/CD

| きっかけ | 実行内容 |
|----------|---------|
| PR の作成・更新 | lint → 型チェック → Vitest → Supabase CLI でローカル DB 起動 → Playwright |
| PR の作成・更新 | Vercel がプレビュー環境を自動デプロイ |
| main へのマージ | Vercel が本番へ自動デプロイ |
| DB マイグレーション | 最初は手動（`supabase db push`）。慣れたら Actions で自動化を検討 |

- ワークフローのファイル名・ジョブ構成は、CI 構築（No.6）で作りながら確定する

## 8. ブランチ運用

- `main` ＋ 作業ごとの `feature/...`
- 作業のまとまりごとに PR → CI 成功 → squash merge
- main は直接 push しない。GitHub のブランチ保護を設定し、PR を通さない変更と CI が失敗した変更を main に入れられないようにする（設定は CI 構築〈No.6〉で行う）

# 02 方式設計書（アーキテクチャ・CI/CD） — YaT家計簿

> 雛形。「TODO」は未確定。

## 変更履歴

| 日付 | 版 | 内容 |
|------|----|------|
| 2026-12-06 | 0.1 | 雛形作成 |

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
| 実行環境 | Node.js（LTS） | TODO |
| フレームワーク | Next.js（App Router） | TODO |
| 言語 | TypeScript | TODO |
| UI | Tailwind CSS ＋ shadcn/ui | TODO |
| DB・認証 | Supabase（`@supabase/supabase-js`・`@supabase/ssr`） | TODO |
| 単体テスト | Vitest | TODO |
| E2E テスト | Playwright | TODO |
| パッケージ管理 | TODO（npm / pnpm） | |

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

TODO: 実装開始時に確定する。

## 4. 認証とアクセス制御

- 認証は Supabase Auth のメール＋パスワード
- ログイン状態は Cookie で保持する（`@supabase/ssr`）
- 未ログインでのアクセス制御は Next.js の middleware で行う（FR-11）
- データの分離は RLS で行う（画面側のチェックだけに頼らない）

## 5. 環境

| 環境 | 用途 | DB | URL |
|------|------|----|-----|
| ローカル | 開発 | Supabase CLI（Docker） | http://localhost:3000 |
| CI | 自動テスト | Supabase CLI（GitHub Actions 上） | − |
| プレビュー | PR ごとの確認 | TODO（本番 Supabase を共用するか） | Vercel が自動発行 |
| 本番 | 公開 | Supabase（無料プロジェクト） | TODO |

## 6. 環境変数

| 名前 | 用途 | 公開可否 |
|------|------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase の URL | 公開可 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase の公開キー（RLS 前提） | 公開可 |
| TODO | | |

- ローカルは `.env.local`（git 管理外）、本番は Vercel の環境変数、CI は GitHub Secrets に置く
- `service_role` キーはアプリで使わない

## 7. CI/CD

| きっかけ | 実行内容 |
|----------|---------|
| PR の作成・更新 | lint → 型チェック → Vitest → Supabase CLI でローカル DB 起動 → Playwright |
| PR の作成・更新 | Vercel がプレビュー環境を自動デプロイ |
| main へのマージ | Vercel が本番へ自動デプロイ |
| DB マイグレーション | 最初は手動（`supabase db push`）。慣れたら Actions で自動化を検討 |

TODO: ワークフローのファイル名・ジョブ構成を確定する。

## 8. ブランチ運用

- `main` ＋ 作業ごとの `feature/...`
- 作業のまとまりごとに PR → CI 成功 → squash merge
- main は直接 push しない（TODO: ブランチ保護ルールを設定するか）

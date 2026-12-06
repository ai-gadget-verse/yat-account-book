# 04 DB設計書 — YaT家計簿

> 雛形。「TODO」は未確定。確定した内容は `supabase/migrations/` の SQL と一致させる。

## 変更履歴

| 日付 | 版 | 内容 |
|------|----|------|
| 2026-12-06 | 0.1 | 雛形作成 |

---

## 1. テーブル一覧

| テーブル | 説明 |
|----------|------|
| `auth.users` | Supabase Auth が管理する利用者（自分では作らない） |
| `public.transactions` | 収支 |

## 2. transactions

| 列 | 型 | NULL | 既定値 | 制約・説明 |
|----|----|------|--------|-----------|
| id | uuid | 不可 | `gen_random_uuid()` | 主キー |
| user_id | uuid | 不可 | `auth.uid()` | `auth.users(id)` を参照。ユーザー削除時: TODO（cascade） |
| date | date | 不可 | | 収支の日付 |
| type | text | 不可 | | `'income'` / `'expense'`（check 制約） |
| amount | integer | 不可 | | 1〜9,999,999（check 制約） |
| category | text | 不可 | | 固定リストの値（check 制約にするか: TODO） |
| memo | text | 可 | | 最大文字数: TODO |
| created_at | timestamptz | 不可 | `now()` | |

**インデックス**: TODO（例: `(user_id, date)`。月別一覧の検索用）

## 3. RLS（行レベルセキュリティ）

`transactions` で RLS を有効にし、次のポリシーを設定する。

| 操作 | 条件 |
|------|------|
| select | `user_id = auth.uid()` |
| insert | `user_id = auth.uid()` |
| update | `user_id = auth.uid()`（変更前・変更後とも） |
| delete | `user_id = auth.uid()` |

- 未ログイン（anon）は一切操作できない
- テストでは「ユーザーA でログインし、ユーザーB の id を指定して取得・更新・削除できないこと」を必ず確認する（NFR-01）

## 4. 集計の方針

- 月の集計（FR-09・FR-10）はTODO（アプリ側で合計するか、SQL の集計で取得するか）
- 「月」の区切りは日本時間で判断する（`date` 型なので時差の影響は受けない）

## 5. マイグレーション

| ファイル | 内容 |
|----------|------|
| TODO（例: `supabase/migrations/<日時>_create_transactions.sql`） | テーブル・制約・RLS の作成 |

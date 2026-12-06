# CLAUDE.md — YaT家計簿（英語名: YaTAccountBook、リポジトリ名: yat-account-book）

## このファイルについて

ClaudeCode がセッション開始時に必ず読み込むハブファイル。
本プロダクトの設計・実装・テスト・公開・広告動画作成までの指示・ルール・進捗をすべてここに集約する。
戦略検討時の議論履歴は dev-strategy リポジトリの `プロダクト案.md`（ID:055）を参照。

---

## 参照ファイル（セッション開始時に必ず読むこと）

| ファイル | 役割 | 更新 |
|----------|------|------|
| `./docs/product-brief.md` | プロダクト案（目的・MVP・対象外・課題・技術構成・スケジュール）。設計書の元ネタ | 原則変更しない（出発点の記録） |
| `./docs/design/01_requirements.md` | 要件定義書（機能要件 FR-xx・非機能要件 NFR-xx） | 随時更新 |
| `./docs/design/02_architecture.md` | 方式設計書（構成・環境・環境変数・CI/CD） | 随時更新 |
| `./docs/design/03_screens.md` | 画面設計書（SC-xx） | 随時更新 |
| `./docs/design/04_database.md` | DB 設計書（テーブル・RLS） | 随時更新 |
| `./docs/knowledge/` | 工程ごとの知見ノート（手順・ハマりどころ・判断理由）。別プロジェクトへ転用するための資産 | 作業の区切りごとに追記 |

**セッション開始時の必須アクション:**
1. 上記ファイルを読み込む（その日の作業に関係する設計書だけでもよい）
2. 下記「セッション進捗ログ」で前回の文脈を把握する
3. 初回セッションのみ: 下記「協働ルール」を確認し、必要に応じてこのプロジェクト用の `feedback` メモリを作成する（プロジェクト単位の自動メモリは dev-strategy から引き継がれないため）

---

## プロダクト概要

複数ユーザーがメール＋パスワードでログインし、それぞれ自分の収入・支出を記録して、月ごとの収支とカテゴリ別支出の円グラフを確認できる家計簿 Web アプリ。

**販売目的ではなく、YaT の開発学習のためのプロダクト。** 学習の目的は次の4つ（詳細は `docs/product-brief.md` 3節）。

1. 開発者: フロントエンドからバックエンドまでスクラッチで実装し、公開する
2. QA/QC: ソフトウェアテストの全工程（計画〜完了報告）を JSTQB に準拠して演習する
3. DevOps: GitHub で構成管理し、GitHub Actions で CI/CD を行う
4. マーケティング: AI 生成ツール（HyperFrames 等）で広告動画を作る（宣伝はしない）

YaT は上記4つの役割を体験しつつ、**全体を管理するマネージャ**の立場（進捗・スコープ・品質・リスクの管理）も取る。Claude は、いまどの役割の作業かを意識して支援する。

Vercel で公開するが周知はせず、YaT が複数ユーザーを装って使うだけ。全工程が済めば閉鎖する（アプリにアクセスできない状態にする。Vercel・Supabase のプロジェクトは削除するが、**GitHub リポジトリは削除せず残す**）。

全工程の手順は、終了後に別プロジェクトへ転用する想定。細かい知見は `docs/knowledge/` に逐一記録する。

---

## スコープ方針（最重要）

- **応用機能の実装・拡張はしない。MVP 外の不要なものは却下する**
- YaT や Claude が作業中に機能を追加したくなった場合も、この方針で判断する。Claude は追加案を自分から出さず、YaT から出た場合も「MVP に必要か」を確認する
- 対象外: カテゴリ編集・予算・CSV 出力・パスワードリセット・OAuth ログイン
- 課題（保留）: K1 スパム対策・K2 利用規約は MVP から却下。ただし余裕があれば対応する（`docs/product-brief.md` 6節）。4週目までに余裕がなければ対応しないまま閉鎖してよい

---

## 技術スタック（すべて無料枠）

- Next.js（App Router）＋ TypeScript、Server Actions（一体型。Hono は使わない）
- Supabase（Auth ＋ Postgres ＋ RLS）、supabase-js（`@supabase/ssr`）。ORM は使わない
- DB 変更は Supabase CLI の SQL マイグレーションで管理する
- Tailwind CSS ＋ shadcn/ui（グラフは shadcn/ui の Chart）
- Vitest（単体）＋ Playwright（E2E）
- GitHub Actions ＋ Vercel Hobby

---

## 開発方針

- コメントは日本語、変数名・関数名は英語
- エラーハンドリングを省略しない（Server Actions の失敗、Supabase のエラー、入力エラーを画面に表示する）
- 秘密の値はハードコードしない。`.env.local`（git 管理外）・Vercel の環境変数・GitHub Secrets で管理する。`service_role` キーはアプリで使わない
- データの分離は必ず RLS で行う（画面側のチェックだけに頼らない）
- 入力チェックは画面側とサーバー側の両方で行う。規則は `01_requirements.md` 4節に合わせる
- 仕様・設計に変更が生じたら、該当する設計書を直接更新し、変更履歴に記録する

---

## QA 方針（JSTQB 準拠）

- JSTQB Foundation Level（Ver.4.0）の用語とテストプロセスに合わせる
  - テスト計画 → テストのモニタリングとコントロール → テスト分析 → テスト設計 → テスト実装 → テスト実行 → テスト完了
- テスト文書は `docs/test/` に作る（1週目にテスト計画書から着手。雛形は着手時に作成する）

| 文書 | 工程 |
|------|------|
| テスト計画書 | テスト計画 |
| テスト条件一覧 | テスト分析 |
| テストケース | テスト設計 |
| テスト手順・テストデータ | テスト実装 |
| テスト実行記録・欠陥レポート | テスト実行 |
| テスト完了レポート | テスト完了 |

- テスト条件・テストケースは要件 ID（FR-xx・NFR-xx）・画面 ID（SC-xx）とひも付ける（トレーサビリティ）
- 使うテスト技法の目安: 同値分割・境界値分析（金額・日付・文字数）、状態遷移（ログイン状態）、権限（RLS: 他人のデータを操作できないこと）
- E2E テストは本番 DB に向けない。ローカル／CI の Supabase で実行する
- 既知の制限（メール確認オフ）と課題 K1・K2 のリスクは、テスト計画書の「リスク」「対象外」に記載する

---

## 協働ルール

- **YaT は Web アプリ開発の初学者。** 使う技術（TypeScript・Next.js・Supabase・Playwright 等）も手続（テスト報告書・CI/CD 等）もほぼ初めて。用語や手順は初心者向けに丁寧に説明し、なぜそうするのかを一言添える
- 実装などの作業に入る前に、**何の目的で・何をするのかを説明し、YaT と相談しながら進める**（勝手に先へ進まない）
- 技術・方法論は、できるだけ現時点の最新トレンド（主流）を選ぶ。公式ドキュメント等で裏付けを取る
- 作業の区切りごとに、得た知見（手順・ハマりどころ・設定の意味・判断理由）を `docs/knowledge/` の該当ファイルに記録する。秘密の値は書かない
- CLAUDE.md（進捗ログ・ルール等）は、Claude が YaT に確認せず随時更新してよい
- 環境構築・外部サービスの設定（Node.js・Docker Desktop・Supabase・Vercel・GitHub など）は**1手順ずつ提示し、完了報告を待ってから次へ進む**
- **Git 操作（add/commit/push/PR 作成/merge/pull/branch 等）は Claude は一切実行しない**。実行すべきコマンドをテキストで案内するだけにする（add するファイル名・コミットメッセージ案・新規ブランチ名の候補まで具体的に示す）
- コミットメッセージ案は `feature:` / `docs:` / `chore:` / `fix:` / `test:` 等の接頭語＋日本語本文（`feat:` と省略しない）
- Git コマンドの案内では、ブランチの切り替えに `git switch`（新規作成は `git switch -c`）、ファイルの変更の取り消しに `git restore` を使う（`git checkout` は使わない。理由は `docs/knowledge/05_cicd.md`）
- `git push` の案内は `-u` を付けず、ブランチ名を毎回明示する（例: `git push origin feature/xxx`）
- `gh` コマンドは、YaT が「自動でやって」等と明示的に依頼した場合のみ使う。それ以外は GitHub Web サイトでの操作手順を案内する
- PR を案内するときは、PR の題名案（接頭語＋日本語。squash merge で main のコミットの題名になる）も示す
- **ブランチと PR は長めの単位で切る**（2026-12-06 YaT 決定。PR と pull の手間で作業時間を食わないため）。目安は「工程（フェーズ）ごとに1本」: 例）仕様の深堀と設計書の確定、環境構築、認証の実装、CRUD の実装…。その工程の作業が一通り終わったら PR 作成 → CI 成功 → squash merge → ローカル main へ pull を行う
  - コミットは工程の途中でも区切りごとに細かく行ってよい（コミット案は随時提示する）。push もバックアップとして随時でよい。PR とマージだけを工程の終わりにまとめる
  - CLAUDE.md・`docs/knowledge/` の更新や小さな修正は、別ブランチを切らず、そのとき作業中のブランチに含める
  - 例外: 作業中の工程と無関係で、急いで main に入れたい修正があるときだけ、別ブランチを提案する
- バージョンが確定・リリースされたら、git タグ（`git tag -a vX.Y.Z` → `git push origin vX.Y.Z`）を提案する
- ツールの UI や設定の細部など確証がないことは断定しない。「確度が高い一般論」と「不確かな部分」を分け、YaT が確かめられる方法を添える
- 「簡易調査でよい」はその質問だけに適用する。それ以外の調査は、公式ドキュメントを含む複数の情報源で確認する

---

## Git ワークフロー・フォルダ構成

- フォルダ構成: `C:\h12h\dev\personal\055_yat-account-book\`（作業用の外側フォルダ。広告動画の素材・スクリーンショット等を置く）の中に、git リポジトリ `yat-account-book\` を置く（既存プロダクトと同じ構成）
- ブランチ: `main` ＋ 工程ごとの `feature/...`（例: `feature/spec-review`）
- `.env.local`・`node_modules/`・`.next/`・Playwright のレポート等は git 管理外

---

## スケジュール（4週間目安・厳守ではない）

| 週 | 作業 |
|----|------|
| 1 | 設計書の確定、環境構築、テスト計画書、CI の土台（lint・型チェック） |
| 2 | 実装（認証 → CRUD → 集計 → グラフ）、単体テスト |
| 3 | テスト分析・設計・実装・実行、E2E テストの自動化、欠陥の修正、テスト完了レポート |
| 4 | 本番公開、広告動画の作成、振り返り、閉鎖（Vercel・Supabase のプロジェクト削除。GitHub リポジトリは残す） |

---

## セッション進捗ログ

> 各セッション終了時に Claude が更新する。新しいものを上に追記。

### 2026-12-06（初回セッション・yat-account-book リポジトリ）
- YaT から開発前の留意事項を受領し、プロジェクト用メモリと CLAUDE.md に反映した（仕様の深堀から始める／4役＋マネージャの視点／初学者向けの丁寧な解説／最新の主流技術を選ぶ／作業前に目的を説明し相談する／Git はコマンド提示のみ／知見を `docs/knowledge/` に逐一記録／閉鎖時もリポジトリは残す／CLAUDE.md は Claude が随時更新してよい）
- `docs/knowledge/` を作成（README と、YaT が事前に行った立ち上げ手順の記録 `00_pre-setup.md`。他の工程ファイルは各工程の着手時に作る）
- 補足: `create-next-app` は git 履歴上すでに実行済み（コミット 7da1530）
- AGENTS.md を調査。ひな形の `next.config.ts` に `experimental.agentFeedback: true` が入っており、AI に Next.js への報告下書きを作らせるブロックがある。YaT の判断で `agentFeedback: false` に変更し、AGENTS.md の該当ブロックを削除した（`next dev` 起動後も戻らないことを確認。詳細は `docs/knowledge/00_pre-setup.md`）
- YaT の事前作業（dev-strategy での企画 → GitHub の空リポジトリ作成 → create-next-app → 資料のコピー → リモート接続）を `docs/knowledge/00_pre-setup.md` に手順書として記録した（YaT の覚書き [note] と Claude の補足を併記）。YaT は `git config --global init.defaultBranch main` を実行済み
- Git 運用の知見を `docs/knowledge/05_cicd.md` に記録した（switch と checkout の違い／squash merge したブランチは再利用しない／PR の題名＝squash 後のコミット名／ブランチと PR の粒度）
- PR #1（feature/collaboration-rules）・PR #2（feature/knowledge-git-notes）を squash merge 済み。小さな PR が続いて手間がかかったため、**以後はブランチと PR を工程単位にする**と決めた（協働ルールに反映）
- 現在のブランチ: `feature/spec-review`（main の fc6b56a から作成）。CLAUDE.md と `docs/knowledge/05_cicd.md` の変更がここに未コミットで乗っている（YaT にコミット案を提示済み）
- **次回: 仕様の再検討（深堀）から始める**（`feature/spec-review` ブランチで作業）
  1. `docs/product-brief.md` と `docs/design/01〜04` を読み込み、曖昧な点・TODO・抜け漏れを洗い出して一覧にする
  2. 一覧を YaT と1つずつ相談して決め、設計書に反映する（変更履歴も記録）。スコープ方針（MVP 外は却下）は維持する
  3. 深堀で得た知見は `docs/knowledge/01_spec.md` に記録する（着手時に作成）
  4. 設計書の確定後、下記「dev-strategy で作成」の次回項目のうち未了のもの（開発環境の準備・テスト計画書）へ進む。create-next-app は実行済み

### 2026-12-06（dev-strategy で作成）
- dev-strategy で、目的・MVP 範囲・技術構成・認証方式・スコープ方針・スケジュールを確定し、このひな形（CLAUDE.md・docs/product-brief.md・docs/design/01〜04）を作成した
- スパム対策・利用規約は MVP から却下し、課題 K1・K2 として保留
- 次回: 1週目の作業から開始
  1. 開発環境の準備（Node.js LTS・Docker Desktop・Supabase CLI の導入確認、GitHub・Vercel・Supabase のアカウント確認）を1手順ずつ進める
  2. `create-next-app` でプロジェクトを作成する（注意: このリポジトリに CLAUDE.md 等が既にあると、空でないフォルダとして作成を拒否される場合がある。その場合は別フォルダに作成してから中身を移すなど、手順を案内する）
  3. 設計書の TODO を埋めて確定する → テスト計画書に着手する

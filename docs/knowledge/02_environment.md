# 02 開発環境の構築

YaT家計簿の開発環境構築で得た知見。別プロジェクトへ転用するための記録。

---

## 事前確認（ロール: DevOps エンジニア、2026-12-09）

### 確認したこと

| 項目 | 結果 | 確認方法 |
|------|------|---------|
| Node.js | v24.13.1（LTS の 24 系） | `node -v` |
| Docker | インストール済み。エンジン 27.4.0（古いため Docker Desktop の更新が必要） | `docker --version` |
| WSL | 2.4.13（Docker の要件 2.1.5 以上を満たす） | `wsl --version` |
| Windows | Windows 11 Home | − |

- Windows 11 Home の Docker Desktop は Linux コンテナだけを動かせる（Windows コンテナは Pro・Enterprise が必要）。Supabase のローカル環境は Linux コンテナで動くので問題ない
- PowerShell で `wsl --version` を実行すると、日本語部分が文字化けして表示されることがある（数字は読める）

### Supabase CLI の入れ方の判断

- プロジェクトの開発用パッケージとして入れる: `npm install -D supabase`。実行は `npx supabase <コマンド>`
- 理由: バージョンが `package.json` に記録され、ローカルと CI で同じバージョンを使える。Supabase 公式がサポートする方法の1つ（Node.js 20 以上が必要）
- `npm install -g supabase`（PC 全体へのインストール）は公式にサポートされていない。PC 全体で使いたい場合は Scoop などを使う（このプロジェクトでは使わない）
- ローカルの Supabase は Docker の上で動くため、`supabase start` の前に Docker Desktop を起動しておく

### 参考（公式ドキュメント）

- Supabase CLI: https://supabase.com/docs/guides/local-development/cli/getting-started
- Docker Desktop（Windows）: https://docs.docker.com/desktop/setup/install/windows-install/
- Docker Desktop の WSL 2 バックエンド: https://docs.docker.com/desktop/features/wsl/

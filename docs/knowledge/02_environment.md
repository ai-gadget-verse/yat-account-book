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

---

## 手順1: Docker Desktop の更新（ロール: DevOps エンジニア、2026-12-10）

- Docker Desktop を最新版に更新した。更新後は `docker --version` が 29.9.3 になった
- `docker run hello-world` で「Hello from Docker!」が表示され、コンテナが動くことを確認した
- `hello-world` は動作確認用の小さなイメージ。実行すると、Docker Desktop の画面にイメージと停止済みのコンテナが残る。消しても消さなくても開発には影響しない
- 動作確認は `--version`（入っているかどうか）だけでは足りない。`hello-world` を実際に動かして、エンジンが動くことまで確かめる

### 手順2の前に公式ドキュメントで確認したこと（2026-12-10）

- npm で入れるコマンドは `npm install supabase --save-dev`（`npm install -D supabase` と同じ意味）。CLI はこのプロジェクトだけに入り、PC 全体のコマンドにはならない
- npm から実行するときは Node.js 20 以上が必要
- 公式ページが案内している動作確認のコマンドは `npx supabase --help`
- 公式ページは、npm での PC 全体へのインストール（`-g`）を案内していない。Windows で PC 全体に入れる方法として載っているのは Scoop だけ

---

## 手順2: Supabase CLI の導入（ロール: DevOps エンジニア、2026-12-10）

- `npm install supabase --save-dev` を実行した。`package.json` の `devDependencies` に `"supabase": "^3.5.0"` が追加された
- `npx supabase --help` でコマンドの一覧が表示され、CLI が動くことを確認した
- `^3.5.0` の `^` は「3.x.x の範囲で 3.5.0 以上を許す」という意味。実際に入ったバージョンは `package-lock.json` に固定される。CI では `npm ci` を使ってロックファイルどおりに入れる（No.6 で扱う）

### ハマりどころ: インストール時に出た `npm warn ERESOLVE overriding peer dependency`

- 警告の中身: create-next-app が入れた ESLint は 10 系（`"eslint": "^10"`）。一方で、`eslint-config-next@16.5.0` が中で使っているプラグイン（`eslint-plugin-import`・`eslint-plugin-jsx-a11y`・`eslint-plugin-react`）は、「ESLint 9 までに対応」と宣言している。npm はこの食い違いを警告したうえで、そのままインストールを続けた
- peer dependency（ピア依存）とは: 「このプラグインは、利用者側に入っている ESLint の○○版と一緒に使ってください」という宣言。合わないと npm が警告を出す
- Supabase とは関係ない。create-next-app の直後から抱えている状態で、今後 `npm install` するたびに同じ警告が出る
- 影響の確認: `npm run lint` を実行すると、エラーなく終わった（終了コード 0）。いまの時点で実害はない
- 対応: いまは何もしない。No.6 の CI 構築で lint を組み込むときに、改めて確認する。そのときに `eslint-config-next` が ESLint 10 に正式対応していれば、更新して解消する
- やってはいけないこと: 警告を消すためだけに `--force` や `--legacy-peer-deps` を付けない。依存関係の問題が見えなくなるため

---

## 手順3: `supabase init`（ロール: DevOps エンジニア、2026-12-10）

- `npx supabase init` で、`supabase/` フォルダが作られた。中身は `config.jsonc`（ローカル Supabase の設定）、`.gitignore`、`.temp/`
- 設定ファイルの形式は `config.jsonc`（コメントを書ける JSON）。古い記事やドキュメントには `config.toml` と書かれていることが多いが、CLI 3 系の `init` では `config.jsonc` が作られた
- `supabase/.gitignore` が `.temp` や `.env.local` などを最初から除外している。`config.jsonc` は git 管理に含めてよい（公式が「バージョン管理にコミットしてよい」としている）

### `init` の後に出たメッセージ2つと、その判断

1. 「新しい速くて軽い並列ローカルスタックを試してみて」（`SUPABASE_EXPERIMENTAL_STACK=1`）
   - これは何か: 複数のプロジェクトのローカル Supabase を同時に動かすための仕組み。プロジェクトごとにポート番号とデータを分ける
   - 判断: **使わない**。理由は次の3つ
     - 公式に「実験的（experimental）」とされ、フラグや出力がリリースごとに変わりうる。互換性の保証の対象外
     - git のブランチを切り替えると、別のローカル環境に切り替わる。このプロジェクトは工程ごとにブランチを切るので、そのたびにローカル DB の中身が変わって混乱する
     - このプロジェクトでは、ローカル Supabase は1つあれば足りる
2. 「新しいバージョン v3.6.0 が出ています（いまは v3.5.0）」
   - 判断: 本格的に使い始める前に更新する。`npm update supabase --save-dev`（入れたときと同じパッケージマネージャで更新するのが公式の案内）
   - CLI は更新が頻繁で、このお知らせは今後もよく出る。毎回すぐに追いかける必要はない。工程の区切りなど、落ち着いたタイミングでまとめて更新すればよい

### `supabase start` と Studio の確認（2026-12-10）

- `npm update supabase --save-dev` で CLI を 3.6.0 に更新した（`npx supabase --version` で確認）
- 更新した後も、`package.json` の表記は `^3.5.0` のままだった。`^3.5.0` は 3.6.0 も許す範囲なので、npm は `package.json` を書き換えず、`package-lock.json` だけを 3.6.0 に更新した。実際に入るバージョンを決めるのはロックファイルなので、これで問題ない
- `npx supabase start` で、ローカルの Supabase が起動した。ブラウザで http://localhost:54323 を開くと、Supabase Studio（DB の管理画面）が表示された
- 止めるときは `npx supabase stop`（データは残る）。`--no-backup` を付けるとデータも消える
- 起動中の URL とキーは `npx supabase status` で、いつでも表示し直せる

---

## 手順4: `.env.local` の作成（ロール: DevOps エンジニア、2026-12-10）

- リポジトリの直下（`package.json` と同じ場所）に `.env.local` を作り、次の2つを書いた。値は `npx supabase status` の表示から取った
  - `NEXT_PUBLIC_SUPABASE_URL`: 「APIs」の Project URL（ローカルでは `http://127.0.0.1:54321`）
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Publishable key（`sb_publishable_` で始まる値）
- Secret key（`sb_secret_` で始まる値）は書かない。`NEXT_PUBLIC_` が付いた環境変数はブラウザに配信されるため
- `git check-ignore -v .env.local` を実行し、`.gitignore` の `.env*` で除外されていることを確認した。このコマンドを使うと、どのファイルのどの行で除外されているかがわかる
- 値の形式だけを確かめたいときは、値そのものを画面に出さず、「URL の形か」「`sb_publishable_` で始まるか」だけを判定して確認した（秘密の値を会話やログに残さない練習）
- アプリから実際に読み込めるかは、supabase-js を導入する No.7（認証の実装）で確認する

---

## 手順5: アカウントの確認（ロール: DevOps エンジニア、2026-12-10）

### Supabase

- YaT は Supabase を初めて使うため、アカウントを新しく作った。ログインには GitHub を使うことを推奨した。パスワードが増えず、Vercel とも入口をそろえられるため。そのぶん GitHub の2段階認証が重要になる
- 無料プラン（Free）の制限（2026-12-10 に公式の料金ページで確認）
  - 動いている（Active の）プロジェクトは2つまで。オーナー・管理者になっているすべての組織の合計で数える。一時停止中のプロジェクトは数えない
  - 1週間使われないと、プロジェクトは自動で一時停止される。そのため本番用のプロジェクトは No.23 まで作らない
- サインアップすると、組織（`<GitHubユーザー名>'s Org`、Free）が作られ、続けて「Create a new project」画面が出た。本来はここで Cancel するべきだった（組織の作成とプロジェクトの作成は別の画面）
- ハマりどころ: やり取りが行き違い、「Create new project」を押してプロジェクトを作ってしまった。中身は空だったので、Project Settings → General の一番下にある「Delete project」から削除した（プロジェクト名を入力して確定する）。削除したのはプロジェクトだけで、組織とアカウントは残した
- 教訓: サインアップの直後に出る画面は、組織の作成ではなくプロジェクトの作成のことがある。画面の見出し（Create a new project）を確かめてから入力する

### Vercel

- GitHub 連携でログインできることを確認した。プランは Hobby（無料）
- Pro の無料トライアルには申し込まない。プロジェクトの作成（Import）は No.23 で行う

### アカウントのまとめ

- GitHub・Supabase・Vercel のログインを、すべて GitHub アカウントにそろえた。GitHub の2段階認証が、全体の安全性を左右する
- これで No.5 開発環境構築は完了（2026-12-10）

### No.23 でプロジェクトを作るときの論点（その時点の公式ドキュメントで再確認する）

- Database password: 「Generate a password」で作り、パスワード管理ツールに保存する。リポジトリ・`.env.local` には書かない。アプリは使わず、CLI から本番へマイグレーションを反映するときなどに使う見込み
- Region: Auto ではなく東京を選ぶのが有力。ただし Vercel 側の実行地域との距離も考えて、一緒に決める。地域は作成後に変えられない見込み
- Data access: 「Enable Data API」は必ずオンにする（supabase-js が使うため）。「新しいテーブルに API のアクセス権限を自動で付ける」「新しいテーブルで RLS を自動で有効にする」は、マイグレーションで明示的に書くので影響しない見込み。作成時に最終判断する
- 「Connect GitHub」は使わない（DB の変更は CLI で反映する）
- Project name は `yat-account-book` など

### 参考（公式ドキュメント）

- Supabase CLI: https://supabase.com/docs/guides/local-development/cli/getting-started
- Docker Desktop（Windows）: https://docs.docker.com/desktop/setup/install/windows-install/
- Docker Desktop の WSL 2 バックエンド: https://docs.docker.com/desktop/features/wsl/
- 複数のローカルプロジェクト（実験的スタック）: https://supabase.com/docs/guides/local-development/running-multiple-local-projects

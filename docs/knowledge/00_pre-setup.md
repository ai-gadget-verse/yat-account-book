# 00 事前の諸作業（リポジトリで作業を始めるまで）

このリポジトリ（yat-account-book）で Claude Code と作業を始める前に、YaT が行った準備の手順。
別プロジェクトで同じ立ち上げをするときの手順書として使う。

- 実施日: 2026-12-06 以前（このリポジトリでの初回セッションより前）
- 記法:
  - `>` で始まる行は、ターミナル（VSCode の PowerShell）で実行したコマンド
  - **[note]** は YaT の覚書き（原文のまま）
  - **[補足]** は Claude の解説（初学者向けの理由・注意点）

---

## 前提: 作業時点の環境

| 項目 | バージョン | 確認コマンド |
|------|-----------|-------------|
| Node.js | v24.13.1 | `node -v` |
| npm | 11.8.0 | `npm -v` |
| Git | 2.47.1.windows.1 | `git --version` |
| Next.js（create-next-app で入ったもの） | 16.5.0 | `package.json` の `next` |
| React | 19.3.1 | `package.json` の `react` |
| Tailwind CSS | 4.3.3 | `package.json` の `tailwindcss` |

[補足] バージョンは 2026-12-06 に Claude が確認した値。後日トラブルが起きたとき「どの版で動いていたか」を比べられるよう、立ち上げ時に記録しておくとよい。

---

## 1. dev-strategy でプロダクト案を検討する

- フォルダ `C:\h12h\dev\personal\dev-strategy` で、Claude Code とプロダクトの企画と仕様の概要を検討した。
- 成果物: CLAUDE.md、docs/product-brief.md、docs/design/01〜04（手順4でこのリポジトリへコピー）。

[補足] 企画を別リポジトリ（dev-strategy）で行い、確定した資料だけをプロダクトのリポジトリへ移す構成。プロダクト側には「決まったこと」だけが入り、検討の履歴は dev-strategy に残る。

---

## 2. GitHub で空のリモートリポジトリを作る

- リポジトリ名: `yat-account-book`
- 設定: Public、No license、No .gitignore、SHA-1

[補足] 「空」で作るのが要点。README・.gitignore・ライセンスを GitHub 側で作ると、リモートにだけ最初のコミットができる。するとローカルで作ったコミットと履歴がつながらず、手順5の push が拒否される。.gitignore は手順3の create-next-app が作ってくれるので、GitHub 側では不要。

---

## 3. ローカル PC に Next.js のプロジェクトを作る

1. ローカル PC に外側の作業フォルダ `C:\h12h\dev\personal\055_yat-account-book` を作る。このとき、これから create-next-app が作るフォルダ（`055_yat-account-book\yat-account-book`）は**存在しないか、空であること**（中にファイルがあると create-next-app が作成を拒否してエラーになるため）。外側の作業フォルダ自体は空でなくてもよい。
2. VSCode を起動し、ターミナルで次のコマンドを実行する。

```
>Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
>npx create-next-app@latest yat-account-book
```

→ その結果、次のことが実行される。
- ① `yat-account-book` フォルダを作り、Next.js のひな形を入れる
- ② そのフォルダを Git リポジトリにする（`git init`）
- ③ ブランチ名を main にする
- ④ 最初のコミットをする（このリポジトリでは `7da1530 Initial commit from Create Next App`）

**[note]** Node.js をインストールしたとき、npm と npx というコマンドも一緒に入っている。`npx create-next-app@latest` を実行すると、create-next-app がその場で一時的にダウンロードされて実行される。Next.js 本体は、作成されたプロジェクトフォルダ内の node_modules に自動でインストールされます。PC 全体にインストールされるわけではありません。つまり、Next.js はプロジェクトごとに入る部品です。プロジェクトを削除すれば一緒に消えます。

3. npx で作成されたリポジトリのブランチが master だったので、main に変更しておく。

```
>git branch -m master main
```

[補足]
- **Set-ExecutionPolicy:** Windows の PowerShell は、初期設定ではスクリプト（`.ps1`）の実行を禁止している。npx は PowerShell 上ではスクリプトとして動くので、そのままだとエラーになる。`RemoteSigned` は「自分の PC で作ったスクリプトは実行してよい。ネットから落としたものは署名付きだけ」という設定。`-Scope CurrentUser` を付けると、自分のユーザーにだけ設定でき、管理者権限も要らない。1台の PC で一度設定すれば、次からは不要。
- **作成先フォルダの条件:** create-next-app が確認しているのは「作ろうとしているフォルダ（ここでは `yat-account-book`）が無いか、空であること」。同じ名前のフォルダに CLAUDE.md などが既にあると作成を拒否される。そのため、ひな形を先に作り、資料は後からコピーする（手順4）順番にしている。
- **ブランチ名が master になった理由:** create-next-app の `git init` は、Git の設定 `init.defaultBranch` に従ってブランチ名を決める。作業時点のこの PC ではこの設定が未設定だったので、Git の初期値である master になった（上の③は、手順3-3 の改名で実現したことになる）。次のコマンドで一度設定しておくと、次のプロジェクトからは最初から main になり、改名は不要になる。
  ```
  >git config --global init.defaultBranch main
  ```
  → この PC では 2026-12-06 に YaT が実行済み（`git config --global init.defaultBranch` で `main` と表示されることを確認）。
- **最近の create-next-app が作るファイル:** 今回のひな形には、Next.js アプリ本体（`app/`・`public/`・設定ファイル類）のほか、`AGENTS.md`（AI コーディングエージェント向けの説明ファイル）、`.gitignore`、ESLint の設定（`eslint.config.mjs`）、Tailwind CSS が含まれていた。

### AGENTS.md と next.config.ts の `agentFeedback`（2026-12-06 調査）

`AGENTS.md` は、Claude Code などの AI エージェントに読ませる指示書。Next.js が自動で書き込む3つのブロックでできている。

| ブロック | 内容 | 判断 |
|----------|------|------|
| nextjs-agent-rules | 「この Next.js は AI の学習データより新しい。コードを書く前に `node_modules/next/dist/docs/` の公式ガイドを読め」 | 有益。残す |
| nextjs-agent-upgrade | `next dev` などが出すアップグレードの案内に従え（ユーザーが断った場合は除く） | 無害。残す |
| nextjs-agent-feedback | AI が作業中に見つけた Next.js の不具合などを匿名でメモし、最後に Next.js への報告の下書きを作ってブラウザで開く | 要判断（下記） |

- 3つ目のブロックは、`next.config.ts` の `experimental: { agentFeedback: true }` が有効なときに `next dev` が書き込む。この設定は create-next-app のひな形に最初から入っていた（初回コミット 7da1530）。YaT が自分で有効にしたものではない。
- Next.js 本体のコード（`node_modules/next/dist/agent-feedback/protocol.md`）で確認した仕組み: AI は下書きを作るだけで、送信はユーザーがブラウザの画面で内容を確認して行う（AI が勝手に送ることはない）。Next.js のテレメトリ（利用状況の匿名送信）を無効にしているときや CI 上では動かない。
- `next dev` は、このブロックを消しても書き戻す。止めるには、ファイルを消すのではなく `next.config.ts` の設定で無効にする。
- **対応（2026-12-06、YaT の判断）:** 学習用プロジェクトには不要なので無効にした。
  1. `next.config.ts` を `experimental: { agentFeedback: false }` に変更する（理由をコメントで残す）
  2. AGENTS.md の nextjs-agent-feedback ブロックを削除する（false にしておけば `next dev` の起動時にも自動で削除される。Next.js 本体の `server/lib/app-info-log.js` で確認）
  3. 確認: `npx next dev` を起動し、Ready になった後も AGENTS.md にブロックが戻らないことを確かめた
- 学び: ひな形が作るファイルや設定にも、外部へ情報を送る仕組みが入っていることがある。ひな形を作ったら、設定ファイルと AGENTS.md の中身を一度確認する。

---

## 4. dev-strategy で作った資料（CLAUDE.md・docs）をコピーする

1. 資料（CLAUDE.md・docs）を `yat-account-book` フォルダの直下へコピーする。
2. VSCode のターミナルで、ローカルリポジトリへ追加する。

```
>git add CLAUDE.md docs
>git commit -m "docs: 引き継ぎ資料（CLAUDE.md・プロダクト案・設計書の雛形）を追加"
```

[補足] `git add` でファイルを「次のコミットに含める候補」に登録し、`git commit` で履歴として確定する。ファイル名を指定して add すると、意図しないファイルがコミットに混ざるのを防げる。

---

## 5. ローカルリポジトリをリモートとつなぐ

VSCode のターミナルで、次のコマンドを実行してリモートとつなぐ。

```
>git remote add origin https://github.com/ai-gadget-verse/yat-account-book.git
>git push origin main
```

[補足]
- `git remote add origin <URL>` は、GitHub のリポジトリに `origin` という呼び名を付けて登録する。以後は `origin` だけで送り先を指せる。
- `git push origin main` は、ローカルの main ブランチを origin へ送る。手順2で GitHub 側を空にしておいたので、そのまま push が通る。
- このプロジェクトでは `-u` を付けず、push のたびにブランチ名を書く方針（CLAUDE.md の協働ルール）。

---

## 次のプロジェクトで使うためのチェックリスト

- [ ] Node.js（LTS）・Git・VSCode が入っているか（`node -v` / `git --version`）
- [ ] 初回だけ: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
- [ ] 初回だけ（推奨）: `git config --global init.defaultBranch main`
- [ ] dev-strategy で企画を固め、CLAUDE.md・docs を用意する
- [ ] GitHub で空のリポジトリを作る（README・.gitignore・ライセンスは付けない）
- [ ] 外側の作業フォルダを作り、`npx create-next-app@latest <リポジトリ名>` を実行する
- [ ] ブランチ名が main であることを確認する（`git branch`。master なら `git branch -m master main`）
- [ ] `next.config.ts` と `AGENTS.md` の中身を確認する（`agentFeedback` など、外部へ情報を送る設定が入っていないか）
- [ ] 資料をコピーし、add・commit する
- [ ] `git remote add origin <URL>` → `git push origin main`

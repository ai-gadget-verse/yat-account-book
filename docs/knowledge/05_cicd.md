# 05 GitHub 運用・CI/CD

GitHub での構成管理（ブランチ・PR）、GitHub Actions、Vercel へのデプロイに関する知見。

---

## Git の基本操作

### `git switch` と `git checkout` の違い（2026-12-06）

- 結論: ブランチの切り替えには `git switch` を使う。`git checkout` でも同じことができ、廃止予定でもないが、新しく覚えるなら `switch` がおすすめ。
- 背景: 昔の `git checkout` は「ブランチの切り替え」と「ファイルを元に戻す」という性質の違う2つの仕事を1つのコマンドで担っていた。紛らわしいため、Git 2.23（2019年）で次の2つに分けられた。
  - `git switch` … ブランチの切り替え専用
  - `git restore` … ファイルの変更を元に戻す専用
- `switch` を使う利点: `git checkout <名前>` は、`<名前>` がブランチ名ではなくファイル名だった場合に、そのファイルへの未コミットの変更を警告なしに捨ててしまう。`git switch` はブランチしか扱わないので、この事故が起きない。

| やりたいこと | 新しい書き方 | 従来の書き方 |
|--------------|-------------|-------------|
| 既存のブランチへ切り替える | `git switch main` | `git checkout main` |
| 新しいブランチを作って切り替える | `git switch -c feature/xxx` | `git checkout -b feature/xxx` |
| ファイルの変更を取り消す | `git restore <ファイル>` | `git checkout -- <ファイル>` |

- 注意: ネットの古い記事や解説には `checkout` の書き方が多い。読み替え表として上の表を使う。
- 不確かな点: Git の公式マニュアルの `git switch` のページには、長い間「実験的なコマンド（動作が変わる可能性あり）」という注記が付いていた。最新版で注記が残っているかは `git switch --help` で確かめられる。実際には広く使われており、主要な解説でも標準の書き方として扱われている。
- 参考: https://git-scm.com/docs/git-switch ／ https://git-scm.com/docs/git-restore

### squash merge したブランチは再利用しない（2026-12-06）

- squash merge は、ブランチの複数のコミットを「新しい1つのコミット」にまとめて main に入れる。そのため、元のブランチのコミットと main のコミットは、Git から見ると別物になる。
- この状態で元のブランチに追加コミットして再び PR を出すと、マージ済みの変更まで差分として出たり、衝突したりする。
- やり方: マージ後は main を最新にし、そこから**新しいブランチ**を作る。元のブランチは削除する（squash merge したブランチは、Git からは「マージされていない」と見えるので、`-d` ではなく `-D` で消す）。
- マージ後に、元のブランチ上でまだコミットしていない変更が残っていた場合は、`git stash` で一時退避してから main へ移る。
  ```
  git stash -u                  # 未コミットの変更（新規ファイルも含む）を一時退避
  git switch main
  git pull origin main          # squash merge の結果を取り込む
  git switch -c feature/新しい名前
  git stash pop                 # 退避した変更を戻す
  git branch -D feature/古い名前  # マージ済みの古いブランチを削除
  ```
- squash merge のコミットメッセージ: main に入るコミットの題名は、PR の題名がもとになる（PR #1 では題名がブランチ名のままだったので `Feature/collaboration rules (#1)` になった）。main の履歴を読みやすくするため、PR 作成時（または Merge ボタンを押した後に出る確認欄）で題名を `docs: ○○` のような接頭語＋日本語に直してからマージする。
- `git switch main` を先にしない理由: 未コミットの変更があるファイルが、切り替え先のブランチでは中身が違う場合、Git は変更が上書きされるのを防ぐため、切り替えを拒否する。

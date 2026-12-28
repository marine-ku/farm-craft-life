# 引き継ぎ：農園クラフトライフ（公開サイト）

- 公開先：https://marine-ku.github.io/farm-craft-life/ （GitHub Pages。`main` ブランチのルートをそのまま配る。ビルドはない）。`main` に push すると、数分で反映される
- **元のファイルは `marine-ku/Claude` の `farm-craft-life/`**（サイト用のファイルは、その中の `site/`）。この README と CLAUDE.md も含めて、ここでは直さず、元を直して書き出し直す
- ユーザーへの説明は日本語（丁寧語）で。画面の操作をお願いするときは、ボタンの文字をそのまま書く

## 更新するとき（`marine-ku/Claude` のルートで）

1. `node farm-craft-life/tools/export-site.js <このリポジトリのフォルダ> --note "<直した内容をひとことで>"`（遊ぶ人に見えるので、丁寧語で短く）
2. `node farm-craft-life/tools/check-site.js <このリポジトリのフォルダ>` で「OK」を確かめる
3. コミットして `main` に push する

## 知っておくこと

- **ログインと保存**：Firebase プロジェクト `game-a3b30`（いちごおもちゃ箱と共通。無料の Spark プラン。有料プランは勧めない）。保存場所は Firestore の `users/{ID}/games/farm-craft-life`。ルールと承認済みドメイン（`marine-ku.github.io`）は、おもちゃ箱で設定したものがそのまま使える
- おもちゃ箱と同じ住所なので、ログインの状態・localStorage・とっておく場所（Cache Storage）は共通。キーの名前（`watagumo-island-v1`・`farm-craft-life-…`）を変えない・かぶらせない
- **別の端末の続きを上書きしない**ための判断は `save.js` の先頭に書いてある
- **更新のしかた**：`sw.js` は、ページと `.js`・`.css` をひとそろいで最新か確かめ、2.5秒でそろわなければ、とっておいたものを出す。1分より長く裏にいたあと戻ってきたら、`site.js` が新しい版を確かめ、最初の画面なら読み込み直し、遊んでいる途中なら知らせて「設定」に更新のボタンを出す
- ゲームが読む `.js`・`.css` は、`index.html` に `src="…"`・`href="…"` でじかに書く（ひとそろいに入れるため）
- リポジトリの公開設定と GitHub Pages の設定は、Claude からは変えられない

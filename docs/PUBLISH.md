# まなびのめばえ — 公開手順（独立リポジトリ）

## 現在の状態

- ローカル公開候補 v1.0.0 を基にしたリリース準備版。8領域、62メニュー、69活動を維持。
- `Kou-no1/manabi-no-mebae` / `manabitane/manabi-no-mebae` / `shudio/manabi-no-mebae` は接続したアカウントで取得できなかった（404）。リポジトリの新規作成・Pages設定を行える接続操作がないため、リモート未作成・pushなし・公開URL未確認。
- 保存キー、採点エンジン、画像、学習データ、既存アプリは変更していない。保護者紹介ページの公開状況の表現のみ調整。
- GitHub Actions に、ローカル配信の検査、実ブラウザー／オフラインの受入試験、公開後のHTTPSのバイト照合を組み込んだ。実ブラウザー検査は今回の環境では `ERR_BLOCKED_BY_ADMINISTRATOR` のため開始できず、CI上での実行結果は未確認。

## 初回公開

1. [GitHubの新規リポジトリ作成画面](https://github.com/new?name=manabi-no-mebae) で、利用する所有者を確認して `manabi-no-mebae` を作成する。以前の `Kou-no1` と、公開向け `manabitane` のどちらに集約するかはユーザーの指定を優先。初回push時の衝突を防ぐためREADME・LICENSE・.gitignoreを自動生成しない空のリポジトリを推奨。
2. このソースZIPを展開し、含まれるフォルダーのルートをGitHubにpushする。付属のGitバンドルを使う場合は、Gitのインストール済みPCで以下のように新規作業ディレクトリに展開できる（所有者は実際の指定に置き換える）。

```sh
git clone -b main manabi-no-mebae-release.bundle manabi-no-mebae
after_clone_dir=manabi-no-mebae
cd "$after_clone_dir"
git remote set-url origin https://github.com/Kou-no1/manabi-no-mebae.git
git push -u origin main
```

3. GitHub Settings → Pages → Build and deployment → Source を **GitHub Actions** に設定する。初回のワークフローがPages未設定で失敗したときは、設定後にActionsから `Verify and deploy Manabi no Mebae` を再実行する。
4. `verify` ジョブの全検査、`publish` ジョブのデプロイ、公開後のHTTPS照合がすべて成功したことを確認する。実際の公開先はActionsのEnvironment URLを使用し、候補URLを確認なしに公開済みとしない。
5. 実機でiOS／Androidの音声、ホーム画面追加、オフラインと更新、別端末移行を確認する。運営者・問い合わせ・素材の権利・兼業許可、教材レビューを終えたら正式な案内／検索掲載を検討する。`robots.txt` とnoindexは候補版向け。noindexはアクセス制限ではなく、URLを知る人はアクセスできる。公式サイトへのリンク、独自ドメイン設定は別途承認後に行う。

## 配信の仕組み

`python3 tools/prepare_site.py` がランタイムだけの `dist/` を作成する。学習アプリと画像・配信用カタログ・無料PDFは含む。開発コード、テスト用スクリーンショット、検査報告は配信対象にしない。CIではPages設定から取得した実際のHTTPSベースURLでcanonical・OGPを設定する。外部APIやランタイムライブラリは不要。

```sh
npm test
npm run release:check
# 実HTTPブラウザー／PWA試験（別途Playwright/Chromiumを導入）
python tests/served_browser_test.py
```

## 公開後の確認

実機・教材の内容・公開条件が未確認のため、候補版のまま検索掲載を抑える。自動試験だけで幼児の学習効果や実機品質を保証しない。ワークフローはmainのpushを契機に開始するが、受入試験に失敗した場合は公開を止める。既存の公開済みサイトを上書きしない。

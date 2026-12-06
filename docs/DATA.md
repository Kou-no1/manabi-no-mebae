# まなびのめばえ 統合データ契約 v1

## 保存と連携

ポータルの保存キーは `manabitane-mebae-portal-v1`。各領域の保存キーは `manabitane-mebae-{moduleId}-v1`（kazu / measure / shape / space / word / logic / life / craft）。元の領域キー・profileId・skillId・activityIdを維持しています。既存の小学生向けアプリの保存キーは使用しません。

ポータルの記録：`schemaVersion:1, moduleId:"portal", rev, updatedAt, activeId, profiles, settings`。プロフィールはランダムID、よびな、`links`, `favorites`, `recent`, `real` を保持。実名・学校・生年月日・位置情報は要求しない。

`links[moduleId]` は `{type:"local",profileId}` または `{type:"snapshot",profileId,snapshot}`。同じ領域・IDを二人のポータルプロフィールに関連付けない。名前による自動結合はしない。端末内連携は原本の読み取りだけで集計する。ポータルから明示的に遊びを開く際は、その領域の保存処理を通して指定プロフィールを選択する。失敗時は警告とプロフィール画面を表示し、直接起動しない。

### 進捗交換JSON

`{schemaVersion:1,moduleId,profileId,updatedAt,skills:[{skillId,level,attempts,correctIndependent,correctWithHint,completedActivities,hintUses?,skips?,lastPlayed}],realActivities?:[{skillId,at}]}`。既存8領域の交換仕様に対応。未来版・未知領域・未知skillId・重複skillId・負数・不整合カウントは拒否。外部端末からの取り込みは閲覧用累計のみ。同一プロフィールの新しい累計に置き換え可能、古い版を拒否し、加算しない。ライブ連携からスナップショットに切り替えるには明示的な解除が必要。元アプリに書き戻さない。

### 表示

- 未連携、連携済みで未学習、連携先なし、元データ破損、保存拒否、取り込み記録を区別。
- 全期間は領域内の累計。7日／30日は各領域の最大600イベントから期間内の試行・自力・ヒント後・完了等を集計。段階が保存されていないイベントでは段階を推測しない。
- ポータルの実物遊び任意記録と、領域側の実物遊び記録は別表示。正答や習得には加算しない。
- お気に入り、最近開いた遊び（30件）、次の遊びの提案はプロフィール別。開いただけの遊びを学習済みにしない。重複技能の関連をカタログに記録し、領域合算の能力評価は行わない。

### 保護と復元

破損・未来版・読み出し拒否で原本を上書きしない。ポータルの保存は読み込んだ原文と現在の原文を比較し、別タブの変更を検出して中止する。厳密な同時トランザクションはlocalStorageの制約上保証できない。書き込み失敗時はコミット前の画面状態を保つ。復元前に `-backup` キーへ旧ポータル原文を保護する。ポータル復元は元領域のキーを変更しない。

別ブラウザー・別オリジン・PWAの独立保存領域は自動共有しない。サーバー同期なし。原本バックアップの一括出力は移行資料であり、一括上書き復元は行わない。

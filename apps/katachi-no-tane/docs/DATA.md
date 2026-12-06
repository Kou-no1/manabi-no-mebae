# Phase 3D データ契約 v1（アプリ v1.0.0）

- 保存キー: `manabitane-mebae-shape-v1`（moduleId `shape`、schemaVersion 1）。既存「かたちのほし」や他領域のキーを変更・参照しない。プロフィールは端末内のランダムIDとよびな。実名・生年月日・位置情報不要。個人の記録を外部送信しない。
- `shape.find` / `shape.tangram`、`activityId` は各skillId + `.play`。既存固定課題 `preschool-P01-01`〜`12` と `preschool-P05-01`〜`12` のIDを維持。追加は `mebae-shape-tangram-13`〜`15`。
- 交換: `{schemaVersion:1,moduleId:"shape",profileId,updatedAt,skills:[{skillId,level,attempts,correctIndependent,correctWithHint,hintUses,skips,completedActivities,lastPlayed}],realActivities:[]}`。自力正答は初回でヒントなし。ヒント・再挑戦後の正答はcorrectWithHint、実物遊びはrealActivitiesとして別記録。履歴は最新600イベント。未学習は空のskills。診断・習得保証なし。
- バックアップは保存全体JSON。復元時に旧値をキー+`-backup`へ保存。破損・未知版・保存拒否・別タブの変更を検出し、自動上書きしない。localStorageには厳密な複数タブのトランザクション保証がない。再試行や書き出し・再読込で対応。
- PWA/別ブラウザー/別オリジンは保存領域を共有するとは限らない。既存のかたちのほしの成績は自動同期・二重計上しない。ポータルで両方の記録を合算しないように既存課題IDを連携時の対応付けに使う。既存記録の移行は承認後の別工程。

## 3B 追加技能

- `shape.dot` / `shape.copy` / `shape.split`。各12固定課題 `mebae-shape-{kind}-01`〜`12`、activityIdは各skillId + `.play`。
- 点つなぎの履歴answerは格子点番号の無向辺集合（例 `0:1`）。長い線は途中の格子点で分割した正規形。模写は行優先のタイル番号配列（0空、1丸、2正方形、3〜6上右下左三角、7横長方形、8縦長方形）。分割は選択肢の元配列の番号（表示順はシャッフル）。
- v0.3.0の旧データはそのまま読み込める。v0.4.0で追加された技能は旧版では未対応となるため、ダウングレードしないこと。キー・schemaVersionは維持。


## 3C 追加技能

- `shape.blocks` / `shape.overlay` / `shape.shadow`、各12固定課題、`mebae-shape-{kind}-01`〜`12`。activityIdは各skillId + `.play`。
- 積み木・重ね図形・平面の影は選択肢の元配列の番号（表示順はシャッフル）。線対称は4×4格子の行優先マス番号の配列（順不同）。
- v0.4.0の保存データはそのまま読み込める。v0.5.0で追加された技能は旧版未対応のためダウングレードしない。保存キー・schemaVersion 1を維持。


## 3D 保存の保護強化（スキーマ変更なし）

- 起動時に既存プロフィールが有効なら読み込みだけを行う。保存番号は編集・記録の保存時にのみ更新する。
- 初回読み込み自体が拒否された場合は仮プロフィールで遊べる。再試行時に保存先が空であることを確認できれば保持していた記録を保存する。既存データが見つかった場合は上書きせず、書き出しと再読み込みを案内する。
- 正解時のattemptとindependent/hintedは一回の保存で書く。保存失敗時はメモリ内記録を維持し、書き出せる。復元前バックアップが失敗した場合、復元を中断。
- 破損、未知版、複数タブ競合は引き続き明示的な復元・再読込で扱う。既存の `manabitane-mebae-shape-v1`、schemaVersion 1、全技能ID・問題IDは維持。旧版との互換性を維持し、後方へのダウングレードは推奨しない。

# くらべるたね｜データ契約 v1

## 端末内記録

キー `manabitane-mebae-measure-v1`。`schemaVersion:1`、`moduleId:"measure"`、整数 `rev`、`updatedAt`、`activeId`、`profiles`、`settings`、`history`。プロフィールはランダムID・ニックネーム・avatar・skills・realを持つ。名前だけで統合しない。既存アプリと保存キーを共有しない。historyは端末内の直近600件。集計はプロフィール別に保持する。実物遊びは `real` に別記録。外部API・通信による学習記録送信なし。端末の日本語ローカル音声のみ使用。

`skills` は安定したskillIdをキーとし、level、attempts、correctIndependent、correctWithHint、completedActivities、lastPlayed、追加項目 hintUses、skips を保持する。誤答後の正解は再挑戦（correctWithHint）に含め、自力正答と区別する。親子の共同遊びは通常の遊びとして記録する。親のみが回答した結果を分離する機能は未実装。未学習項目は存在しない（0点とは扱わない）。

履歴は生成seed、生成オプション、実際の出目・値、正解、許容回答、選択肢、ヒント、回答、結果、日時、プロフィール、activityIdを保持。今回の問題はseedとgenerationOptionsで再現する。metric、direction、values、correctも履歴に保持する。

## ポータル向け交換形式

```json
{
  "schemaVersion": 1,
  "moduleId": "measure",
  "profileId": "端末内ランダムID",
  "updatedAt": "2026-12-04T00:00:00.000Z",
  "skills": [
    {"skillId":"measure.size","level":2,"attempts":5,"correctIndependent":3,"correctWithHint":1,"completedActivities":1,"hintUses":1,"skips":0,"lastPlayed":"2026-12-04T00:00:00.000Z"}
  ],
  "realActivities": []
}
```

例は架空データ。`profileId` を明示選択で連携する。交換JSONは集計用であり、全記録バックアップと区別する。別ドメイン・端末・PWAの自動共有を保証しない。

## 復元・競合

全記録JSONだけを復元できる。schemaVersion、moduleId、プロフィールID重複、activeId、基本項目を検証。不明バージョンや破損データは自動上書きしない。復元時に現在の原文を `manabitane-mebae-measure-v1-backup` へ先に保存。保存前に読込原文と現在の原文を比較し、別タブの変更を検知して停止。厳密な同時トランザクションはlocalStorageの制約上保証できない。書き出し、再読み込み、明示復元で対応する。

## v1.0.0 の保全強化

空文字も破損として扱い、自動保存を停止する。元の原文を保護者画面からテキストで書き出せる。保存状態と再試行を表示。既存v1の正常な保存形式を維持し、技能ID、段階、数値、同一プロフィール内の件数、実物活動、重複IDなどを検証する。交換JSONは全体復元用ではない。

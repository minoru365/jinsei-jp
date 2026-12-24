# 端末内データ契約

`jinsei_people` キーは維持する。読込では旧 `Person[]` を受け入れ、書込は必ず1回の `AsyncStorage.setItem` で文書全体を保存する。読込による自動移行書込はない。

```ts
interface AppData {
  version: 1;
  people: { id: string; name: string; dob?: string; dod?: string; sex: 'male' | 'female' | 'unknown' }[];
  anniversaries: { id: string; title: string; date: string; repeat: 'once' | 'yearly'; category?: 'general' | 'wedding' | 'ceremony' | 'memorial'; personId?: string }[];
  ceremonies: {
    id: string;
    type: 'celebration' | 'wedding' | 'funeral' | 'memorial';
    title: string;
    date: string;
    counterpart?: string;
    direction: 'gave' | 'received' | 'none';
    amount?: number;
    returnDone?: boolean;
    memo?: string;
    personId?: string;
  }[];
  reminder: 'off' | 'day' | 'week';
}
```

人物ID・記念日ID・冠婚葬祭メモIDは各コレクション内で一意。参照先は必ず存在する人物。上限200人・1000記念日・1000冠婚葬祭メモ、名前・相手80文字・タイトル100文字・メモ500文字。人物は `dob` と `dod` の少なくとも一方を持ち、いずれも実在するローカル暦日（1900〜2399）かつ未来不可、両方ある場合は `dob <= dod`。`ceremonies` が欠落した旧 version 1 文書は空配列として読み込む。ファイル復元は1MB以下で既知のversionだけ許可。未知フィールドは正規化して破棄、未知versionは拒否。

読み出したsnapshotはコピーなので保存を経ずに確定状態を変更できない。保存中・読込中の別操作は拒否。書込成功後だけ状態を確定し、例外時は以前の文書を維持する。人物削除は割当記念日も同じ文書で削除し、冠婚葬祭メモの `personId` 参照は解除して記録を残す。

バックアップは通知OFFで出力・読込。追加時はID衝突を再採番して人物参照も追従し、現在の通知設定は維持する。置換では通知OFFへ戻る。通知の同期はOS操作全体（権限取得を含む）を直列化し、古いONが新しいOFFより後に反映されない。

生成イベントは永続化しない。`precision: exact | approximate | year` と任意のISO日付を持つ。approximateの日付は表示・年判定だけに使い、通知・ICSへ渡さない。通知は個人名・記念日名を含めない。ICSは発生年付きの安定UIDを持ち、日付確定イベント1回分の終日予定として出力する。

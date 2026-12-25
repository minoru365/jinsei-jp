# TestFlight提出 — 1.4.0（16）

2026-12-25。1.4.0（15）の実機画面フィードバックを受けて、下部タブバーのセーフエリア修正・ホーム整理・設定の配色選択（`d5305e7`）をコミットし、利用者の明示指示によりiOSのEASビルドとTestFlight提出を実行。push・App Store審査提出・一般公開は対象外。author: antigravity

- 対象内容：
  - 下部タブバーの下セーフエリア対応（画面最下端の背景色帯を解消）と下部シートの下余白調整。
  - ホームの「年の見通し」見出し行を削除し、別年表示時のみ年選択のすぐ下に「今年に戻る」を配置。
  - 設定に「表示」カードを追加（明るさ：端末に合わせる／ライト／ダーク、色合い：抹茶／石／シンプル／ブラウン／バター。家族データとは別キー `jinsei_appearance` に保存し、全5テーマ×明暗で丸型ボタンとWCAG AAコントラスト5.5:1以上を確認）。
- 事前確認：型検査（0エラー）、自動テスト51件、依存整合、iOS向けHermes書き出し、ブラウザ25シナリオ＋iPhone下部セーフエリア（34pt）再現・全5テーマ×明暗の目視確認、コミットメール（GitHub noreply）、秘密情報・個人情報の非混入を確認。リモート採番は15から16へ自動加算。
- [iOSビルド](https://expo.dev/accounts/minoru365/projects/jinsei-jp/builds/34650583-9c9e-4721-a963-76af883a9d32) はFINISHED。`eas build:view` および `eas build:version:get` の読み戻しで `1.4.0 (16)`、SDK 58.0.0、STORE配布用IPA、プロジェクト `jinsei-jp`、コミット `d5305e7` の一致を確認し、このビルドIDを指定した。
- [TestFlight提出](https://expo.dev/accounts/minoru365/projects/jinsei-jp/submissions/b6b2ecf4-424c-4e8e-9733-291a762b0c1d) はアップロード完了（既存ASC ID `6761658727`）。Apple側の処理完了・TestFlight利用可能通知・実機確認は未確認。
- 実機で確認する項目：最下部のタブバーとホームインジケータ周りの収まり、設定の「表示」（明暗3種・色合い5テーマの切替、ステータスバー文字色、再起動後の保持）、ホームの別年移動と「今年に戻る」、絞り込み・通知・カレンダー追加・知恵袋リンク・VoiceOver。

## 旧版のTestFlight提出 — 1.4.0（15）

2026-12-25。利用者の明示指示により、`003-simple-family-milestones` ブランチのアプリ・仕様変更（`4e9c3a0`）をコミットし、iOSのEASビルドとTestFlight提出を実行。push・App Store審査提出・一般公開は対象外。author: antigravity

- 対象内容：季節の風景・年/日付リール・カレンダー連携・画面移動と言葉の統一・冠婚葬祭（故人・法事・結婚周年）・年の見通し絞り込み・知恵袋タブ（ご祝儀・香典の記録は廃止済み、体験版 `1e7c49c4` 承認済み）。
- 事前確認：型検査（0エラー）、自動テスト49件（product+device 42・ios-config 1・dependencies 4・landscape 2）、`expo install --check`、iOS向けHermes書き出し、コミットメール（GitHub noreply）、秘密情報・個人情報の非混入を確認。リモート採番は14から15へ自動加算。
- [iOSビルド](https://expo.dev/accounts/minoru365/projects/jinsei-jp/builds/7e5e4902-9981-4f34-ba6f-d7b057983cb2) はFINISHED。`eas build:view` および `eas build:version:get` の読み戻しで `1.4.0 (15)`、SDK 58.0.0、STORE配布用IPA、プロジェクト `jinsei-jp`、コミット `4e9c3a0` の一致を確認し、このビルドIDを指定した。
- [TestFlight提出](https://expo.dev/accounts/minoru365/projects/jinsei-jp/submissions/8463d390-aa9b-4249-9162-efdd94f95ebd) はアップロード完了（既存ASC ID `6761658727`）。Apple側の処理完了・TestFlight利用可能通知・端末へのインストールと実機確認は未確認。
- 実機で確認する項目：絞り込みの選択画面の開け閉め、通知とカレンダーへの追加（iPhoneカレンダー／Googleカレンダー）、知恵袋の確認元リンク、文字拡大とVoiceOver、旧版からのデータ引き継ぎ（旧試作版に記録があった場合の挙動を含む）。

## 旧版のTestFlight提出 — 1.4.0（14）

2026-12-24。iOSのEASビルドとTestFlight提出を利用者が承認。App Store審査提出・一般公開は対象外。author: codex

- ホーム第3版の承認後に表示バージョンを1.4.0へ更新。版番号を除くレビュー対象のハッシュは一致。既存のproduction設定でリモート採番が13から14に進んだ。
- [iOSビルド](https://expo.dev/accounts/minoru365/projects/jinsei-jp/builds/8def6c58-67d1-4108-b1c7-44b387a3641c) はFINISHED。SDK 58、ストア配布用IPA、プロジェクトと版を確認し、このビルドIDを指定した。
- [TestFlight提出](https://expo.dev/accounts/minoru365/projects/jinsei-jp/submissions/62c3a642-b901-4c5a-b440-c1bdc17422ed) はFINISHED。既存のApp Store Connectアプリにアップロード済み。Apple側の処理・端末への配信と実機確認は別に扱う。
- 型検査と自動テスト30件が合格。EASのExpo Doctorは19/20で、旧形式のsplash設定がスキーマ不適合。ビルド環境でsharp-cliの導入に失敗したがIPA生成は成功。次回は起動画面の設定移行を検討する。
- AppleのTestFlight通知で人生.jp 1.4.0（14）がiOS 16.4以降でテスト可能になったことを確認。端末へのインストールと実機操作は未確認。
- 実機では起動画面、ヘッダーなしのホーム、文字拡大とVoiceOver、旧版から更新した架空データ、通知、バックアップの復元を確認する。詳細は[sdk58.md](sdk58.md)。

## 旧版のTestFlight提出 — 1.3.0

2026-10-25。ユーザーから「testflight提出進めて」と明示承認を受領。今回のiOS productionビルドとTestFlight uploadを実行する。App Store審査提出・一般公開は対象外。

## 提出前の状態・操作チェック

|段階|許可・評価|失敗時の扱い|
|---|---|---|
|準備|既存最新は1.2.1 (11)、対象ASC ID 6761658727、bundle jp.jinsei.app、EAS project 03d1a084-12b3-4945-9929-00a45991f289|別アプリ・古いビルドは送信しない|
|版設定|app.jsonを1.3.0へ更新。build numberはremote autoIncrement|閉じたrelease trainの1.2.0/1.2.1を再利用しない|
|検証|既存の29テスト・型チェック・iOS exportは成功済み。版設定後はconfigのversion/app identityを検証|無関係な依存・SDK更新はしない|
|EAS build|現在の作業ツリーをproductionプロファイルで送る。Node 22.23.4、既存の署名を使う|ビルドIDを記録。失敗で即座に別のビルドを重複起動しない|
|EAS submit|今回のビルドをproduction submitプロファイルのASC IDへ送る|アップロード成功・Apple処理完了・実機検証を区別する|
|人間レビュー|TestFlightで更新・SE拡大表示・通知・共有・復元を確認|未確認項目は完了扱いにせず、ストア公開前の条件とする|

## 資産・資格情報

既存のicon/splash/署名・保存済みApp Store Connect API資格情報を使用。秘密鍵・パスワード・トークンをファイルや会話に出力しない。デバイス上の名前・生年月日は取得しない。配布ビルドへプレビューの架空データ・ブラウザ用スタブは含めない（プレビューはRepo外）。

## TestFlightの確認メモ

ホーム・年表・メンバー編集を刷新。記念日、ローカル通知、カレンダー共有、JSONバックアップ/復元を追加。iPhone SEの画面表示拡大と大きい文字で確認してください。旧版から更新後の既存メンバー保持、編集保存・再起動、通知の許可/拒否、共有と復元を重点確認してください。保存後の新形式は旧版では読めないため、旧ビルドへの切り戻しは行わないでください。

## 結果

- ビルドを開始：1.3.0 (12)。https://expo.dev/accounts/minoru365/projects/jinsei-jp/builds/103c8427-dbdd-4d48-8956-97e776e96156
- `--what-to-test` によるテスト説明の自動設定はEnterpriseプラン限定とのAPIエラー。auto-submitの予約だけが失敗したため、同じビルドの完成後に説明自動設定を省いてID指定で提出する。重複ビルドは起動しない。
- 既存署名情報を利用。non-interactiveのためAppleサーバーでの証明書・profile再検証はスキップされた。Expo Goの開発設定に関するCLI注意も出たが、選択はSTORE / production。
- ソースはローカル作業ツリーの変更を含めたEASアーカイブ。Git HEADは41be483。今回はユーザーのTestFlight提出指示に必要なビルド・uploadのみ実行し、Git commit/pushは行っていない。

## 署名エラー後の限定修正計画

12はXcodeで署名エラー：既存profileにPush Notifications capability / aps-environmentがない。アプリはローカル通知だけを使うため、不要なAPNs設定を生成する明示プラグインを外す。ExpoNotificationsの依存・native autolinking・SchedulerModule・権限取得と予約処理は維持する。Apple側のcapability・証明書・profileは変更しない。

修正の受け入れ条件：生成iOS entitlementsにaps-environmentなし、remote-notification background modeなし、SchedulerModuleがnative module定義に残ること。introspectionテスト・既存29テスト・型チェックで確認後、通常のbuildで新番号を割り当てる。失敗した12の再提出は行わない。

単に明示プラグインを外してもExpo SDK54のlegacy auto-pluginがAPNs entitlementを生成することをintrospectionテストで検出。範囲を `plugins/withLocalNotifications.js` と対応テストに限定し、公式プラグインによる設定を維持した後でiOSのaps-environmentだけ除く。Androidの公式設定やnative autolinkingは維持する。

根拠（2026-10-25確認）：[Appleのローカル通知](https://developer.apple.com/documentation/usernotifications/scheduling-a-notification-locally-from-your-app)、[APNs環境entitlement](https://developer.apple.com/documentation/bundleresources/entitlements/aps-environment)。SDK54対応expo-notificationsの同梱pluginとnative SchedulerModuleも確認した。

検証：Expo modの逆順実行に合わせてcleanupを先に登録し、公式設定適用後にAPNs entitlementだけ取り除く。`test:ios-config` PASS（entitlements / background mode / SchedulerModule / PermissionsModule）、既存29テストPASS、型チェック・diff check PASS。依存変更・Appleアカウント側の署名変更なし。

## 修正版ビルドと提出予約

- 1.3.0 (13)：https://expo.dev/accounts/minoru365/projects/jinsei-jp/builds/55481e23-6d9a-4395-ae52-31017cd410f5
- 提出予約成功：https://expo.dev/accounts/minoru365/projects/jinsei-jp/submissions/3f2eb5a7-ce70-4b1d-bcb5-7f29f42ea081
- TestFlightのテスト説明自動設定は省略。上の確認メモは実機レビュー用として残す。
- build / submitの最終状態はともにFINISHED、errorなし。対象アプリのASC ID 6761658727も照合した。
- App Store Connectへのアップロード完了を確認。Apple側の処理完了・TestFlight利用可能は未確認。2026-10-25時点の当該1.3.0通知メール検索にはまだ結果なし。
- 1.3.0 (12)は署名エラーで未提出、修正版1.3.0 (13)だけが正常アップロードされた。
- 今回の追加検証は既存29テスト＋iOS設定introspection 1件の計30件、型チェックPASS。

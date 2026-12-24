# Expo SDK 58 と Astryx の移行確認

対象は Expo 55 → 56 → 57 → 58、各SDKに対応するReact NativeとReact、Astryxのテーマ連携とExpoプラグイン。承認済みの画面、アプリID、保存キー、データ形式、通知条件を維持する。配布、署名、データ移行、任意のAstryx端末機能の有効化は対象外。

| 操作 | 保持する条件 | 自動確認 |
| --- | --- | --- |
| 起動・再読込 | 旧配列と現行形式を読める。起動だけでは書かない。読込失敗時は保存を拒否 | product.test.cjs |
| 編集・復元 | 検証と確認後の書込み成功時だけ確定。失敗時は元データを保持し、再試行できる | product.test.cjs、device.test.cjs |
| 通知の更新 | 直列化を維持。OFF・権限失効で解除し、部分失敗時は再試行で再構築。リモート通知は使わない | device.test.cjs、ios-local-notifications.test.cjs |
| 共有・ファイル選択 | 取消時は復元しない。共有後に一時ファイルを片付ける | device.test.cjs |
| 画面・依存 | 明暗と文字拡大、画像密度、ルート引数の互換性を維持 | 型検査、security-dependencies.test.cjs、iOS書き出し、架空データの画面検証 |

各SDKで型検査と既存テストを行う。最終版では依存の整合性と生成されるネイティブ設定も確認する。

配布前に人が確認する項目

- 生成されたiOSの権限、プライバシー申告、署名設定をレビューする。
- 架空データのある旧版から実機更新し、人物・記念日・通知設定が維持されること、編集後に再起動しても残ることを確認する。
- 通知の許可・拒否・OFF、JSON書き出しと復元取消・追加、カレンダー共有を確認する。
- 実機で明暗、文字拡大、VoiceOver、日付選択、キーボード表示中の保存を確認する。

## 2026-12-24 ローカル結果

- Expo 55.0.32、56.0.24、57.0.34 を経て58.1.5へ更新。React Native 0.88.2、React 19.3.0、TypeScript 6.0.3。AsyncStorageは2.2.0を維持。SDK 54専用のMetro・PostCSS・Router固定は解除し、Metro 0.88.2、PostCSS 8.5.35をロック。Routerの引数テストは実装の stringifySearchParams を使用。
- Astryx本体とExpoプラグインは両方とも 0.7.35-canary.g9f5316e に固定。AstryxProvider と useAstryx で Matcha を適用し、既存のナビゲーションと操作部品を維持。
- 型検査、Expo依存チェック、30件のテスト、iOS Hermes出力が成功。隔離先で npm ci --offline --ignore-scripts 後も30件成功。npm ls --all の厳密な検査ではWeb・ドロワー用の react-dom、react-native-gesture-handler、react-native-reanimated に未充足peerが残る。
- Windowsでは通常のiOS prebuild は対象外。隔離したSDK 58公式テンプレートでExpoのテンプレート展開・設定処理を個別に実行。iOS 16.4、既存ID、AppDelegateへの連携、空の追加機能、APNsなしを確認。iOS自動リンクでAstryxPlatform.podspecを検出。Xcodeコンパイル、署名、端末検証は未実施。
- 架空データによるブラウザ表示比較は従来のReact 19.1 + React Native WebとネイティブAPIの代替実装を使用。15画面中14画面は画像一致。残りのホームでは山並みの描画範囲のみに差分。React 19.3とネイティブ実装の動作確認は実機レビューに残す。

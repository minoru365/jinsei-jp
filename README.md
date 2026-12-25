# 人生.jp

<img src="assets/images/logo.png" width="120" alt="人生.jp ロゴ" />

家族の生年月日や命日から、誕生日・学校行事・成人・厄年・長寿・結婚記念日・法事（年忌法要）を一覧と年表で確認できる iOS アプリです。

## 主な機能（v1.4.0）

- **ホーム**：季節と時間帯で変わる風景つきの「次の節目」、1年間／3年間／5年間の見通し、6分類（誕生日・記念日／子ども／学校／成人・節目／長寿／冠婚葬祭）の絞り込み
- **メンバー・一生の年表**：和暦・干支・星座・満年齢、生前行事（七五三・入学・成人・厄年・還暦〜百寿）および故人の法要（初七日・四十九日・初盆・一周忌〜五十回忌・祥月命日）を自動計算
- **追加**：メンバー、亡くなった方の命日、結婚記念日（銀婚式・金婚式などの周年表示）、その他の記念日・予定を年・月・日リールで登録
- **知恵袋（11話題）**：お祝い・結婚・お通夜・お葬式・法事のマナー、亡くなった後の手続き、子ども・学校・年中行事・長寿と厄年・運転免許・年金の案内（公的制度は確認元リンクつき）
- **通知とカレンダー連携**：日付の確定した予定を当日／1週間前の午前9時にローカル通知（ロック画面に名前・予定名を出さない汎用文面）。選んだ予定だけ iPhone カレンダー／Google カレンダー／`.ics` ファイルで追加可能
- **表示設定とバックアップ**：明るさ3種（端末に合わせる／ライト／ダーク）× 5つの色合い（抹茶・石・シンプル・ブラウン・バター）、文字サイズ拡大対応、JSON バックアップの書き出し・復元
- **プライバシー**：アカウント登録なし・広告なし・完全端末内保存（詳細は [privacy-policy.md](privacy-policy.md)）

## 技術スタック

- Expo SDK 58 / React Native 0.88 / React 19 / TypeScript
- `@astryxdesign/react-native`（Matcha テーマベース＋トークン上書き）
- AsyncStorage（家族データと表示設定を分離保存）

## セットアップ・検証

```bash
npm install
npx expo start
```

型検査と自動テスト：

```bash
npx tsc --noEmit
npm run test:product
npm run test:ios-config
npm run test:dependencies
node --test scripts/landscape.test.cjs
```

## ビルド・配布（EAS）

```bash
eas build --platform ios --profile production
eas submit --platform ios --profile production --id <build-id>
```

## プロジェクト構成

```text
jinsei-jp/
├── app/
│   ├── _layout.tsx               # Expo Router / SafeAreaProvider
│   └── index.tsx                 # タブ・画面遷移・状態管理・表示設定
├── src/
│   ├── components/               # 共通UI・風景・リール・絞り込み・カレンダー追加
│   ├── screens/                  # ホーム・メンバー・年表・追加・知恵袋・詳細・設定
│   ├── services/
│   │   └── device.ts             # ローカル通知・カレンダー・ファイル共有/選択
│   └── utils/                    # 日付・和暦・行事・冠婚葬祭・知恵袋・保存・配色
├── plugins/
│   └── withLocalNotifications.js # ローカル通知専用設定（不要なAPNs権限を除外）
├── scripts/                      # 自動テスト一式
└── assets/                       # アイコン・スプラッシュ・季節の風景画像
```

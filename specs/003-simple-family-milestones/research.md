# 調査と採用方針

2026-10-25。視覚方針はThingsの余白・一覧の優先順位、TimeTreeの予定の整理と下部ナビを参考に、独自の落ち着いた緑・大きな見出し・日本語表示にした。第三者のアセットや画面をコピーしていない。

- Things: https://culturedcode.com/things/
- TimeTree: https://timetreeapp.com/intl/en/newsroom/2026-01-13/renewal-timetree-newsroom
- 学齢境界（文科省）: https://www.mext.go.jp/a_menu/shotou/shugaku/detail/1422233.htm
- 成年年齢（法務省）: https://www.moj.go.jp/MINJI/minji07_00238.html
- 免許受験資格の特例（警察庁）: https://www.npa.go.jp/bureau/traffic/jyuken_tokurei.html
- 選挙権と被選挙権（新潟県）: https://www.pref.niigata.lg.jp/site/senkyo/1198688431492.html
- 老齢年金（日本年金機構）: https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20150401-01.html
- 数え年・満年齢の慣習（明治神宮）: https://www.meijijingu.or.jp/faq/?ca=3

制度の説明は現在のものとして確認日を表示し、過去の年の権利や資格を推定しない。元コードの「原付50cc以下」の限定や「年齢だけで取得可能」の文言を整理した。行事は地域差のある目安として通知対象にしない。

ExpoのWebドキュメントでSDK54のURLがlatestへ転送されたため、実際のAPI契約はインストールしたSDK54対応版の型定義・実装で照合した。ネイティブ依存は `expo install` の互換バージョンのみ追加。ローカル通知だけを使用し、push token取得・登録、ネットワークAPIは呼ばない。

同梱expo-notificationsの自動トークン更新処理も確認した。登録済み情報がない場合は何もせず、本アプリはその登録を有効にするAPIを使用しない。

Spec Kitの任意コミットフックはgit-configでOFF。必須feature hookが既存の002仕様ディレクトリも数えた結果003を割り当てたため、仕様ディレクトリを003へ合わせた。commit・push・配布は行っていない。

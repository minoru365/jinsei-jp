export interface EventSource { title: string; url: string; note: string }
export const checkedOn = '2026-10-25';
export function eventSource(label: string): EventSource | null {
  if (/七五三/.test(label)) return { title: '明治神宮・人生儀礼のQ&A', url: 'https://www.meijijingu.or.jp/faq/?ca=3', note: '数え年・満年齢いずれで祝うかは地域やご家庭により異なります。このアプリは満年齢で迎える11月を基準に年を表示します。' };
  if (/学校|高校|大学|入園/.test(label)) return { title: '文部科学省・学年の区切り', url: 'https://www.mext.go.jp/a_menu/shotou/shugaku/detail/1422233.htm', note: '4月2日〜翌年4月1日生まれを同じ学年として計算。入園や進学・卒業は一般的な年の目安で、実際の進路・式典日とは異なります。' };
  if (/免許/.test(label)) return { title: '警察庁・受験資格の特例', url: 'https://www.npa.go.jp/bureau/traffic/jyuken_tokurei.html', note: '年齢だけで取得・受験できるとは限りません。免許歴・教習・特例などの条件があります。現在の制度の説明で、過去年の適用可否を表すものではありません。' };
  if (/成年|二十歳/.test(label)) return { title: '法務省・成年年齢のQ&A', url: 'https://www.moj.go.jp/MINJI/minji07_00238.html', note: '2022年4月から成年年齢は18歳。過去の年は当時の制度と異なる場合があります。二十歳の式典の対象・日程は自治体へ確認してください。' };
  if (/選挙/.test(label)) return { title: '新潟県・選挙権と被選挙権', url: 'https://www.pref.niigata.lg.jp/site/senkyo/1198688431492.html', note: '年齢だけでなく日本国籍、住所、選挙の種類などの要件があります。現在の制度の説明で、過去の選挙権等を判定するものではありません。' };
  if (/年金/.test(label)) return { title: '日本年金機構・老齢年金', url: 'https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/jukyu-yoken/20150401-01.html', note: '原則65歳、受給資格期間10年以上などの条件があります。繰上げ・繰下げ、加入記録等により異なります。' };
  return null;
}

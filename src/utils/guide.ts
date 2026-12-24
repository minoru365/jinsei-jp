import type { CeremonyType } from './model';
import type { YearlyEventItem } from './yearlyEvents';
import { ceremonyGuide, GUIDE_NOTE, GuideSection } from './ceremonyGuide';
import { guideCategoryForEvent } from './ceremonies';

type LifeTopic = 'afterDeath' | 'baby' | 'school' | 'seasons' | 'longevity' | 'driving' | 'pension';
/** 知恵袋の話題。保存データの型である CeremonyType は広げない。 */
export type GuideTopic = CeremonyType | LifeTopic;
export interface GuideLink { title: string; url: string }
export interface GuideContent { title: string; subtitle: string; note: string; sections: GuideSection[]; links?: GuideLink[] }

/** links の内容を確かめた日。文を変えるときは specs/003-simple-family-milestones/ceremonies.md の「知恵袋の文章の確認」も更新する。 */
export const guideCheckedOn = '2026-12-25';

const CUSTOM_NOTE = '一般的な時期です。地域やご家庭の習わしを優先してください。';
const RULE_NOTE = '制度は変わることがあります。手続きの前に、窓口や確認元で最新の案内を確かめてください。';

const LIFE: Record<LifeTopic, GuideContent> = {
  afterDeath: {
    title: '亡くなった後の手続き', subtitle: '死亡届、年金、相続の期限', note: RULE_NOTE,
    sections: [
      { heading: 'はじめにすること', items: [
        '死亡届：亡くなったことを知った日を含めて7日以内に、市区町村へ出します。',
        '年金：受け取っていた方が亡くなったら、早めに年金事務所へ連絡します。マイナンバーが年金機構に登録されていれば、年金の死亡届は原則いりません。',
        'まだ受け取っていない年金は、ご遺族が請求できる場合があります。',
      ] },
      { heading: '相続の期限', items: [
        '相続放棄：自分が相続人になったことを知った時から3か月以内に、家庭裁判所へ。',
        '亡くなった方の所得税の申告：相続の開始を知った日の翌日から4か月以内に、税務署へ。必要な方だけです。',
        '相続税の申告：相続の開始を知った日の翌日から10か月以内に、税務署へ。必要な方だけです。',
        '土地や家の名義変更（相続登記）：相続で取得したことを知った日から3年以内に、法務局へ。',
        '2024年4月より前に相続した土地や家も対象です。その多くは2027年3月31日が期限です。',
      ] },
    ],
    links: [
      { title: '横浜市・死亡届', url: 'https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/todokede/koseki-juminhyo/todokede-touroku/koseki/shiboutodoke.html' },
      { title: '日本年金機構・年金を受けている方が亡くなったとき', url: 'https://www.nenkin.go.jp/service/jukyu/tetsuduki/kyotsu/jukyu/20140731-01.html' },
      { title: '裁判所・相続の放棄', url: 'https://www.courts.go.jp/saiban/syurui/syurui_kazi/kazi_06_13/index.html' },
      { title: '国税庁・亡くなった方の確定申告', url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2022.htm' },
      { title: '国税庁・相続税の申告', url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/sozoku/4205.htm' },
      { title: '法務省・相続登記のQ&A', url: 'https://www.moj.go.jp/MINJI/minji05_00565.html' },
    ],
  },
  baby: {
    title: '子どもの行事と手続き', subtitle: 'お宮参り、七五三、出生届など', note: RULE_NOTE,
    sections: [
      { heading: 'お祝いの時期', items: [
        'お七夜：生まれた日を1日目として7日目。名前をお披露目します。',
        'お宮参り：生後1か月ごろ。赤ちゃんの体調と天気を優先します。',
        'お食い初め：生後100日から120日ごろ。',
        '初節句：女の子は3月3日、男の子は5月5日。生まれてすぐのときは、翌年に祝うこともあります。',
        '七五三：11月15日ごろ。3歳、男の子は5歳、女の子は7歳。満年齢でも数え年でもかまいません。',
      ] },
      { heading: '届け出', items: [
        '出生届：生まれた日を含めて14日以内に、市区町村へ出します。',
        '児童手当：生まれた日の翌日から15日以内に、住んでいる市区町村へ申請します。公務員は勤務先へ申請します。遅れると、受け取れない月が出ることがあります。',
        'ほかの市区町村へ引っ越すとき：転出予定日の翌日から15日以内に、引っ越し先の市区町村へ申請します。',
      ] },
      { heading: '健診', items: ['1歳6か月と3歳の健診は、市区町村が行います。ほかの時期の健診は、市区町村により違います。'] },
    ],
    links: [
      { title: '日進市・出生届などの期間', url: 'https://www.city.nisshin.lg.jp/department/fukushi/shimin/4/3/2/todokede/5349.html' },
      { title: 'こども家庭庁・児童手当', url: 'https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai' },
      { title: 'こども家庭庁・乳幼児健診', url: 'https://www.cfa.go.jp/policies/boshihoken/nyuyojikenshin' },
    ],
  },
  school: {
    title: '学校', subtitle: '入学の年、入学前の健診、費用の援助', note: RULE_NOTE,
    sections: [
      { heading: '小学校に入る年', items: [
        '満6歳になった後の4月に入学します。',
        '4月2日から翌年4月1日までに生まれた子が、同じ学年です。4月1日生まれは、早いほうの学年に入ります。',
      ] },
      { heading: '入学の前', items: [
        '健診：前の年の秋ごろに行う市区町村が多いです。',
        '入学の通知：1月ごろに届くことが多いです。届かないときや引っ越すときは、教育委員会に相談します。',
      ] },
      { heading: '費用の援助', items: [
        '就学援助：小中学校の学用品費などを、市区町村が援助する制度です。対象や申し込み方は、市区町村により違います。',
      ] },
    ],
    links: [
      { title: '文部科学省・学年の区切り', url: 'https://www.mext.go.jp/a_menu/shotou/shugaku/detail/1422233.htm' },
      { title: '横手市・入学前の健診と通知の例', url: 'https://www.city.yokote.lg.jp/1001344/1004931/1005125.html' },
      { title: '文部科学省・就学援助', url: 'https://www.mext.go.jp/a_menu/shotou/career/05010502/017.htm' },
    ],
  },
  seasons: {
    title: '年中行事', subtitle: '正月、節分、お彼岸、お盆など', note: CUSTOM_NOTE,
    sections: [
      { heading: '冬から春', items: [
        '正月飾り：1月7日ごろまで。15日ごろまで飾る地域もあります。',
        '七草がゆ：1月7日',
        '鏡開き：1月11日ごろ',
        '節分：2月3日ごろ。立春の前の日なので、2月2日の年もあります。',
        '桃の節句：3月3日',
        '春のお彼岸：春分の日をはさむ7日間',
      ] },
      { heading: '夏から冬', items: [
        '端午の節句：5月5日',
        '七夕：7月7日。8月に行う地域もあります。',
        'お盆：8月13日から16日ごろ。7月の地域もあります。',
        '秋のお彼岸：秋分の日をはさむ7日間',
        '十五夜：9月はじめから10月はじめごろ。年によって日が変わります。',
        '冬至：12月22日ごろ',
      ] },
      { heading: '季節の贈り物', items: [
        'お中元：7月はじめから15日ごろ。8月15日ごろまでの地域もあります。',
        'お歳暮：12月はじめから20日ごろ',
      ] },
    ],
    links: [{ title: '国立天文台・春分の日と秋分の日', url: 'https://www.nao.ac.jp/faq/a0301.html' }],
  },
  longevity: {
    title: '長寿のお祝いと厄年', subtitle: '還暦から百寿、厄年の年齢', note: CUSTOM_NOTE,
    sections: [
      { heading: '長寿のお祝い', items: [
        '60歳 還暦、70歳 古希、77歳 喜寿',
        '80歳 傘寿、88歳 米寿、90歳 卒寿',
        '99歳 白寿、100歳 百寿、108歳 茶寿、111歳 皇寿',
        'このアプリの年表は満年齢で並べています。古希からは、もともと数え年の祝いなので、1年早く祝うご家庭もあります。',
      ] },
      { heading: '厄年（数え年）', items: [
        '男性の本厄：25歳、42歳、61歳',
        '女性の本厄：19歳、33歳、37歳',
        '前の年が前厄、次の年が後厄です。男性の42歳と女性の33歳は大厄といわれます。',
        '数え年は、生まれた年を1歳として、1月1日に1つ増える数え方です。',
      ] },
    ],
  },
  driving: {
    title: '運転免許', subtitle: '更新の時期、70歳からの講習、返納', note: RULE_NOTE,
    sections: [
      { heading: '更新の時期', items: [
        '更新する年の、誕生日の1か月前から1か月後までです。',
        'マイナ免許証は、カードの期限と免許の期限が別です。両方を確かめます。',
      ] },
      { heading: '70歳からの更新', items: [
        '更新期間が終わる日の年齢で決まります。',
        '70歳から74歳：高齢者講習を受けます。',
        '75歳以上：認知機能検査と高齢者講習を受けます。普通自動車を運転できる免許で、過去3年間に一定の違反があった方は、運転技能検査に合格する必要もあります。',
        '講習と検査は、更新期間が終わる日の6か月前から受けられます。早めの予約が安心です。',
      ] },
      { heading: '免許の返納', items: [
        '運転をやめるときは、免許を自分から返すことができます。',
        '返納した方や更新せずに失効した方は、5年以内なら運転経歴証明書を申請できます。条件は都道府県の警察に確かめます。',
      ] },
    ],
    links: [
      { title: '警視庁・免許の更新', url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/koshin/koshin02.html' },
      { title: '警視庁・マイナ免許証', url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/oshirase/individual_number.html' },
      { title: '警視庁・70歳から74歳の更新', url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshu/koshu/under74.html' },
      { title: '警視庁・75歳以上の更新', url: 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshu/koshu/over75.html' },
      { title: '警察庁・免許の返納', url: 'https://www.npa.go.jp/policies/application/license_renewal/jishuhennou.html' },
    ],
  },
  pension: {
    title: '年金', subtitle: '受け取り始める時期', note: RULE_NOTE,
    sections: [
      { heading: '老齢年金を受け取る時期', items: [
        '原則は65歳からです。保険料を納めた期間などが、合わせて10年以上必要です。',
        '早く受け取る（繰上げ）：60歳から65歳になるまでの間に始められます。年金額は減り、一生そのままです。請求した後は取り消せません。',
        '遅く受け取る（繰下げ）：66歳から75歳までの間に始められます。年金額は増えます。1952年4月1日以前に生まれた方などは、70歳までです。',
        '受け取るには、請求の手続きが必要です。',
      ] },
    ],
    links: [
      { title: '日本年金機構・繰上げ', url: 'https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/kuriage-kurisage/20140421-01.html' },
      { title: '日本年金機構・繰下げ', url: 'https://www.nenkin.go.jp/service/jukyu/seido/roureinenkin/kuriage-kurisage/20140421-02.html' },
    ],
  },
};

export const GUIDE_GROUPS: ReadonlyArray<{ heading: string; topics: GuideTopic[] }> = [
  { heading: '冠婚葬祭', topics: ['celebration', 'wedding', 'funeral', 'memorial', 'afterDeath'] },
  { heading: '子ども・学校', topics: ['baby', 'school'] },
  { heading: 'くらし', topics: ['seasons', 'longevity', 'driving', 'pension'] },
];

const isLifeTopic = (topic: GuideTopic): topic is LifeTopic => topic in LIFE;

export function guideContent(topic: GuideTopic): GuideContent {
  return isLifeTopic(topic) ? LIFE[topic] : { ...ceremonyGuide(topic), note: GUIDE_NOTE };
}

/** 本文の題と、行事の詳細から進むボタンの名前。 */
export function guideTitle(topic: GuideTopic): string {
  return isLifeTopic(topic) ? LIFE[topic].title : `${ceremonyGuide(topic).title}のマナー`;
}

export function guideTopicsForEvent(event: YearlyEventItem): GuideTopic[] {
  const topics: GuideTopic[] = [];
  if (event.kind === 'lifeEvent') {
    if (event.filter === 'kids') topics.push('baby');
    if (event.filter === 'school') topics.push('school');
    if (event.filter === 'longevity' || /厄年/.test(event.label)) topics.push('longevity');
    if (/免許/.test(event.label)) topics.push('driving');
    if (/年金/.test(event.label)) topics.push('pension');
  }
  const manners = guideCategoryForEvent(event);
  if (manners) topics.push(manners);
  if (event.kind === 'memorial' && /ご逝去|初七日|四十九日|百箇日/.test(event.label)) topics.push('afterDeath');
  return topics;
}

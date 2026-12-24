import React from 'react';
import { Page, Title } from '../components/Design';
import { MenuRow } from '../components/MenuRow';

export default function AddMenuScreen({ onPerson, onDeceased, onWedding, onAnniversary }: {
  onPerson: () => void; onDeceased: () => void; onWedding: () => void; onAnniversary: () => void;
}) {
  return <Page>
    <Title>何を追加しますか？</Title>
    <MenuRow title="メンバー" sub="誕生日や学校などの節目" onPress={onPerson} />
    <MenuRow title="亡くなった方の命日" sub="四十九日や一周忌などの法事" onPress={onDeceased} />
    <MenuRow title="結婚記念日" sub="銀婚式や金婚式など" onPress={onWedding} />
    <MenuRow title="そのほかの記念日・予定" sub="法事の日取り、お祝い、発表会など" onPress={onAnniversary} />
  </Page>;
}

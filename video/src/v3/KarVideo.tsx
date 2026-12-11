import React from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {TransitionSeries} from '@remotion/transitions';
import {fontsLoaded} from '../fonts';
import {C} from '../v2/kit';
import {Ledger, Row} from './Ledger';
import {Sweep} from './parts';
import {Common, Converge, Intro, Outro, Profit, Summary} from './scenes';
import {cues} from './timing';

const yol1: Row[] = [
  {op: '', label: 'Sözleşme', value: 46500},
  {op: '−', label: 'Yapılan tahsilat', value: 31770},
  {op: '=', label: 'Yapılacak tahsilat', value: 14730},
  {op: '−', label: 'Malzeme harcaması – Severstal', value: 8710},
  {op: '−', label: 'Malzeme harcaması – ESTA', value: 380},
  {op: '=', label: 'Net tahsilat', value: 5640},
];

const yol2: Row[] = [
  {op: '', label: 'Sözleşme', value: 46500},
  {op: '−', label: 'Yapılan KC', value: 22566},
  {op: '=', label: 'Kalan KC', value: 23934},
  {op: '−', label: 'Malzeme harcaması – Severstal', value: 8710},
  {op: '−', label: 'Malzeme harcaması – ESTA', value: 380},
  {op: '−', label: 'Avans borcu', value: 10345},
  {op: '+', label: 'İçeride tutulan garanti kesintisi', value: 1141},
  {op: '=', label: 'Net tahsilat', value: 5640},
];

export const C3 = {
  intro: cues('intro', 50, 14, 50),
  yol1: cues('yol1', 14, 14, 60),
  yol2: cues('yol2', 14, 14, 60),
  birlesme: cues('birlesme', 12, 16, 70, {1: 24, 2: 30, 3: 30}),
  ortak: cues('ortak', 20, 16, 70),
  kar: cues('kar', 24, 20, 60),
  ozet: cues('ozet', 110, 0, 300),
  outro: 120,
};
const SWEEP = 24;
export const totalKar = C3.intro.total + C3.yol1.total + C3.yol2.total + C3.birlesme.total + C3.ortak.total + C3.kar.total + C3.ozet.total + C3.outro;

const waitForFonts = () => {
  const handle = delayRender('Fontlar yükleniyor');
  fontsLoaded.then(() => continueRender(handle));
};

export const KarVideo: React.FC = () => {
  React.useState(waitForFonts);
  const seq = (name: string, dur: number, node: React.ReactNode) => (
    <TransitionSeries.Sequence key={name} name={name} durationInFrames={dur}>
      {node}
    </TransitionSeries.Sequence>
  );
  const sweep = (k: string) => (
    <TransitionSeries.Overlay key={`o-${k}`} durationInFrames={SWEEP}>
      <Sweep dur={SWEEP} />
    </TransitionSeries.Overlay>
  );
  return (
    <AbsoluteFill lang="tr" style={{backgroundColor: C.bg}}>
      <TransitionSeries>
        {seq('Açılış', C3.intro.total, <Intro c={C3.intro} />)}
        {sweep('1')}
        {seq('1. yol', C3.yol1.total, <Ledger scene="yol1" num="1" title="Tahsilata göre" rows={yol1} c={C3.yol1} />)}
        {sweep('2')}
        {seq('2. yol', C3.yol2.total, <Ledger scene="yol2" num="2" title="Hakedişe (KC) göre" rows={yol2} c={C3.yol2} />)}
        {sweep('3')}
        {seq('Birleşme', C3.birlesme.total, <Converge c={C3.birlesme} />)}
        {sweep('4')}
        {seq('Ortak kısım', C3.ortak.total, <Common c={C3.ortak} />)}
        {sweep('5')}
        {seq('Kâr', C3.kar.total, <Profit c={C3.kar} />)}
        {sweep('6')}
        {seq('Özet', C3.ozet.total, <Summary c={C3.ozet} yol1={yol1} yol2={yol2} />)}
        {sweep('7')}
        {seq('Kapanış', C3.outro, <Outro />)}
      </TransitionSeries>
    </AbsoluteFill>
  );
};

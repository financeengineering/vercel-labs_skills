import React from 'react';
import {AbsoluteFill, Html5Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, fmt, ip} from '../v2/kit';
import {SceneKey} from './timing';
import timing from './timing.json';

export const n0 = (v: number) => fmt(v, 0);

/** Sahnenin seslendirme satırlarını kendi cue karelerine yerleştirir. */
export const Voice: React.FC<{scene: SceneKey; starts: number[]}> = ({scene, starts}) => (
  <>
    {timing.scenes[scene].map((_, i) => (
      <Sequence key={i} from={starts[i]} layout="none" name={`ses ${scene}-${i}`}>
        <Html5Audio src={staticFile(`ses/${scene}-${i}.wav`)} />
      </Sequence>
    ))}
  </>
);

/** Sağ üst köşedeki küçük aslan kalkan. */
export const Watermark: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Img
      src={staticFile('logo-aslan.png')}
      style={{position: 'absolute', right: 70, top: 50, height: 92, opacity: 0.85 * ip(frame, [0, 20], [0, 1])}}
    />
  );
};

/** Belirli bir aralıkta görünür olan, yumuşak giren/çıkan kapsayıcı. */
export const Fade: React.FC<{from: number; to?: number; children: React.ReactNode; style?: React.CSSProperties; dy?: number}> = ({from, to = 1e9, children, style, dy = 30}) => {
  const frame = useCurrentFrame();
  const p = ip(frame, [from, from + 16], [0, 1]) * ip(frame, [to, to + 14], [1, 0]);
  return <div style={{position: 'absolute', opacity: p, translate: `0px ${(1 - p) * dy}px`, ...style}}>{children}</div>;
};

/** Sahne geçişlerinde ekranı çapraz kesen altın ışık bandı (v2 ile aynı). */
export const Sweep: React.FC<{dur: number}> = ({dur}) => {
  const frame = useCurrentFrame();
  const width = 1920;
  const x = ip(frame, [0, dur], [-width * 0.9, width * 1.3], (t) => t);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          top: -400,
          bottom: -400,
          left: x,
          width: width * 0.75,
          rotate: '18deg',
          background: `linear-gradient(90deg, transparent, rgba(201,168,106,0.0) 10%, ${C.bg} 35%, ${C.bg} 65%, rgba(201,168,106,0.0) 90%, transparent)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: -400,
          bottom: -400,
          left: x + width * 0.75 * 0.66,
          width: 18,
          rotate: '18deg',
          backgroundColor: C.gold,
          boxShadow: `0 0 60px 20px rgba(201,168,106,0.6)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Sayı sayacı (tam sayı, Türkçe binlik ayraçlı). */
export const Num: React.FC<{value: number; style?: React.CSSProperties; prefix?: string}> = ({value, style, prefix = ''}) => (
  <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>
    {prefix}
    {n0(Math.round(value))}
  </span>
);

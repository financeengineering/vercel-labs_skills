import React from 'react';
import {Circle} from '@remotion/rough-notation';
import {useCurrentFrame} from 'remotion';
import {Atmosphere, C, ip, Kicker, SplitText, Stage, useSpring} from '../v2/kit';
import {n0, Num, Voice, Watermark} from './parts';
import {Cues, SceneKey} from './timing';

export type Row = {op: '' | '−' | '+' | '='; label: string; value: number};

const L = 130;
const W = 1000;
const TOP = 268;
const RH = 70;
const BAR_X = 1280;
const BAR_W = 520;
const MAX = 46500;

/**
 * Bir hesap yolunu satır satır kuran sahne.
 * Sol: hesap kartı (her satır kendi seslendirme cümlesiyle gelir).
 * Sağ: "kalan" sayacı ve her kesintide kırmızı parçası kopup düşen bar.
 */
export const Ledger: React.FC<{scene: SceneKey; num: string; title: string; rows: Row[]; c: Cues}> = ({scene, num, title, rows, c}) => {
  const frame = useCurrentFrame();
  const rowStart = (i: number) => c.starts[i + 1];
  const last = rows.length - 1;

  // Her satırdan sonraki kalan tutar
  const levels: number[] = [];
  rows.forEach((r, i) => {
    const prev = i === 0 ? 0 : levels[i - 1];
    levels.push(r.op === '' ? r.value : r.op === '−' ? prev - r.value : r.op === '+' ? prev + r.value : prev);
  });
  let running = 0;
  rows.forEach((r, i) => {
    const prev = i === 0 ? 0 : levels[i - 1];
    running += (levels[i] - prev) * ip(frame, [rowStart(i) + 4, rowStart(i) + 30], [0, 1]);
  });

  const netOn = ip(frame, [rowStart(last), rowStart(last) + 18], [0, 1]);
  const cardIn = useSpring(2, 16);
  const scale = BAR_W / MAX;
  const panelH = TOP - 150 + rows.length * RH + 70;

  return (
    <Stage zoom={[1, 1.03]}>
      <Atmosphere intensity={0.5} />
      <Voice scene={scene} starts={c.starts} />
      <Watermark />

      {/* Kart */}
      <div
        style={{
          position: 'absolute',
          left: L - 40,
          top: 120,
          width: W + 80,
          height: panelH,
          borderRadius: 28,
          backgroundColor: 'rgba(42,38,39,0.72)',
          border: `2px solid rgba(201,168,106,0.25)`,
          opacity: cardIn,
          translate: `${(1 - cardIn) * -80}px 0px`,
        }}
      />
      <div style={{position: 'absolute', left: L, top: 150, display: 'flex', alignItems: 'center', gap: 24}}>
        <div
          style={{
            width: 74,
            height: 74,
            borderRadius: 37,
            backgroundColor: C.gold,
            color: C.bg,
            fontSize: 44,
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            scale: `${useSpring(c.starts[0], 9)}`,
          }}
        >
          {num}
        </div>
        <div style={{fontSize: 56, fontWeight: 900}}>
          <SplitText text={title} start={c.starts[0] + 2} stagger={1.2} />
        </div>
      </div>

      {rows.map((r, i) => {
        const s = rowStart(i);
        const p = ip(frame, [s, s + 16], [0, 1]);
        const y = TOP + i * RH + (i === last ? 26 : 0);
        const active = i === last ? 0 : ip(frame, [s, s + 8], [0, 1]) * ip(frame, [(c.starts[i + 2] ?? s + 60) - 4, (c.starts[i + 2] ?? s + 60) + 8], [1, 0]);
        const color = r.op === '−' ? C.red : r.op === '+' ? C.green : r.op === '=' ? C.text : C.text;
        const isNet = i === last;
        const isSub = r.op === '=' && !isNet;
        return (
          <React.Fragment key={i}>
            {isSub ? (
              <div style={{position: 'absolute', left: L, top: y - 4, height: 3, width: W * ip(frame, [s - 4, s + 14], [0, 1]), backgroundColor: C.steel, opacity: 0.6}} />
            ) : null}
            <div
              style={{
                position: 'absolute',
                left: L - 20,
                top: y,
                width: W + 40,
                height: isNet ? 92 : RH - 6,
                paddingLeft: 20,
                paddingRight: 20,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                borderRadius: 16,
                backgroundColor: isNet ? C.bg : `rgba(201,168,106,${0.16 * active})`,
                border: isNet ? `3px solid ${C.gold}` : 'none',
                boxShadow: isNet ? `0 0 ${50 * netOn}px rgba(201,168,106,0.55)` : 'none',
                opacity: p,
                translate: `${(1 - p) * -70}px 0px`,
              }}
            >
              <span style={{width: 56, fontSize: 44, fontWeight: 900, color: r.op === '=' ? C.gold : color}}>{r.op}</span>
              <span style={{flex: 1, fontSize: isNet ? 46 : 40, fontWeight: isNet || isSub ? 900 : 600, color: isNet ? C.gold : C.text}}>{r.label}</span>
              <Num value={ip(frame, [s, s + 26], [0, r.value])} style={{fontSize: isNet ? 58 : 46, fontWeight: 900, color: isNet ? C.gold : color}} />
            </div>
          </React.Fragment>
        );
      })}

      {/* Sağ: kalan sayacı */}
      <div style={{position: 'absolute', left: BAR_X, top: 300, width: BAR_W, opacity: ip(frame, [rowStart(0), rowStart(0) + 16], [0, 1])}}>
        <Kicker text="Kalan · milyon ₽" start={rowStart(0)} />
        <div style={{marginTop: 48}}>
          {netOn > 0 ? (
            <Circle progress={ip(frame, [rowStart(last) + 14, rowStart(last) + 44], [0, 1])} color={C.gold} strokeWidth={5} iterations={2} padding={{left: 28, right: 28, top: 10, bottom: 10}}>
              <Num value={running} style={{fontSize: 170, fontWeight: 900, letterSpacing: -4, color: C.gold, lineHeight: 1}} />
            </Circle>
          ) : (
            <Num value={running} style={{fontSize: 170, fontWeight: 900, letterSpacing: -4, color: C.text, lineHeight: 1}} />
          )}
        </div>
        {/* Bar */}
        <div style={{position: 'relative', marginTop: 46, width: BAR_W, height: 54}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 12, backgroundColor: C.panel}} />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              height: 54,
              width: Math.max(0, running) * scale,
              borderRadius: 12,
              backgroundColor: netOn > 0.5 ? C.gold : C.steel,
              boxShadow: netOn > 0.5 ? `0 0 40px ${C.gold}` : 'none',
            }}
          />
          {rows.map((r, i) => {
            if (r.op !== '−' && r.op !== '+') return null;
            const s = rowStart(i);
            const before = i === 0 ? 0 : levels[i - 1];
            const lo = Math.min(before, levels[i]);
            const w = Math.max(4, Math.abs(levels[i] - before) * scale);
            const fall = ip(frame, [s + 8, s + 40], [0, 1]);
            if (r.op === '−') {
              return (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    left: lo * scale,
                    top: fall * 260,
                    width: w,
                    height: 54,
                    borderRadius: 8,
                    backgroundColor: C.red,
                    rotate: `${fall * 14}deg`,
                    opacity: ip(frame, [s, s + 6], [0, 1]) * (1 - fall),
                    boxShadow: `0 0 24px ${C.red}`,
                  }}
                />
              );
            }
            const drop = ip(frame, [s, s + 24], [1, 0]);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: lo * scale,
                  top: -drop * 220,
                  width: w,
                  height: 54,
                  borderRadius: 8,
                  backgroundColor: C.green,
                  boxShadow: `0 0 24px ${C.green}`,
                  opacity: ip(frame, [s, s + 6], [0, 1]) * ip(frame, [s + 28, s + 40], [1, 0]),
                }}
              />
            );
          })}
        </div>
        {/* Son işlemin yükselen etiketi */}
        {rows.map((r, i) => {
          if (r.op !== '−' && r.op !== '+') return null;
          const s = rowStart(i);
          const p = ip(frame, [s + 4, s + 50], [0, 1]);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                right: 0,
                top: 330 - p * 30,
                fontSize: 52,
                fontWeight: 900,
                color: r.op === '−' ? C.red : C.green,
                opacity: frame < s ? 0 : Math.sin(Math.PI * p),
              }}
            >
              {r.op} {n0(r.value)}
            </div>
          );
        })}
        <div style={{marginTop: 110, fontSize: 30, color: C.muted, fontWeight: 600}}>46.500 = tam bar</div>
      </div>
    </Stage>
  );
};

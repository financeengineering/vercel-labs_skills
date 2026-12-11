import React from 'react';
import {Circle} from '@remotion/rough-notation';
import {evolvePath} from '@remotion/paths';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Atmosphere, C, ip, Kicker, SplitText, Stage, useSpring} from '../v2/kit';
import {Fade, n0, Num, Voice, Watermark} from './parts';
import {Cues} from './timing';
import {Row} from './Ledger';

const Shine: React.FC<{src: string; w: number; h: number; at: number}> = ({src, w, h, at}) => {
  const frame = useCurrentFrame();
  const shine = ip(frame, [at, at + 36], [-60, 160]);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <Img src={staticFile(src)} style={{width: w, height: h}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(105deg, transparent ${shine - 12}%, rgba(255,240,205,0.95) ${shine}%, transparent ${shine + 12}%)`,
          WebkitMaskImage: `url(${staticFile(src)})`,
          WebkitMaskSize: '100% 100%',
          maskImage: `url(${staticFile(src)})`,
          maskSize: '100% 100%',
          mixBlendMode: 'screen',
        }}
      />
    </div>
  );
};

/** Açılış: aslan kalkan, başlık ve iki yolun ayrılıp birleştiği çizim. */
export const Intro: React.FC<{c: Cues}> = ({c}) => {
  const frame = useCurrentFrame();
  const s = useSpring(2, 14);
  const up = ip(frame, [c.starts[0] - 6, c.starts[0] + 20], [0, 1]);
  const logoH = 440;
  const logoW = (logoH * 389) / 494;
  const draw = ip(frame, [c.starts[1], c.starts[1] + 60], [0, 1]);
  const upper = 'M 360 0 C 560 0, 600 -130, 800 -130 L 1100 -130 C 1300 -130, 1340 0, 1540 0';
  const lower = 'M 360 0 C 560 0, 600 130, 800 130 L 1100 130 C 1300 130, 1340 0, 1540 0';
  const e1 = evolvePath(draw, upper);
  const e2 = evolvePath(draw, lower);
  const node = (x: number, label: string, color: string, at: number) => {
    const p = useSpring(at, 10);
    return (
      <div style={{position: 'absolute', left: x - 130, top: 760 - 60, width: 260, height: 120, borderRadius: 24, border: `3px solid ${color}`, backgroundColor: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color, scale: `${p}`, boxShadow: `0 0 40px ${color}55`}}>
        {label}
      </div>
    );
  };
  return (
    <Stage zoom={[1.04, 1]}>
      <Atmosphere intensity={1.1} />
      <Voice scene="intro" starts={c.starts} />
      <AbsoluteFill style={{alignItems: 'center'}}>
        <div
          style={{
            position: 'absolute',
            top: interpolate(up, [0, 1], [(1080 - logoH) / 2, 60]),
            scale: `${(0.5 + 0.5 * s) * interpolate(up, [0, 1], [1, 0.42])}`,
            transformOrigin: 'top center',
            opacity: Math.min(1, s * 1.4),
            filter: `blur(${(1 - Math.min(1, s)) * 16}px)`,
          }}
        >
          <Shine src="logo-aslan.png" w={logoW} h={logoH} at={10} />
        </div>
        <div style={{position: 'absolute', top: 290, fontSize: 104, fontWeight: 900, letterSpacing: -2}}>
          <SplitText text="110 Severstal Bütçe Özeti" start={c.starts[0]} stagger={1.4} />
        </div>
        <div style={{position: 'absolute', top: 430, fontSize: 48, fontWeight: 700, color: C.gold, letterSpacing: 4}}>
          <SplitText text="İki yol, aynı sonuç" start={c.starts[1]} stagger={1.4} />
        </div>
      </AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}} viewBox="0 -760 1920 1080">
        <path d={upper} fill="none" stroke={C.steel} strokeWidth={8} strokeLinecap="round" strokeDasharray={e1.strokeDasharray} strokeDashoffset={e1.strokeDashoffset} />
        <path d={lower} fill="none" stroke={C.gold} strokeWidth={8} strokeLinecap="round" strokeDasharray={e2.strokeDasharray} strokeDashoffset={e2.strokeDashoffset} />
      </svg>
      <Fade from={c.starts[1] + 20} style={{left: 760, top: 760 - 130 - 66, width: 400, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.steel}}>
        1 · Tahsilata göre
      </Fade>
      <Fade from={c.starts[1] + 28} style={{left: 760, top: 760 + 130 + 20, width: 400, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.gold}}>
        2 · Hakedişe göre
      </Fade>
      {node(360, '46.500', C.text, c.starts[1])}
      {node(1540, '5.640', C.gold, c.starts[1] + 56)}
      <Fade from={c.starts[2]} style={{left: 0, right: 0, top: 1000, textAlign: 'center', fontSize: 34, fontWeight: 600, color: C.muted, letterSpacing: 3}}>
        Tutarlar milyon ₽
      </Fade>
    </Stage>
  );
};

const Tile: React.FC<{label: string; value: number; at: number; color?: string; result?: boolean; glow?: number}> = ({label, value, at, color = C.text, result = false, glow = 0}) => {
  const frame = useCurrentFrame();
  const s = useSpring(at, 11);
  return (
    <div
      style={{
        width: 380,
        height: 150,
        borderRadius: 22,
        padding: '18px 26px',
        boxSizing: 'border-box',
        backgroundColor: result ? C.bg : 'rgba(42,38,39,0.85)',
        border: `3px solid ${result ? C.gold : 'rgba(201,168,106,0.25)'}`,
        boxShadow: result ? `0 0 ${20 + 50 * glow}px rgba(201,168,106,${0.3 + 0.4 * glow})` : 'none',
        scale: `${0.6 + 0.4 * s}`,
        opacity: Math.min(1, s * 2),
      }}
    >
      <div style={{fontSize: 28, fontWeight: 700, color: result ? C.gold : C.muted}}>{label}</div>
      <Num value={ip(frame, [at, at + 24], [0, value])} style={{fontSize: 68, fontWeight: 900, color: result ? C.gold : color, lineHeight: 1.2}} />
    </div>
  );
};

const Op: React.FC<{text: string; at: number}> = ({text, at}) => {
  const s = useSpring(at, 10);
  return <div style={{width: 100, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.gold, scale: `${s}`}}>{text}</div>;
};

/** İki net tahsilatın birleşmesi ve sağlama: iki yol arasındaki fark = avans borcu − garanti kesintisi. */
export const Converge: React.FC<{c: Cues}> = ({c}) => {
  const frame = useCurrentFrame();
  const [s0, s1, s2, s3] = c.starts;
  const m = ip(frame, [s0 + 4, s0 + 34], [0, 1]);
  const merged = useSpring(s0 + 30, 9);
  const burst = ip(frame, [s0 + 30, s0 + 60], [0, 1]);
  const lift = ip(frame, [s1 - 20, s1 + 6], [0, 1]);
  const card = (label: string, color: string, side: -1 | 1) => (
    <div
      style={{
        position: 'absolute',
        left: 960 - 280 + side * interpolate(m, [0, 1], [440, 0]),
        top: 300,
        width: 560,
        height: 190,
        borderRadius: 26,
        border: `3px solid ${color}`,
        backgroundColor: C.bg,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: ip(frame, [0, 14], [0, 1]) * ip(frame, [s0 + 26, s0 + 34], [1, 0]),
      }}
    >
      <div style={{fontSize: 32, fontWeight: 800, color}}>{label}</div>
      <div style={{fontSize: 96, fontWeight: 900, color: C.text}}>5.640</div>
    </div>
  );
  const glow = ip(frame, [s3, s3 + 20], [0, 1]);
  const ok = useSpring(s3 + 6, 9);
  const row = (top: number, at: number, a: [string, number, string], b: [string, number, string], r: string) => (
    <div style={{position: 'absolute', left: 290, top, display: 'flex', alignItems: 'center'}}>
      <Tile label={a[0]} value={a[1]} at={at} color={a[2]} />
      <Op text="−" at={at + 10} />
      <Tile label={b[0]} value={b[1]} at={at + 16} color={b[2]} />
      <Op text="=" at={at + 28} />
      <Tile label={r} value={9204} at={at + 34} result glow={glow} />
    </div>
  );
  return (
    <Stage zoom={[1, 1.02]}>
      <Atmosphere intensity={0.7} />
      <Voice scene="birlesme" starts={c.starts} />
      <Watermark />
      <AbsoluteFill style={{translate: `0px ${-lift * 210}px`}}>
        {card('1 · Tahsilata göre', C.steel, -1)}
        {card('2 · Hakedişe göre', C.gold, 1)}
        <div style={{position: 'absolute', left: 960 - 330, top: 285, width: 660, height: 220, borderRadius: 30, border: `4px solid ${C.gold}`, backgroundColor: C.bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', scale: `${merged * (1 - 0.25 * lift)}`, boxShadow: `0 0 ${70 * merged}px rgba(201,168,106,0.6)`}}>
          <div style={{fontSize: 32, fontWeight: 800, color: C.gold, letterSpacing: 4}}>NET TAHSİLAT · İKİ YOLDA DA</div>
          <div style={{fontSize: 120, fontWeight: 900, color: C.gold, lineHeight: 1.05}}>5.640</div>
        </div>
        <div style={{position: 'absolute', left: 960 - 400, top: 395 - 400, width: 800, height: 800, borderRadius: 400, border: `3px solid ${C.gold}`, scale: `${0.3 + burst}`, opacity: (1 - burst) * (frame > s0 + 30 ? 1 : 0)}} />
      </AbsoluteFill>

      <Kicker text="Sağlama" start={s1} style={{position: 'absolute', left: 290, top: 345}} />
      <Fade from={s1} style={{left: 290, top: 395, fontSize: 30, fontWeight: 600, color: C.muted}}>
        İki yol arasındaki fark
      </Fade>
      {row(445, s1 + 6, ['Yapılan tahsilat', 31770, C.steel], ['Yapılan KC (hakediş)', 22566, C.gold], 'Fark')}
      <Fade from={s2} style={{left: 290, top: 625, fontSize: 30, fontWeight: 600, color: C.muted}}>
        Avans ve garanti kesintisi
      </Fade>
      {row(675, s2 + 6, ['Avans borcu', 10345, C.red], ['Garanti kesintisi', 1141, C.green], 'Sonuç')}
      <div style={{position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, scale: `${ok}`, opacity: Math.min(1, ok * 2)}}>
        <div style={{width: 84, height: 84, borderRadius: 42, backgroundColor: C.green, color: C.bg, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
        <div style={{fontSize: 48, fontWeight: 900, color: C.green}}>Sağlama doğru: 9.204 = 9.204</div>
      </div>
    </Stage>
  );
};

/** Genel bakış: iki hesap ve kâr tek sayfada (şablon görünümü). */
export const Summary: React.FC<{c: Cues; yol1: Row[]; yol2: Row[]}> = ({c, yol1, yol2}) => {
  const frame = useCurrentFrame();
  const at = (i: number) => 8 + i * 4;
  const rowEl = (r: Row, i: number, base: number, isNet: boolean) => {
    const p = ip(frame, [at(base + i), at(base + i) + 12], [0, 1]);
    const color = r.op === '−' ? C.red : r.op === '+' ? C.green : C.text;
    return (
      <div
        key={i}
        style={{
          display: 'flex',
          alignItems: 'center',
          height: isNet ? 58 : 42,
          marginTop: isNet ? 'auto' : 0,
          padding: isNet ? '0 18px' : '0 4px',
          borderRadius: 12,
          backgroundColor: isNet ? C.bg : 'transparent',
          border: isNet ? `2px solid ${C.gold}` : 'none',
          borderTop: r.op === '=' && !isNet ? `2px solid rgba(200,194,186,0.5)` : isNet ? `2px solid ${C.gold}` : 'none',
          opacity: p,
          translate: `${(1 - p) * -30}px 0px`,
        }}
      >
        <span style={{width: 34, fontSize: 28, fontWeight: 900, color: r.op === '=' ? C.gold : color}}>{r.op}</span>
        <span style={{flex: 1, fontSize: 27, fontWeight: isNet || r.op === '=' ? 800 : 500, color: isNet ? C.gold : C.text}}>{r.label}</span>
        <span style={{fontSize: isNet ? 34 : 29, fontWeight: 800, color: isNet ? C.gold : color, fontVariantNumeric: 'tabular-nums'}}>{n0(r.value)}</span>
      </div>
    );
  };
  const panel = (title: string, rows: Row[], left: number, base: number) => (
    <div style={{position: 'absolute', left, top: 170, width: 820, height: 500, borderRadius: 22, padding: '22px 30px', boxSizing: 'border-box', backgroundColor: 'rgba(42,38,39,0.75)', border: '2px solid rgba(201,168,106,0.25)', display: 'flex', flexDirection: 'column', opacity: ip(frame, [base * 4, base * 4 + 14], [0, 1])}}>
      <div style={{fontSize: 34, fontWeight: 900, marginBottom: 10}}>{title}</div>
      {rows.map((r, i) => rowEl(r, i, base, i === rows.length - 1))}
    </div>
  );
  const tiles: {label: string; value: number; op: string; kind: 'base' | 'minus' | 'plus' | 'result'}[] = [
    {label: 'Net tahsilat', value: 5640, op: '', kind: 'base'},
    {label: 'Kalan işçilik', value: 2800, op: '−', kind: 'minus'},
    {label: 'Kalan borç', value: 1500, op: '−', kind: 'minus'},
    {label: 'Kalan gelir', value: 1340, op: '=', kind: 'base'},
    {label: 'E-mor bakiye', value: 7600, op: '+', kind: 'plus'},
    {label: 'Amortisman', value: 860, op: '+', kind: 'plus'},
    {label: 'KÂR · %32', value: 9800, op: '=', kind: 'result'},
  ];
  const tStart = 60;
  return (
    <Stage zoom={[1, 1.015]}>
      <Atmosphere intensity={0.35} />
      <Voice scene="ozet" starts={c.starts} />
      <Img src={staticFile('logo-aslan.png')} style={{position: 'absolute', right: 80, top: 46, height: 86}} />
      <div style={{position: 'absolute', left: 120, top: 52, opacity: ip(frame, [0, 14], [0, 1])}}>
        <div style={{fontSize: 52, fontWeight: 900}}>110 Severstal Bütçe Özeti</div>
        <div style={{fontSize: 26, fontWeight: 600, color: C.muted, marginTop: 2}}>Tutarlar milyon ruble (M)</div>
      </div>
      {panel('1 · Tahsilata göre', yol1, 120, 0)}
      {panel('2 · Hakedişe (KC) göre', yol2, 980, 3)}
      <div style={{position: 'absolute', left: 120, top: 700, fontSize: 30, fontWeight: 900, opacity: ip(frame, [tStart - 10, tStart], [0, 1])}}>Net tahsilattan kâra</div>
      <div style={{position: 'absolute', left: 120, top: 752, width: 1680, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        {tiles.map((t, i) => {
          const p = ip(frame, [tStart + i * 5, tStart + i * 5 + 12], [0, 1]);
          const isRes = t.kind === 'result';
          const color = t.kind === 'minus' ? C.red : t.kind === 'plus' ? C.green : isRes ? C.bg : C.text;
          return (
            <React.Fragment key={i}>
              {t.op ? <div style={{fontSize: 40, fontWeight: 900, color: C.gold, opacity: p}}>{t.op}</div> : null}
              <div
                style={{
                  width: isRes ? 290 : 186,
                  height: 128,
                  borderRadius: 16,
                  padding: '14px 18px',
                  boxSizing: 'border-box',
                  backgroundColor: isRes ? C.gold : t.kind === 'base' ? 'rgba(143,163,176,0.18)' : 'rgba(42,38,39,0.85)',
                  border: isRes ? 'none' : '2px solid rgba(201,168,106,0.25)',
                  boxShadow: isRes ? `0 0 40px rgba(201,168,106,0.5)` : 'none',
                  opacity: p,
                  translate: `0px ${(1 - p) * 30}px`,
                }}
              >
                <div style={{fontSize: 22, fontWeight: 700, color: isRes ? C.bg : C.muted, whiteSpace: 'nowrap'}}>{t.label}</div>
                <div style={{fontSize: isRes ? 52 : 46, fontWeight: 900, color, marginTop: 8, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>
                  {n0(t.value)}
                  {isRes ? ' M' : ''}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 120, right: 120, top: 905, display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 10, fontSize: 25, fontWeight: 600, color: C.muted, opacity: ip(frame, [tStart + 40, tStart + 54], [0, 1])}}>
        <span>Kalan işçilik: 2.000.000 adam-saat × 1.400 ₽ = 2.800 M</span>
        <span style={{textAlign: 'right'}}>
          <b style={{color: C.green}}>Sağlama ✓</b> 31.770 − 22.566 = 10.345 − 1.141 = 9.204
        </span>
        <span>Amortisman: demirbaş ve ekipman malzemelerinin geri dönüşünden</span>
        <span style={{textAlign: 'right'}}>Kâr / toplam işçilik: 9.800 ÷ 30.500 ≈ %32</span>
      </div>
    </Stage>
  );
};

type Col = {label: string; op: string; from: number; to: number; color: string};

/** Ortak kısım: net tahsilattan kâra şelale. */
export const Common: React.FC<{c: Cues}> = ({c}) => {
  const frame = useCurrentFrame();
  const cols: Col[] = [
    {label: 'Net tahsilat', op: '', from: 0, to: 5640, color: '#8FA3B0'},
    {label: 'Kalan işçilik', op: '−', from: 5640, to: 2840, color: C.red},
    {label: 'Kalan borç', op: '−', from: 2840, to: 1340, color: C.red},
    {label: 'Kalan gelir', op: '=', from: 0, to: 1340, color: '#8FA3B0'},
    {label: 'E-mor bakiye', op: '+', from: 1340, to: 8940, color: C.green},
    {label: 'Amortisman', op: '+', from: 8940, to: 9800, color: C.green},
    {label: 'KÂR', op: '=', from: 0, to: 9800, color: C.gold},
  ];
  const LEFT = 150;
  const WIDTH = 1620;
  const BASE = 880;
  const H = 560;
  const col = WIDTH / cols.length;
  const bw = col * 0.6;
  const y = (v: number) => BASE - (v / 9800) * H;
  const cx = (i: number) => LEFT + col * i + (col - bw) / 2;
  const final = c.starts[6];

  return (
    <Stage zoom={[1, 1.03]}>
      <Atmosphere intensity={0.5} />
      <Voice scene="ortak" starts={c.starts} />
      <Watermark />
      <Kicker text="Net tahsilattan kâra · milyon ₽" start={0} style={{position: 'absolute', left: 140, top: 80}} />
      <div style={{position: 'absolute', left: LEFT, top: BASE, width: WIDTH, height: 3, backgroundColor: C.steel, opacity: 0.4}} />
      {cols.map((k, i) => {
        const s = c.starts[i];
        const g = ip(frame, [s + 2, s + 28], [0, 1]);
        const cur = k.from + (k.to - k.from) * g;
        const top = Math.min(y(k.from), y(cur));
        const h = Math.abs(y(cur) - y(k.from));
        const vis = ip(frame, [s, s + 8], [0, 1]);
        const isFinal = i === cols.length - 1;
        const glow = isFinal ? ip(frame, [s + 20, s + 40], [0, 1]) : 0;
        const prevLevel = i === 0 ? null : cols[i - 1].to;
        return (
          <React.Fragment key={i}>
            {prevLevel !== null ? (
              <div style={{position: 'absolute', left: cx(i - 1) + bw, top: y(prevLevel), width: (col - bw) * ip(frame, [s - 6, s + 6], [0, 1]), borderTop: `3px dashed ${C.muted}`, opacity: 0.6}} />
            ) : null}
            <div style={{position: 'absolute', left: cx(i), top, width: bw, height: h, borderRadius: 10, backgroundColor: k.color, opacity: vis, boxShadow: `0 0 ${10 + 50 * glow}px ${k.color}${isFinal ? '' : '66'}`}} />
            <div style={{position: 'absolute', left: cx(i) - 40, width: bw + 80, top: Math.min(y(k.from), y(k.to)) - 70, textAlign: 'center', opacity: vis}}>
              {isFinal ? (
                <Circle progress={ip(frame, [s + 26, s + 52], [0, 1])} color={C.gold} strokeWidth={5} iterations={2} padding={{left: 18, right: 18, top: 6, bottom: 6}}>
                  <Num value={Math.abs(cur - k.from)} style={{fontSize: 52, fontWeight: 900, color: C.gold}} />
                </Circle>
              ) : (
                <Num value={Math.abs(cur - k.from)} prefix={k.op === '−' || k.op === '+' ? `${k.op} ` : ''} style={{fontSize: 46, fontWeight: 900, color: k.op === '−' ? C.red : k.op === '+' ? C.green : C.text}} />
              )}
            </div>
            <div style={{position: 'absolute', left: LEFT + col * i, width: col, top: BASE + 20, textAlign: 'center', fontSize: 30, fontWeight: isFinal ? 900 : 700, color: isFinal ? C.gold : C.steel, opacity: vis}}>{k.label}</div>
          </React.Fragment>
        );
      })}
      {/* İşçilik açıklaması */}
      <Fade from={c.starts[1] + 20} to={c.starts[2] + 30} style={{left: 640, top: 190, padding: '22px 34px', borderRadius: 20, border: `3px solid ${C.red}`, backgroundColor: 'rgba(20,18,19,0.9)'}}>
        <div style={{fontSize: 30, fontWeight: 700, color: C.muted}}>Kalan işçilik bütçesi</div>
        <div style={{fontSize: 46, fontWeight: 900, marginTop: 6}}>
          2.000.000 adam-saat × 1.400 ₽ = <span style={{color: C.red}}>2.800 M</span>
        </div>
      </Fade>
      {/* Sağ üst sayaç */}
      <div style={{position: 'absolute', right: 230, top: 64, textAlign: 'right', opacity: ip(frame, [final + 10, final + 30], [0, 1])}}>
        <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 5, color: C.gold}}>KÂR</div>
        <div style={{fontSize: 96, fontWeight: 900, color: C.gold, lineHeight: 1}}>
          9.800 <span style={{fontSize: 44}}>M ₽</span>
        </div>
      </div>
    </Stage>
  );
};

/** Kâr ve işçiliğe oranı. */
export const Profit: React.FC<{c: Cues}> = ({c}) => {
  const frame = useCurrentFrame();
  const [s0, s1] = c.starts;
  const inn = useSpring(0, 12);
  const R = 250;
  const circ = 2 * Math.PI * R;
  const pct = 9800 / 30500;
  const arc = ip(frame, [s0 + 6, s0 + 60], [0, pct]);
  return (
    <Stage zoom={[1, 1.04]}>
      <Atmosphere intensity={1} />
      <Voice scene="kar" starts={c.starts} />
      <Watermark />
      <div style={{position: 'absolute', left: 170, top: 300, scale: `${inn}`, transformOrigin: 'left center'}}>
        <Kicker text="Kâr" start={0} />
        <div style={{fontSize: 230, fontWeight: 900, color: C.gold, lineHeight: 1, letterSpacing: -6, marginTop: 20, textShadow: `0 0 60px rgba(201,168,106,0.45)`}}>9.800</div>
        <div style={{fontSize: 56, fontWeight: 800, color: C.text}}>milyon ₽</div>
      </div>
      <svg width={700} height={700} style={{position: 'absolute', left: 1080, top: 150}}>
        <circle cx={350} cy={350} r={R} fill="none" stroke={C.panel} strokeWidth={58} />
        <circle cx={350} cy={350} r={R} fill="none" stroke={C.gold} strokeWidth={58} strokeDasharray={circ} strokeDashoffset={circ * (1 - arc)} strokeLinecap="butt" style={{rotate: '-90deg', transformOrigin: '350px 350px', filter: `drop-shadow(0 0 16px ${C.gold})`}} />
      </svg>
      <div style={{position: 'absolute', left: 1080, top: 150, width: 700, height: 700, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontSize: 150, fontWeight: 900, color: C.gold, lineHeight: 1}}>%{Math.round(arc * 100)}</div>
        <div style={{fontSize: 32, fontWeight: 700, color: C.steel, marginTop: 10, opacity: ip(frame, [s0 + 20, s0 + 36], [0, 1])}}>işçiliğe oranı</div>
      </div>
      <Fade from={s0 + 40} style={{left: 1080, top: 880, width: 700, textAlign: 'center', fontSize: 34, fontWeight: 700, color: C.muted}}>
        9.800 ÷ 30.500 toplam işçilik ≈ %32,1
      </Fade>
      <Fade from={s1} style={{left: 170, top: 760, fontSize: 52, fontWeight: 800, color: C.text}}>
        İki yol, aynı sonuç.
      </Fade>
    </Stage>
  );
};

/** Kapanış: tam logo. */
export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const s = useSpring(4, 14);
  const h = 520;
  const w = (h * 685) / 747;
  return (
    <Stage zoom={[1, 1.05]}>
      <Atmosphere intensity={1.3} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{scale: `${0.7 + 0.3 * s}`, opacity: Math.min(1, s * 1.5) * ip(frame, [90, 110], [1, 0])}}>
          <Shine src="logo.png" w={w} h={h} at={20} />
        </div>
      </AbsoluteFill>
    </Stage>
  );
};

export {n0};

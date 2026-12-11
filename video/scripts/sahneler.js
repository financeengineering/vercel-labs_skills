// Sahne başlangıç karelerini yazdırır (KarVideo.tsx'teki cues ayarlarıyla aynı).
const t = require('../src/v3/timing.json').scenes;
const cues = (s, lead, gap, tail, ex = {}) => { let x = lead; const st = []; t[s].forEach((d, i) => { x += ex[i] ?? 0; st.push(x); x += Math.ceil(d * 30) + gap; }); return {st, total: x - gap + tail}; };
const C = {intro: cues('intro', 50, 14, 50), yol1: cues('yol1', 14, 14, 60), yol2: cues('yol2', 14, 14, 60), birlesme: cues('birlesme', 12, 16, 70, {1: 24, 2: 30, 3: 30}), ortak: cues('ortak', 20, 16, 70), kar: cues('kar', 24, 20, 60), ozet: cues('ozet', 110, 0, 300)};
let o = 0; for (const k in C) { console.log(k, o, C[k].total); o += C[k].total; } console.log('outro', o, 'toplam', o + 120);

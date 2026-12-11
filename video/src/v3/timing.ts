import timing from './timing.json';

export const FPS = 30;
export type SceneKey = keyof typeof timing.scenes;

export type Cues = {starts: number[]; ends: number[]; total: number};

/**
 * Seslendirme satırlarının süresinden sahne zamanlaması üretir.
 * Her satır (cue) bir animasyon adımını tetikler; animasyon ile ses aynı karede başlar.
 */
export const cues = (scene: SceneKey, lead = 18, gap = 12, tail = 45, extra: Record<number, number> = {}): Cues => {
  const durs = timing.scenes[scene].map((s) => Math.ceil(s * FPS));
  const starts: number[] = [];
  const ends: number[] = [];
  let t = lead;
  durs.forEach((d, i) => {
    t += extra[i] ?? 0;
    starts.push(t);
    ends.push(t + d);
    t += d + gap;
  });
  return {starts, ends, total: t - gap + tail};
};

// A film of the real site that plays as you scroll: a camera over full-size screenshots, and a
// cursor that does what a visitor would.
import { clamp, easeInOut, lerp } from '../util.js';

/** The tour of CARISM: one entry per screenshot, home to download. */
export const TOUR = [
  { from: [0.5, 0.3, 1], narrow: [0.21, 0.32, 1], to: [0.3, 0.36, 1.35], hand: [[0.62, 0.66], [0.155, 0.503]] },
  { from: [0.5, 0.5, 1], to: [0.62, 0.74, 1.4], hand: [[0.3, 0.5], [0.815, 0.838]] },
  { from: [0.35, 0.4, 1.1], to: [0.14, 0.52, 1.95], hand: [[0.4, 0.62], [0.194, 0.455]] },
  { from: [0.5, 0.45, 1], to: [0.66, 0.62, 1.5], hand: [[0.36, 0.38], [0.62, 0.7]] },
  { from: [0.3, 0.5, 1.55], to: [0.5, 0.5, 1], hand: null },
  { from: [0.5, 0.5, 1], to: [0.7, 0.52, 1.5], hand: null },
  { from: [0.4, 0.4, 1.05], to: [0.2, 0.42, 1.75], hand: [[0.45, 0.8], [0.105, 0.497]] },
];

/**
 * screen: a box holding one [data-shot] image per shot, [data-cursor] and [data-ring].
 * shots: [{ from: [x, y, zoom], to: [x, y, zoom], hand: [[x, y], [x, y]] | null }], x and y as
 * fractions of the picture (the point the camera centres on, and where the cursor goes). A shot can
 * have a narrow: [x, y, zoom] to start from where the screen doesn't have room for all of it.
 * With round, the film runs on past its last shot and starts again.
 */
export function createFilm(screen, shots, { round = false } = {}) {
  const images = [...screen.querySelectorAll('[data-shot]')], cursor = screen.querySelector('[data-cursor]'), ring = screen.querySelector('[data-ring]');
  const RATIO = 1632 / 1020;
  let W = 1, H = 1, closer = 1, narrow = false;
  /** Where the camera puts the picture: always covering the screen. */
  const frame = ([x, y, z], by) => {
    const base = Math.max(W, H * RATIO), w = base * Math.max(1, z * by), h = w / RATIO;
    return { w, left: clamp(W / 2 - x * w, W - w, 0), top: clamp(H / 2 - y * h, H - h, 0), h };
  };
  return {
    resize() { W = screen.clientWidth; H = screen.clientHeight; closer = W < 560 ? 1.7 : 1; narrow = closer > 1 || W < H * RATIO - 2; },
    /** at: 2.4 means 40% of the way through the third shot. */
    show(at) {
      const n = shots.length, turn = round ? Math.floor(at) : clamp(Math.floor(at), 0, n - 1), i = turn % n;
      const last = turn ? (i + n - 1) % n : -1, t = clamp(at - turn, 0, 1), s = shots[i];
      images.forEach((img, k) => {
        // each shot fades in over the last one, in its opening moments
        const o = k === i ? (turn ? clamp(t / 0.1, 0, 1) : 1) : k === last ? 1 : 0;
        img.style.opacity = o; img.style.visibility = o ? '' : 'hidden'; img.style.zIndex = k === i ? 2 : 1;
        if (!o) return;
        const q = shots[k], e = k === i ? easeInOut(clamp((t - 0.08) / 0.62, 0, 1)) : 1;
        // a narrow screen sees less of the picture, so there the camera follows the cursor
        const near = closer > 1 && q.hand ? 0.72 : 0, end = [lerp(q.to[0], q.hand?.[1][0] ?? 0, near), lerp(q.to[1], q.hand?.[1][1] ?? 0, near), q.to[2]];
        const f = frame(((narrow && q.narrow) || q.from).map((v, j) => lerp(v, end[j], e)), closer);
        img.style.width = `${f.w}px`; img.style.transform = `translate3d(${f.left}px, ${f.top}px, 0)`;
        if (k !== i) return;
        const on = !!s.hand && t > 0.1 && t < 0.97;
        cursor.style.opacity = on ? 1 : 0;
        if (s.hand) {
          const m = easeInOut(clamp((t - 0.28) / 0.44, 0, 1)), x = f.left + lerp(s.hand[0][0], s.hand[1][0], m) * f.w, y = f.top + lerp(s.hand[0][1], s.hand[1][1], m) * f.h;
          cursor.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${t > 0.74 && t < 0.80 ? 0.86 : 1})`;
          const c = clamp((t - 0.75) / 0.16, 0, 1);
          ring.style.opacity = c > 0 && c < 1 ? 1 - c : 0;
          ring.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${0.3 + c * 1.5})`;
        } else ring.style.opacity = 0;
      });
    },
  };
}

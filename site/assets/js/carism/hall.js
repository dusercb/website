// The last scene of the film: the window goes up on the wall of a lecture room in Westminster, and the
// people in the room come into view. All of it is a drawing, and hidden from screen readers.
import { clamp, easeOut, lerp } from '../util.js';

/* ---------------------------------------------------------------- the people, from behind, in a box 100 wide with the head's middle at (50, 32) */
const BODY = 'M0 420V134C0 107 4 93 17 85 27 79 36 77 38 67V44H62V67C64 77 73 79 83 85 96 93 100 107 100 134V420Z';
const WIDE = 'M-8 420V134C-8 105-1 90 13 82 25 75.5 34 74 36.5 65V44H63.5V65C66 74 75 75.5 87 82 101 90 108 105 108 134V420Z';
const SLIM = 'M8 420V134C8 110 12 97 23 89 31 83 38.5 80 39.5 69V44H60.5V69C61.5 80 69 83 77 89 88 97 92 110 92 134V420Z';
const EARS = 'M33 27.5c-5-2.5-5.5 10 .5 12ZM67 27.5c5-2.5 5.5 10-.5 12Z';
const SHORT = 'M50 9C61.5 9 68 17 68 29.5 68 42 61.5 55 50 55S32 42 32 29.5C32 17 38.5 9 50 9Z';
const PARTED = 'M46 9C58 4 69.5 11 69.5 26 69.5 41 62 55 50 55S31.5 42 31.5 30C31.5 20 36 12 46 9Z';
const LONG = 'M50 6.5C65 6.5 72 18 72 32 72 47 77 60 75.5 77 75 86 68 90 62 88.5 57 92 43 92 38 88.5 32 90 25 86 24.5 77 23 60 28 47 28 32 28 18 35 6.5 50 6.5Z';
const BOB = 'M50 7C65 7 72 18 72.5 33 72.8 44 76 53 72.5 59 68 65 60 62.5 50 62.5S32 65 27.5 59C24 53 27.2 44 27.5 33 28 18 35 7 50 7Z';
const KNOT = 'M50-7C57-7 61.5-3 61.5 3.5S57 14 50 14 38.5 10 38.5 3.5 43-7 50-7Z';
const CURLS = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2, at = `${(50 + 22 * Math.cos(a)).toFixed(1)} ${(29 + 22 * Math.sin(a)).toFixed(1)}`; return i ? `A6.4 6.4 0 0 1 ${at}` : `M${at}`; }).join('') + 'A6.4 6.4 0 0 1 72 29Z';
const SCARF = 'M4 420V134C5 110 9 98 21 90 30 84 31 75 30 65 29 54 28 44 28 33 28 17 36 6.5 50 6.5S72 17 72 33C72 44 71 54 70 65 69 75 70 84 79 90 91 98 95 110 96 134V420Z';
const PEOPLE = { short: [BODY, SHORT, EARS], parted: [WIDE, PARTED, EARS], long: [SLIM, LONG], bob: [SLIM, BOB], knot: [SLIM, SHORT, KNOT], curls: [BODY, SHORT, CURLS], scarf: [SCARF], broad: [WIDE, SHORT, EARS] };
/* from the back of the picture to the front: how far down the audience the row starts, its height, how close the people sit, who is there, and its light */
const ROWS = [
  { top: 0, tall: 0.47, apart: 0.84, rise: 0.5, who: 'parted long short bob curls broad knot short scarf parted bob short long broad knot curls short bob parted long scarf short broad bob'.split(' '), tone: ['#4258b8', '#1a2358'], rim: 0.75 },
  { top: 0.14, tall: 0.66, apart: 0.9, rise: 0.8, who: 'bob short knot broad scarf short long curls parted bob short knot broad long'.split(' '), tone: ['#293a8c', '#0e1434'], rim: 0.6 },
  { top: 0.35, tall: 1, apart: 0.98, rise: 1.15, who: 'broad curls long short bob parted knot short'.split(' '), tone: ['#151e4e', '#06070f'], rim: 0.5 },
];
const jitter = (n) => { const s = Math.sin(n * 91.7) * 4375.5; return s - Math.floor(s) - 0.5; };

function row({ who, apart, tone, rim }, r) {
  const wide = who.length * 100 * apart;
  const people = who.map((name, i) => {
    const k = i + r * 31, size = 1 + jitter(k) * 0.14, x = (i + 0.5) * 100 * apart + jitter(k + 40) * 12 - 50 * size, paths = PEOPLE[name].map((d) => `<path d="${d}"/>`).join('');
    return `<g transform="translate(${x.toFixed(1)} ${(134 - 134 * size).toFixed(1)}) scale(${size.toFixed(3)}) rotate(${(jitter(k + 80) * 7).toFixed(1)} 50 110)"><g class="hall__rim" stroke="url(#hallRim${r})">${paths}</g>${paths}</g>`;
  }).join('');
  return `<svg class="hall__row" viewBox="0 0 ${wide.toFixed(0)} 134" style="--wide:${(wide / 134).toFixed(3)}"><defs><linearGradient id="hall${r}" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="118"><stop offset="0" stop-color="${tone[0]}"/><stop offset="1" stop-color="${tone[1]}"/></linearGradient><linearGradient id="hallRim${r}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="112"><stop offset="0.3" stop-color="#9db0ff" stop-opacity="${rim}"/><stop offset="1" stop-color="#9db0ff" stop-opacity="0"/></linearGradient></defs><rect x="-60" y="128" width="${(wide + 120).toFixed(0)}" height="900" fill="${tone[1]}"/><g fill="url(#hall${r})">${people}</g></svg>`;
}

/* ---------------------------------------------------------------- the clock tower, in metres: half its width, and how high */
const TOWER = [[0, 96.5], [0.3, 94], [0.9, 92.4], [1.2, 91], [1.9, 86.5], [2.8, 81.2], [3.5, 81], [3.5, 80.1], [2.7, 79.9], [2.7, 77.1], [3.7, 76.8], [4.6, 72.5], [5.9, 68.3], [5.9, 66.8], [6.1, 66.8], [6.5, 71.5], [6.9, 66.8], [6.9, 48.8], [6.1, 48], [6.1, 10]];
const X = 216.5, M = 4.7, up = (m) => 188 + (96.5 - m) * M, spot = ([w, m], side) => `${(X + side * w * M).toFixed(1)} ${up(m).toFixed(1)}`;
const tower = `M${TOWER.map((p) => spot(p, 1)).join('L')}L${[...TOWER].reverse().map((p) => spot(p, -1)).join('L')}Z`;
const LANCETS = 'M24 508V278C24 233 46 197 83.5 170 121 197 143 233 143 278V508ZM157 508V278C157 233 179 197 216.5 170 254 197 276 233 276 278V508Z';
const ROSE = [[0, -21], [21, 0], [0, 21], [-21, 0]].map(([x, y]) => `M${150 + x} ${116 + y - 23}a23 23 0 1 1-.01 0Z`).join('');
const ARCH = 'M8 520V206C8 112 66 44 150 6 234 44 292 112 292 206V520';
const ticks = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, at = (r, by) => `${(X + r * Math.sin(a) + by * Math.cos(a)).toFixed(2)} ${(up(55) - r * Math.cos(a) + by * Math.sin(a)).toFixed(2)}`; return `M${at(15, -0.7)}L${at(15, 0.7)}L${at(17, 0.7)}L${at(17, -0.7)}Z`; }).join('');
// plain shapes laid over one another, without clips or dashes: those take a browser a long time to get ready for
const gothic = `<svg class="hall__window" viewBox="0 0 300 520"><defs>
    <linearGradient id="hallSky" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="508"><stop offset="0" stop-color="#1b2a7c"/><stop offset="0.6" stop-color="#4560d2"/><stop offset="1" stop-color="#93a3ee"/></linearGradient>
    <radialGradient id="hallClock"><stop offset="0.2" stop-color="#fff3cf" stop-opacity="0.6"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient></defs>
  <path d="${ARCH}Z" fill="#10163a"/><path d="${LANCETS}${ROSE}" fill="url(#hallSky)"/>
    <path d="M12 512V466H26l3-15 3 15H48l3-15 3 15H70l3-15 3 15h8v-12l11-26 11 26v12h8l3-15 3 15h15l3-15 3 15h48v54Z" fill="#101845"/><path d="${tower}" fill="#0b1136"/>
    <g fill="#ffe7ae"><rect x="${X - 7}" y="${up(79.3)}" width="4" height="8.5" rx="1.5"/><rect x="${X - 2}" y="${up(79.3)}" width="4" height="8.5" rx="1.5"/><rect x="${X + 3}" y="${up(79.3)}" width="4" height="8.5" rx="1.5"/></g>
    <circle cx="${X}" cy="${up(55)}" r="52" fill="url(#hallClock)"/><circle cx="${X}" cy="${up(55)}" r="19" fill="#fbf3da"/><path d="${ticks}" fill="#8f8c8b"/>
    <g stroke="#0b1136" stroke-linecap="round"><path data-hour d="M${X} ${up(55) + 2}v-10.5" stroke-width="3.2"/><path data-minute d="M${X} ${up(55) + 3}v-17.5" stroke-width="2"/></g>
  <path d="${ARCH}Z${LANCETS}${ROSE}" fill="#10163a" fill-rule="evenodd"/><path d="M22 350H145v4H22ZM155 350H278v4H155ZM22 428H145v4H22ZM155 428H278v4H155Z" fill="#10163a"/>
  <g fill="none" stroke="#5068d0" stroke-opacity="0.55" stroke-width="1.5"><path d="${LANCETS}"/><circle cx="150" cy="116" r="50"/><path d="${ARCH}"/></g></svg>`;

/* ---------------------------------------------------------------- whoever is giving the lecture, at a lectern beside the screen */
const ARMS = '<path d="M97 92 64 92 38 54" stroke-width="18"/><path d="M38 54 27 35" stroke-width="9"/><path d="M27 35 19 23" stroke-width="4.5"/><path d="M150 94 163 134 140 152" stroke-width="18"/>';
const figure = '<path d="M121 17C134 17 141 26 141 39 141 46 142.5 51 140 56 137 60 133.5 61 132 62V68C134 75 145 77 153 82 161 88 162 98 161 108L156 200H90L88 108C87 98 86 88 92 82 98 77 110 75 112 68V62C105 60 101.5 52 101.5 42 100.5 27 108 17 121 17Z"/>';
const speaker = `<svg class="hall__speaker" viewBox="0 0 200 330"><defs><linearGradient id="hallLit" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="172" y2="40"><stop offset="0" stop-color="#7d93f2"/><stop offset="0.55" stop-color="#3a4fae"/><stop offset="1" stop-color="#161e4c"/></linearGradient></defs>
  <g fill="url(#hallLit)" stroke="none">${figure}</g><g fill="none" stroke="url(#hallLit)" stroke-linecap="round" stroke-linejoin="round">${ARMS}</g>
  <path d="M98 158 180 148 184 158 102 169Z" fill="#5a70d8"/><path d="M110 168 174 160 168 330H116Z" fill="#1a2358"/><path d="M110 168 120 166.8 126 330H116Z" fill="#3a4fae"/><path d="M118 154C116 142 112 138 108 133" fill="none" stroke="#5a70d8" stroke-width="2.5" stroke-linecap="round"/></svg>`;

/**
 * Draws the room into the stage of the tour, or into a card, which has no words to give and no view of the clock tower.
 * pose(room): the window's pose as the screen on its wall: { x, y, scale }.
 * place(room, wall, point): puts everything round that. room is the stage's size, the window's own place in it, where the nav ends, and in a card where the words start. point is what the speaker points at, from the window's middle.
 * show(t, soon): how much of the room is there, from 0 to 1. soon: it is about to be needed, so it is drawn out of sight, or its first moment would stutter.
 * warm(): does the same a good while before, when nothing else is going on.
 */
export function hall(stage, words) {
  const layer = (name, html) => { const el = document.createElement('div'); el.className = `hall ${name}`; el.setAttribute('aria-hidden', 'true'); el.innerHTML = html; return el; };
  const back = layer('hall--back', `<div class="hall__glow"></div>${words ? gothic : ''}`), front = layer('hall--front', speaker + ROWS.map(row).join(''));
  stage.prepend(back); stage.append(front);
  const rows = [...front.querySelectorAll('.hall__row')], pane = back.querySelector('.hall__window'), glow = back.querySelector('.hall__glow'), who = front.querySelector('.hall__speaker');
  const last = words?.lastElementChild;
  const pieces = [back, ...rows, who]; // got ready one after another
  let deep = 1, shown = false, calls = 0, warming = 0;
  /** Sets the clock to the time in London. */
  function tell() {
    const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts().filter((p) => p.type !== 'literal').map((p) => +p.value), at = `${X} ${up(55)}`;
    pane.querySelector('[data-hour]').setAttribute('transform', `rotate(${(h % 12) * 30 + m / 2} ${at})`);
    pane.querySelector('[data-minute]').setAttribute('transform', `rotate(${m * 6} ${at})`);
  }
  return {
    pose({ W, H, small, set, top }) {
      if (small) return { x: 0, y: -set.h * 0.095, scale: 0.81 };
      return words ? { x: 0, y: Math.max(-H * 0.085, top - set.y - set.h * 0.07), scale: 0.86 } : { x: -W * 0.04, y: -H * 0.1, scale: 0.8 }; // and never up behind the nav
    },
    place({ W, H, small, set, text }, wall, point) {
      if (words) text = words.offsetTop + last.offsetTop;
      const mid = set.x + set.w / 2 + wall.x, right = mid + set.w / 2 * wall.scale, foot = set.y + set.h / 2 + wall.y + set.h / 2 * wall.scale, tall = set.h * wall.scale;
      // the audience fills what is under the screen, and covers the bottom edge of it
      const head = foot - tall * (small ? 0.07 : 0.035), floor = small ? text - 4 : H;
      deep = Math.max(1, floor - head);
      front.style.height = small ? `${floor}px` : ''; front.classList.toggle('is-under', small);
      rows.forEach((el, r) => { el.style.top = `${head + ROWS[r].top * deep}px`; el.style.height = `${ROWS[r].tall * deep}px`; });
      front.style.setProperty('--from', `${(set.x - W * 0.05).toFixed(0)}px`); front.style.setProperty('--full', `${(set.x + W * 0.05).toFixed(0)}px`);
      // the speaker's hand is at the side of the chart, and never over the figures: under the lowest of them, if that one is in sight
      const size = tall * (small ? 0.5 : 0.68), under = foot - set.h / 2 * wall.scale + point[1] * wall.scale, beside = head + deep * 0.3 - size * 0.556, tip = under < head - size * 0.1 ? Math.max(beside, under) : beside;
      Object.assign(who.style, { height: `${size}px`, left: `${Math.min(right + size * (small ? -0.02 : 0.09), W - size * 0.2) - size * 120 / 330}px`, top: `${tip - size * 0.064}px` });
      Object.assign(glow.style, { left: `${mid}px`, top: `${set.y + set.h / 2 + wall.y}px`, width: `${set.w * 1.9}px` });
      if (!words) return;
      // the window in the wall takes what is free above the words
      const top = parseFloat(getComputedStyle(words.parentElement).paddingTop), free = text - top - 30, high = Math.min(free, H * 0.48);
      pane.style.display = small || high < 150 ? 'none' : ''; pane.style.height = `${high}px`; pane.style.top = `${top + Math.max(0, (free - high) / 2)}px`;
    },
    warm() { warming = 60; },
    show(t, soon) {
      if (warming) { warming -= 1; soon = true; }
      const on = t > 0.001 || soon, least = soon ? 0.002 : 0; // at nothing at all, a browser wouldn't draw it
      if (on !== shown) { shown = on; back.style.visibility = front.style.visibility = on ? 'visible' : 'hidden'; if (on && words) tell(); }
      if (!on) return;
      if (calls < 60) { calls = t > 0.001 ? 60 : calls + 1; pieces.forEach((el, i) => { el.style.display = calls > i * 10 ? '' : 'none'; }); }
      back.style.opacity = clamp(t * 1.3 - 0.3, least, 1); front.style.opacity = clamp(t * 2.2, least, 1);
      rows.forEach((el, r) => { el.style.transform = `translate3d(0, ${((1 - easeOut(t)) * ROWS[r].rise * deep).toFixed(1)}px, 0)`; });
      who.style.opacity = clamp(t * 2 - 1, least, 1); who.style.transform = `translate3d(${lerp(26, 0, easeOut(clamp(t * 2 - 1, 0, 1))).toFixed(1)}px, 0, 0)`;
    },
  };
}

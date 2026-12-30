// The case study's scroll: an opening that folds away into the first scene, and the seven scenes
// of the tour. One browser window runs through all of it, so nothing ever cuts.
import { $, $$, clamp, easeInOut, lerp, loop, onResize, reducedMotion, watch } from '../util.js';
import { createFilm, TOUR } from './film.js';
import { backLink, contact, liveFrame } from './live.js';

export const DEPTH = 1800; // the perspective the window is seen in

/** Where a point of the window lands once the window is turned: [x, y], both measured from the window's own centre. Angles are in degrees. */
export function land(px, py, { scale = 1, rx = 0, ry = 0, rz = 0 }) {
  const [X, Y, Z] = [rx, ry, rz].map((d) => d * Math.PI / 180), a = px * scale, b = py * scale;
  const x = a * Math.cos(Z) - b * Math.sin(Z), y = a * Math.sin(Z) + b * Math.cos(Z), back = -x * Math.sin(Y);
  const near = DEPTH / (DEPTH - (y * Math.sin(X) + back * Math.cos(X)));
  return [x * Math.cos(Y) * near, (y * Math.cos(X) - back * Math.sin(X)) * near];
}
/** The edges of a turned window of w by h, measured from its own centre. */
export function outline({ w, h }, pose) {
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => land(u * w / 2, v * h / 2, pose)), xs = corners.map((c) => c[0]), ys = corners.map((c) => c[1]);
  return { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) };
}

/**
 * opening: {
 *   pose(k, room)  where the window is as k runs from 0 (the opening) to 1 (the tour):
 *                  { settled, x, y, scale, rx, ry, rz }, settled being how much of the tour's own pose to use
 *   paint(k, seconds, room, turn)  everything else it draws; turn is the window's own transform
 * }
 * room: { W, H, small, set } is the stage, whether it's one narrow column, and the window's own place
 * in it: { x, y, w, h }.
 */
export function startTour(opening) {
  const nav = $('#nav'), film = $('#opening'), stage = $('#stage'), set = $('#set'), rig = $('#rig'), open = $('#open'), light = $('#light'), words = $$('#words article');
  const sections = $$('[data-theme]'), links = $$('[data-nav]');
  backLink(nav);
  liveFrame($('#live'));
  contact($('#contact'));
  const lead = parseFloat(getComputedStyle(film).getPropertyValue('--lead')), length = lead + TOUR.length;
  const cinema = createFilm($('#screen'), TOUR);
  const tall = matchMedia('(max-width: 900px) and (orientation: portrait)'); // one column: the window above the words
  const room = { W: 1, H: 1, small: false, set: { x: 0, y: 0, w: 1, h: 1 } };
  let now = 0, want = 0, seconds = 0, drawn = 0, wall = 1; // wall: how much of the opening's own colour is still up

  function readNav() {
    const under = sections.findLast((s) => s.getBoundingClientRect().top <= 34) ?? sections[0], end = film.getBoundingClientRect().bottom, here = under !== film ? under.id : now > lead ? 'film' : '';
    links.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === here));
    // what is behind the nav: how far down it the tour still reaches, and how much of the opening's colour is up
    nav.style.setProperty('--edge', `${clamp(end, 0, 120).toFixed(1)}px`);
    nav.style.setProperty('--wall', wall.toFixed(3));
    nav.classList.toggle('is-past', under !== film); nav.classList.toggle('is-down', wall < 0.6); nav.classList.toggle('is-over', end < innerHeight - 1);
  }
  function project() {
    const k = clamp(now / lead, 0, 1), at = clamp(now - lead, 0, TOUR.length - 0.001), i = Math.floor(at);
    cinema.show(at);
    words.forEach((w, n) => { w.classList.toggle('is-on', n === i && k > 0.84); w.classList.toggle('is-past', n < i); });
    const dusk = easeInOut(clamp((k - 0.3) / 0.55, 0, 1));
    wall = 1 - dusk;
    stage.style.setProperty('--wall', wall.toFixed(3));
    const flat = reducedMotion() || room.small, sway = Math.sin((at / TOUR.length) * Math.PI * 3);
    const rest = flat ? { rx: 0, ry: 0 } : { rx: 3.5 * Math.cos(at * 1.3), ry: -9 * sway - 2 };
    const turn = opened(opening.pose(k, room), rest);
    if (k < 1 || drawn < 1) { opening.paint(k, seconds, room, turn); drawn = k; }
    rig.style.transform = turn;
    light.style.opacity = dusk;
    light.style.transform = `translate3d(${(flat ? 0 : sway * 0.09 * room.set.w).toFixed(1)}px, 0, 0)`;
  }
  /** The window's transform on its way from the opening's pose to the tour's. */
  function opened(p, rest) {
    const s = p.settled;
    return `translate3d(${lerp(p.x, 0, s).toFixed(1)}px, ${lerp(p.y, 0, s).toFixed(1)}px, 0) perspective(${DEPTH}px) rotateX(${lerp(p.rx, rest.rx, s).toFixed(2)}deg) rotateY(${lerp(p.ry, rest.ry, s).toFixed(2)}deg) rotateZ(${lerp(p.rz, 0, s).toFixed(2)}deg) scale(${lerp(p.scale, 1, s).toFixed(4)})`;
  }
  function read() {
    const r = film.getBoundingClientRect();
    want = Math.min(clamp(-r.top / (r.height - innerHeight), 0, 1) * length, length - 0.001);
    // without motion, each scene is shown finished
    if (reducedMotion()) {
      now = want < lead * 0.5 ? 0 : lead + Math.floor(Math.max(0, want - lead)) + 0.7;
      project();
    }
    readNav();
  }
  function measure() {
    Object.assign(room, { W: stage.clientWidth, H: open.clientHeight, small: tall.matches, set: { x: set.offsetLeft, y: set.offsetTop, w: set.offsetWidth, h: rig.offsetHeight } });
    cinema.resize();
    opening.resize?.(room);
    read(); project();
  }
  const roll = loop((dt) => { seconds += dt; now += (want - now) * (1 - Math.exp(-dt * 12)); if (Math.abs(want - now) < 0.0004) now = want; project(); readNav(); });

  addEventListener('scroll', read, { passive: true });
  onResize(stage, measure);
  document.fonts.addEventListener('loadingdone', measure); // the words change size when their typeface arrives
  measure();
  now = want; project(); readNav();
  if (!reducedMotion()) watch(film, { enter: () => roll.start(), leave: () => roll.stop() });
  // a link to the tour moves the keyboard there too, so the next Tab goes on and not back to the opening
  $$('a[href="#film"]').forEach((a) => a.addEventListener('click', () => requestAnimationFrame(() => $('#words').focus({ preventScroll: true }))));
  // the opening's own links live behind the tour once it has folded away: tabbing back to one brings it back
  open.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && want > lead * 0.3) scrollTo({ top: 0, behavior: 'instant' }); });
  return { refresh: measure };
}

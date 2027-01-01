// The case study's tour: an opening that folds away into the first scene as the page is scrolled, and then a film of the
// site that plays by itself, with its scenes named along the bottom. One browser window runs through all of it, so nothing ever cuts.
import { $, $$, clamp, easeInOut, lerp, loop, onResize, reducedMotion, watch } from '../util.js';
import { createDrive } from './drive.js';
import { createFilm } from './film.js';
import { contact, liveFrame } from './live.js';

export const DEPTH = 1800; // the perspective the window is seen in
const LEANS = [[3, -9], [2.5, -6], [2, 4], [2.5, -5], [2, 4], [2.5, -6], [2.5, 4], [2, -4]]; // how the window is turned in each scene, in degrees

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
 * room: { W, H, top, small, set } is the stage, where the nav ends in it, whether it's one narrow column, and the
 * window's own place in it: { x, y, w, h }.
 * scenes: the scenes of the film, one for each article of #words.
 * ending: for a last scene with a place of its own: { pose(room), place(room, pose, point), show(t, soon) }, point being where the scene's own point is in the window, t how much of it is there, and soon whether it is next.
 */
export function startTour(opening, scenes, ending) {
  const nav = $('#nav'), section = $('#opening'), fold = $('#film'), stage = $('#stage'), set = $('#set'), rig = $('#rig'), open = $('#open'), light = $('#light'), strip = $('#strip'), words = $$('#words article');
  const sections = $$('[data-theme]'), links = $$('[data-nav]'), LAST = scenes.length - 1, calm = reducedMotion();
  liveFrame($('#live'));
  contact($('#contact'));
  const film = createFilm($('#screen'), scenes), tall = matchMedia('(max-width: 900px) and (orientation: portrait)'); // one column: the window above the words
  const room = { W: 1, H: 1, top: 0, small: false, set: { x: 0, y: 0, w: 1, h: 1 } }, lean = [0, 0];
  let now = 0, want = 0, lead = 1, seconds = 0, drawn = 0, wall = 1, seat = 0; // how far the page has been scrolled through the opening, how long the opening is, and how much of its own colour is still up

  const shots = scenes.map(({ title }, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.append(document.createElement('i'), Object.assign(document.createElement('span'), { textContent: title }));
    b.addEventListener('click', () => { drive.pick(i); if (calm) project(); });
    return b;
  });
  $('.film__shots', strip).replaceChildren(...shots);
  const drive = createDrive(film, scenes, strip);

  function readNav() {
    const under = sections.findLast((s) => s.getBoundingClientRect().top <= 34) ?? sections[0], end = section.getBoundingClientRect().bottom, here = under !== section ? under.id : now >= lead - 2 ? 'film' : '';
    links.forEach((a) => a.classList.toggle('is-active', a.dataset.nav === here));
    // what is behind the nav: how far down it the tour still reaches, and how much of the opening's colour is up
    nav.style.setProperty('--edge', `${clamp(end, 0, 120).toFixed(1)}px`);
    nav.style.setProperty('--wall', wall.toFixed(3));
    nav.classList.toggle('is-past', under !== section); nav.classList.toggle('is-down', wall < 0.6); nav.classList.toggle('is-over', end < innerHeight - 1);
  }
  function project(dt = 0) {
    const k = clamp(now / lead, 0, 1), there = k > 0.84; // the opening has folded into the first scene
    film.cover(k <= 0.66);
    drive.run(dt, there);
    const { scene: n, time } = drive;
    words.forEach((w, i) => { w.classList.toggle('is-on', i === n && there); w.classList.toggle('is-past', i < n); });
    strip.classList.toggle('is-on', there);
    shots.forEach((b, i) => { b.style.setProperty('--p', `${(i < n ? 100 : i > n ? 0 : drive.part * 100).toFixed(1)}%`); if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    // in the last scene the window goes to its place on the wall
    const seated = ending && n === LAST ? calm ? 1 : clamp((time - 0.3) / 1.5, 0, 1) : 0;
    seat = calm ? seated : seat + clamp(seated - seat, -dt * 2.4, dt * 2.4);
    const s = easeInOut(seat), up = ending?.pose(room) ?? { y: 0, scale: 1 }, flat = calm || room.small, dusk = easeInOut(clamp((k - 0.3) / 0.55, 0, 1));
    wall = 1 - dusk;
    stage.style.setProperty('--wall', wall.toFixed(3));
    lean.forEach((v, i) => { lean[i] = lerp(v, flat || n === LAST ? 0 : LEANS[n][i], 1 - Math.exp(-dt * 1.9)); });
    const turn = opened(opening.pose(k, room), { rx: lean[0], ry: lean[1], y: up.y * s, scale: lerp(1, up.scale, s) });
    if (k < 1 || drawn < 1) { opening.paint(k, seconds, room, turn); drawn = k; }
    rig.style.transform = turn;
    light.style.opacity = dusk * (1 - s * 0.6);
    light.style.transform = `translate3d(${(lean[1] * -0.012 * room.set.w).toFixed(1)}px, 0, 0)`;
    ending?.show(s, n > LAST - 2 || (n === LAST - 2 && time > scenes[n].done)); // got ready while nothing else moves
  }
  /** The window's transform on its way from the opening's pose to the tour's. */
  function opened(p, rest) {
    const s = p.settled;
    return `translate3d(${lerp(p.x, 0, s).toFixed(1)}px, ${lerp(p.y, rest.y, s).toFixed(1)}px, 0) perspective(${DEPTH}px) rotateX(${lerp(p.rx, rest.rx, s).toFixed(2)}deg) rotateY(${lerp(p.ry, rest.ry, s).toFixed(2)}deg) rotateZ(${lerp(p.rz, 0, s).toFixed(2)}deg) scale(${lerp(p.scale, rest.scale, s).toFixed(4)})`;
  }
  function read() {
    want = clamp(-section.getBoundingClientRect().top, 0, lead);
    if (calm) { now = want < lead * 0.5 ? 0 : lead; project(); } // without motion, the opening is either there or gone
    readNav();
  }
  function measure() {
    lead = fold.offsetTop;
    Object.assign(room, { W: stage.clientWidth, H: open.clientHeight, top: parseFloat(getComputedStyle(stage).paddingTop), small: tall.matches, set: { x: set.offsetLeft, y: set.offsetTop, w: set.offsetWidth, h: rig.offsetHeight } });
    film.resize();
    opening.resize?.(room);
    ending?.place(room, ending.pose(room), film.find(LAST, scenes[LAST].point));
    read(); project();
  }
  const roll = loop((dt) => { seconds += dt; now += (want - now) * (1 - Math.exp(-dt * 12)); if (Math.abs(want - now) < 0.4) now = want; project(dt); readNav(); });

  addEventListener('scroll', read, { passive: true });
  onResize(stage, measure);
  document.fonts.addEventListener('loadingdone', measure); // the words change size when their typeface arrives
  measure();
  now = want; project(); readNav();
  if (!calm) watch(section, { enter: () => roll.start(), leave: () => roll.stop() });
  // a link to the tour moves the keyboard there too, so the next Tab goes on and not back to the opening
  $$('a[href="#film"]').forEach((a) => a.addEventListener('click', () => requestAnimationFrame(() => $('#words').focus({ preventScroll: true }))));
  // the opening's own links live behind the tour once it has folded away: tabbing back to one brings it back
  open.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible') && want > lead * 0.3) scrollTo({ top: 0, behavior: 'instant' }); });
  return { refresh: measure };
}

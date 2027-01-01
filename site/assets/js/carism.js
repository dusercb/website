// The opening: the site tilted back like a model on a table, with the bars of its spending chart
// standing up off the page. Scrolling folds them flat, turns the page to face you, and starts
// the tour. The bars are cut from the real screenshot, so they fold back exactly into place.
import { $, clamp, easeInOut, lerp, reducedMotion } from './util.js';
import { handover } from './carism/handover.js';
import { hall } from './carism/hall.js';
import { scenes } from './carism/scenes.js';
import { land, outline, startTour } from './carism/tour.js';

const PAGE = { w: 1632, h: 1020 }, FLOOR = 832; // the screenshot, and the chart's zero line in it
const DEEP = 0.72; // how deep a bar is, for its width
const COLOURS = ['#56b4e9', '#0072b2', '#e69f00', '#d55e00', '#cc79a7'];
const BARS = [ // left, right and top edges in the screenshot, and the £bn in each part from the ground up
  [565, 676, 783, [1.8, 6.2, 10.0, 5.2, 0]],
  [766, 877, 720, [3.4, 16.2, 19.6, 12.7, 0.8]],
  [968, 1078, 608, [3.4, 36.9, 32.5, 31.1, 0.8]],
  [1169, 1280, 550, [3.4, 36.9, 47.5, 43.4, 0.8]],
  [1370, 1481, 499, [3.4, 36.9, 61.2, 53.2, 0.8]],
];
const shade = (hex, by) => `rgb(${[1, 3, 5].map((i) => Math.round(clamp(parseInt(hex.slice(i, i + 2), 16) * by, 0, 255)))})`;
const el = (cls, into) => { const i = document.createElement('i'); i.className = cls; into.append(i); return i; };

/* the page with its bars cut out, and the bars */
const rig = $('#rig'), screen = $('#screen'), name = $('.open__name'), say = $('.open__say'), BAR = 38; // BAR: the window's own bar, above the page
const file = (name) => `/assets/img/carism/${name}.webp`;
const bare = Object.assign(new Image(PAGE.w, PAGE.h), { className: 'film__bare', alt: '', src: file('spending-bare') }), bars = Object.assign(new Image(), { src: file('spending-bars') });
screen.append(bare);
const pop = document.createElement('div');
pop.className = 'pop'; pop.setAttribute('aria-hidden', 'true'); pop.style.visibility = 'hidden';
rig.after(pop);
// every face is put in its place by a transform of its own, and stacked by hand: not every browser nests one 3D thing in another
const towers = BARS.map(([x0, x1, top, parts], n) => {
  const [hole, dark, roof, side, front] = ['hole', 'shade', 'roof', 'side', 'front'].map((k) => el(`tower__${k}`, pop)), all = parts.reduce((a, b) => a + b);
  [roof, side, front].forEach((e) => { e.style.zIndex = 2 + BARS.length - n; }); // seen from the left, so those on the left are nearer; a roof tipped out of sight is behind its own side
  let up = 0;
  const bands = parts.map((v, i) => { const from = up / all * 100; up += v; return `${shade(COLOURS[i], 0.62)} ${from.toFixed(2)}% ${(up / all * 100).toFixed(2)}%`; });
  side.style.background = `linear-gradient(0deg, ${bands.join(', ')})`;
  roof.style.background = `linear-gradient(120deg, ${shade(COLOURS[parts[4] ? 4 : 3], 1.02)}, ${shade(COLOURS[parts[4] ? 4 : 3], 1.16)})`;
  front.style.backgroundImage = `url(${bars.src})`;
  return { x0, x1, top, hole, dark, roof, side, front, faces: [hole, dark, roof, side, front], shown: true, x: 0, y: 0, w: 1, h: 1 };
});

/* where the picture sits in the window: a narrow window looks at the chart, a wide one sees the page */
let picture = { w: 1, left: 0, top: 0 }, middle = { x: 0, y: 0 }; // middle: of the window, which is what it turns about
const measure = (e, w, h) => Object.assign(e.style, { width: `${w}px`, height: `${h}px` });
let hero = { x: 0, y: 0, scale: 1 };
const lie = { rx: 55, rz: -31 }; // how the page lies on the table, in degrees
function resize({ W, H, small, set }) {
  const w0 = screen.clientWidth, h0 = screen.clientHeight, w = Math.max(w0 * (small ? 1 : 1.16), h0 * PAGE.w / PAGE.h), h = w * PAGE.h / PAGE.w, q = w / PAGE.w;
  picture = { w, left: clamp(w0 / 2 - (small ? 0.688 : 0.62) * w, w0 - w, 0), top: clamp(h0 / 2 - 0.6 * h, h0 - h, 0) };
  Object.assign(bare.style, { width: `${w}px`, transform: `translate(${picture.left}px, ${picture.top}px)` });
  middle = { x: set.w / 2, y: set.h / 2 };
  for (const t of towers) {
    const x = picture.left + t.x0 * q, y = picture.top + t.top * q, tw = (t.x1 - t.x0) * q, th = (FLOOR - t.top) * q;
    Object.assign(t, { x, y, w: tw, h: th, shown: x > -2 && x + tw < w0 + 2 });
    for (const e of t.faces) { e.style.display = t.shown ? '' : 'none'; measure(e, tw, th); }
    t.side.style.width = `${tw * DEEP}px`;
    t.front.style.backgroundSize = `${w}px auto`; t.front.style.backgroundPosition = `${picture.left - x}px ${picture.top - y}px`;
  }
  const cx = set.x + set.w / 2, cy = set.y + set.h / 2;
  if (small) { // under the words, the page running off the sides and the row of bars just inside them
    const top = say.offsetTop + say.offsetHeight, room = H - top, up = towers.filter((t) => t.shown);
    const foot = (x, scale) => land(picture.left + x * q - w0 / 2, picture.top + FLOOR * q + set.h / 2 - h0, { ...lie, scale })[0]; // where a point on the chart's zero line lands
    let scale = clamp(room / (set.h * 0.78), 0.8, 1.15);
    scale *= Math.min(1, 0.8 * W / (foot(up.at(-1).x1, scale) - foot(up[0].x0, scale)));
    hero = { scale, x: W * 0.935 - foot(up.at(-1).x1, scale) - cx, y: Math.max(top + room * 0.6, top + 0.34 * scale * set.h) - cy };
    return;
  }
  // under the name, as large as fits, running off the right-hand edge
  const top = name.offsetTop + name.offsetHeight, room = H - top;
  let scale = 1, o;
  for (let n = 0; n < 6; n++) { o = outline(set, { ...lie, scale }); scale *= Math.min((H < 520 ? 0.64 : 0.74) * W / (o.r - o.l), 1.12 * room / (o.b - o.t)); }
  hero = { scale, x: 1.037 * W - o.r - cx, y: top + Math.max(0, room - (o.b - o.t)) * 0.4 - o.t - cy };
}

/* the pointer turns the model a little; the page tips back and the bars go up one after another on arrival */
const aim = { x: 0, y: 0 }, held = { x: 0, y: 0 };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
const spring = (t) => (t >= 1 ? 1 : 1 - Math.exp(-6.2 * t) * Math.cos(8.5 * t)); // past the top, and back
let arrive = reducedMotion() || scrollY > innerHeight * 0.3 ? 9 : 0, then = 0, ready = false;
// the model waits for both of its pictures, so that its bars never stand on the wrong page
const show = () => { rig.style.visibility = ''; };
rig.style.visibility = 'hidden';

const room = hall($('#stage'), $('#words'));
const tour = startTour({
  resize,
  pose(k) {
    held.x += (aim.x - held.x) * 0.06; held.y += (aim.y - held.y) * 0.06;
    const tip = easeInOut(clamp(arrive / 1.5, 0, 1)), settled = easeInOut(clamp((k - 0.08) / 0.8, 0, 1));
    return { settled, x: hero.x, y: hero.y + (1 - tip) * 120, scale: hero.scale, rx: lerp(18, lie.rx, tip) - held.y * 4, ry: 0, rz: lerp(-6, lie.rz, tip) + held.x * 5 };
  },
  paint(k, seconds, _, turn) {
    if (ready) arrive += Math.min(0.05, seconds - then);
    then = seconds;
    if (k > 0.1) show(); // the tour never waits for the opening's pictures
    towers.forEach((t, i) => {
      const up = spring(clamp((arrive - 0.75 - i * 0.12) / 1.1, 0, 1)) * (1 - easeInOut(clamp((k - 0.05 - (4 - i) * 0.045) / 0.4, 0, 1)));
      t.front.style.setProperty('--lit', clamp(up, 0, 1).toFixed(2)); t.dark.style.opacity = clamp(up, 0, 1); t.hole.style.opacity = clamp(up * 3, 0, 1);
      if (!t.shown || !turn) return;
      const lies = `translate(${middle.x}px, ${middle.y}px) ${turn} translate(${(t.x - middle.x).toFixed(2)}px, ${(t.y + BAR - middle.y).toFixed(2)}px)`; // flat on the turned page
      // it turns up about its foot, and is a little taller than life while it stands
      const tall = 1 + 0.34 * clamp(up, 0, 1), deep = clamp(up, 0.001, 1), turned = up * Math.PI / 2;
      const stands = `${lies} translateY(${t.h}px) rotateX(${(-90 * up).toFixed(2)}deg) scale3d(1, ${tall.toFixed(3)}, ${deep.toFixed(3)}) translateY(${-t.h}px)`;
      // while it leans back, its far corner would dip under the page: the body stops where the page begins
      const dip = Math.max(0, deep * Math.cos(turned) / (tall * Math.max(1e-6, Math.sin(turned)))), body = Math.min(t.w * DEEP, dip ? t.h / dip : Infinity);
      t.side.style.clipPath = `polygon(0 0, ${body.toFixed(2)}px 0, ${body.toFixed(2)}px ${(t.h - dip * body).toFixed(2)}px, 0 ${t.h}px)`; t.roof.style.height = `${body.toFixed(2)}px`;
      t.hole.style.transform = lies;
      t.dark.style.transform = `${lies} translate(${t.w / 2}px, ${t.h}px) skewX(-40deg) scaleY(${(up * 0.62).toFixed(3)}) translate(${-t.w / 2}px, ${-t.h}px)`;
      t.front.style.transform = stands; t.side.style.transform = `${stands} rotateY(90deg)`; t.roof.style.transform = `${stands} rotateX(-90deg)`;
    });
    // the page has turned to face you: the first scene shows through it
    const gone = clamp((k - 0.56) / 0.2, 0, 1);
    bare.style.opacity = pop.style.opacity = 1 - gone; bare.style.visibility = pop.style.visibility = ready && gone < 1 ? '' : 'hidden';
    const off = easeInOut(clamp(k / 0.5, 0, 1));
    name.style.transform = `translateY(${(-off * 62).toFixed(1)}vh)`;
    say.style.transform = `translateY(${(-off * 34).toFixed(1)}vh)`; say.style.opacity = 1 - clamp((k - 0.1) / 0.3, 0, 1); say.style.pointerEvents = k > 0.3 ? 'none' : '';
  },
}, scenes('excel reform rules back compare ahead take parliament'), room);
setTimeout(() => { if (scrollY < innerHeight * 0.4) room.warm(); }, 4000); // while the opening is at rest
handover();
document.documentElement.classList.add('is-ready');
Promise.all([bare.decode(), bars.decode()]).then(() => { ready = true; tour.refresh(); }, () => {}).then(show);
setTimeout(show, 8000);

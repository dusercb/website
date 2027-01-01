// The hand-over: four panels, each with one of the things the client was given, drawn as a sheet
// that stands in it. Each plays once as it comes into view, and again when it is pointed at.
// The sheets are illustrations and hidden from screen readers: the words beside them say the same.
// Nothing is nested in 3D: every sheet has a transform of its own and is stacked by z-index, so it
// looks the same in every browser.
import { $$, clamp, easeInOut, easeOut, lerp, loop, onResize, reducedMotion, watch } from '../util.js';
import { DEPTH } from './tour.js';

const part = (t, from, to) => easeInOut(clamp((t - from) / (to - from), 0, 1));
const sized = { w: 340, h: 290 }; // as carism-handover.css draws them, before they are scaled to fit their panel

function sheet(name, title, note, rows) {
  const e = document.createElement('div');
  e.className = `sheet sheet--${name}`;
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = `<p>${title}<small>${note}</small></p><ul>${rows.map((row) => `<li>${row}</li>`).join('')}</ul>`;
  const lines = [...e.querySelectorAll('li')];
  /** Lights the rows one after another as t runs from 0 to 1. */
  return { e, lines, run(t) { lines.forEach((li, i) => li.classList.toggle('is-lit', t * lines.length > i + 0.5)); } };
}

// what the site has for each level of pay. The first is the legal minimum, which went up in April 2026
const PAY = [['National Living Wage', 12.21], ['Real Living Wage', 13.72], ['Nordic-level pay', 17.8]], EDITED = 0, TO = 12.71;
const pounds = (v) => `£${v.toFixed(2)}`, reach = (v) => `${((v - 10) / 8.2 * 100).toFixed(1)}%`;

/** A small file of numbers, one of which gets changed as t runs from 0 to 1. */
function createNumbers() {
  const { e, lines } = sheet('numbers', 'Care workers’ pay, an hour', 'Illustration', PAY.map(([name, v]) => `<b>${name}</b><span>${pounds(v)}</span><i style="width:${reach(v)}"></i>`));
  const row = lines[EDITED], cell = row.querySelector('span'), bar = row.querySelector('i'), from = PAY[EDITED][1], text = pounds(TO);
  return {
    e,
    run(t) {
      const typed = clamp((t - 0.2) / 0.5, 0, 1), grown = clamp((t - 0.7) / 0.3, 0, 1);
      cell.textContent = t < 0.2 ? pounds(from) : text.slice(0, Math.max(1, Math.round(typed * text.length)));
      row.classList.toggle('is-lit', t > 0.08);
      row.classList.toggle('is-typing', t >= 0.2 && t < 1);
      bar.style.width = reach(from + (TO - from) * grown * grown * (3 - 2 * grown));
    },
  };
}

const TICK = '<i><svg viewBox="0 0 20 20"><path d="m4 10.5 4 4 8-9" pathLength="1"/></svg></i>';

/** A tutorial, with its steps ticked off one by one. */
const createTutorial = () => sheet('steps', 'Tutorial', 'Start here', ['Set it up', 'See how it works', 'Find the right file', 'Make a change', 'Check it and save it'].map((step) => TICK + step));

/** The six guides, as a page of contents. */
const createGuides = () => sheet('guides', 'Guides', '', ['How it works', 'Changing the site', 'Updating the data', 'The calculations', 'Running the checks', 'Hosting it'].map((title, i) => `<b>${i + 1}</b>${title}`));

/** The checks that run on every change. */
const createChecks = () => sheet('checks', 'On every change', '', ['Same answers as Excel', 'Tidy code', 'Starts up cleanly'].map((check) => TICK + check));

/** The site in a window of its own. */
function createWindow() {
  const e = document.createElement('div');
  e.className = 'film__browser'; e.setAttribute('aria-hidden', 'true');
  e.innerHTML = '<div class="film__bar"><i></i><i></i><i></i><span>carism.streamlit.app</span></div><img src="/assets/img/carism/home.webp" width="1632" height="1020" alt="">';
  return { e, run() {} };
}

/** What each panel shows, front to back; how many seconds it plays for; and how far its layers have closed up at t seconds. */
const SCENES = {
  tutorial: () => ({ layers: [createTutorial()], long: 2.6 }),
  guides: () => ({ layers: [createGuides()], long: 2.2 }),
  numbers: () => ({ layers: [createNumbers()], long: 2.4 }),
  whole: () => ({ layers: [createWindow(), createNumbers(), createGuides(), createChecks()], long: 2.2, shut: (t) => part(t, 0.9, 1.9) }),
};

/** Where layer n of a stack is, 0 being the front one. gap: how far apart they are. mid: the one the stack turns about. */
const layer = (n, { y, rx, ry, scale, gap, mid }) => `perspective(${DEPTH}px) translate3d(0, ${y.toFixed(1)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(4)}) translateZ(${((mid - n) * gap).toFixed(1)}px)`;

export function handover() {
  const still = reducedMotion();
  const near = new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting) { near.unobserve(s.target); build(s.target); } }), { rootMargin: '150% 0px' });
  /** Each panel's picture is made when the panel is a screen or so away, so that arriving on the page stays light. */
  function build(panel) {
    const n = $$('.panel').indexOf(panel), set = document.createElement('div'), { layers, long, shut = () => 1 } = SCENES[panel.dataset.panel]();
    set.className = 'panel__set';
    set.append(...layers.map((l) => l.e));
    layers.forEach(({ e }, i) => { e.style.zIndex = layers.length - i; });
    panel.prepend(set);
    const aim = [0, 0], held = [0, 0];
    let t = still ? long : 0, scale = 1, room = 1, wait = 0;
    function paint() {
      const up = easeOut(clamp(t / 0.9, 0, 1)), [x, y] = held, closed = shut(t);
      const view = { y: (1 - up) * room * 0.6, rx: 7 - y * 6, ry: 26 + x * 10 + (1 - up) * 34, scale: scale * lerp(0.84, 1, closed), gap: lerp(88, 7, closed), mid: (layers.length - 1) / 2 };
      layers.forEach(({ e, run }, i) => { e.style.transform = layer(i, view); run(layers.length > 1 ? 1 : clamp((t - 0.6) / (long - 0.8), 0, 1)); });
      set.style.opacity = up;
    }
    const play = loop((dt) => {
      wait = Math.max(0, wait - dt);
      if (!wait) t = Math.min(long, t + dt);
      held.forEach((v, i) => { held[i] = lerp(v, aim[i], 1 - Math.exp(-dt * 7)); });
      paint();
    });
    onResize(set, () => { room = set.clientHeight; scale = Math.min(set.clientWidth / (sized.w * 1.02), room / (sized.h * 1.12), 1.35); paint(); });
    if (still) return;
    // side by side they start one after another; stacked, each starts as it arrives
    let begun = false;
    watch(panel, { threshold: 0.35, enter: () => { if (!begun) { begun = true; wait = innerWidth > 900 ? n * 0.22 : 0; } play.start(); }, leave: () => play.stop() });
    panel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && t >= long) t = 0.5; });
    panel.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = panel.getBoundingClientRect(); aim[0] = (e.clientX - r.left) / r.width * 2 - 1; aim[1] = (e.clientY - r.top) / r.height * 2 - 1; });
    panel.addEventListener('pointerleave', () => { aim[0] = aim[1] = 0; });
  }
  $$('.panel').forEach((panel) => near.observe(panel));
}

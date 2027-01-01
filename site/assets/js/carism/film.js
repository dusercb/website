// A film of somebody using the site. Its pictures are the real thing: one sitting was photographed step by step
// (states.js). A change only ever shows the picture before it and the picture after it, so nothing else can flash by.
// Everything follows from the scene and the time in it, so the film can be played, stopped, or entered anywhere.
import { $, clamp, easeInOut, lerp } from '../util.js';
import { createInk, online } from './ink.js';
import { PAGES } from './states.js';

const FOLDER = '/assets/img/carism/film/', SITE = 'carism.streamlit.app', TITLES = { sheet: 'Excel workbook', book: 'spending-over-time.xlsx' };
const EDGES = [140, 1046]; // from the left of the chart of spending over time to the end of its labels
const UNDER = 18; // the pointer keeps just below the line it is reading, clear of the label
const GRIP = 0.2; // seconds the pointer still holds a slider for once it is where it should be
export const VEIL = { shut: 0.16, lift: 0.3 }; // seconds for white to come over the picture when a scene is picked, and to lift off it
const LONG = { cut: 0, fade: 0.1, page: 0.22, over: 0.75, off: 0.8, bars: 1.9, draw: 1.3 }; // how many seconds each kind of change takes

const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/** The camera sets off and arrives softly. */
const calm = (k) => { const v = clamp(k, 0, 1); return v * v * v * (v * (v * 6 - 15) + 10); };
/** A hand doesn't move in a straight line. */
const reach = (a, b, k) => { const e = easeInOut(clamp(k, 0, 1)), bow = Math.sin(Math.PI * e) * 0.07; return [lerp(a[0], b[0], e) + (b[1] - a[1]) * bow, lerp(a[1], b[1], e) - (b[0] - a[0]) * bow]; };
const div = (name) => Object.assign(document.createElement('div'), { className: name });

/**
 * screen: a box holding [data-ring] and [data-cursor], under a .film__bar with the window's name in its span.
 * scenes: see scenes.js. ready(k) fetches the pictures of a scene and says whether they are here, and seek(k, t) shows it t seconds in.
 */
export function createFilm(screen, scenes) {
  const cursor = $('[data-cursor]', screen), ring = $('[data-ring]', screen), still = $('.film__still', screen), title = $('.film__bar span', screen.parentElement), veil = div('film__veil'), pages = new Map();
  let W = 1, H = 1, narrow = false, covered = false, n = -1, t = 0, starts = [];
  const pick = (view) => (Array.isArray(view[0]) ? view[narrow ? 1 : 0] : view);
  screen.insertBefore(veil, ring);
  for (const weight of [400, 700]) document.fonts.load(`${weight} 14px "Film Figures"`); // now, and not in the middle of a scene
  if (still) still.style.opacity = 0; // it stands in for the film without JavaScript, and still describes it to a screen reader

  /* ---------------------------------------------------------------- the pictures */
  /** A page is two sheets of pictures, so that it can be in two states at once: the one before, and the one after over it. */
  function page(name) {
    if (pages.has(name)) return pages.get(name);
    const { size: [w, h], parts, states } = PAGES[name], frame = div('film__page'), world = div('film__world'), ink = createInk(w, h);
    world.style.cssText = `width:${w}px;height:${h}px`; frame.style.visibility = 'hidden';
    const sheets = [0, 1].map(() => {
      const box = div('film__sheet'), bits = parts.map(([, x, y, pw, ph]) => { const i = new Image(pw, ph); i.alt = ''; i.decoding = 'sync'; i.style.cssText = `left:${x}px;top:${y}px;visibility:hidden`; box.append(i); return i; });
      world.append(box); return { box, bits, state: null };
    });
    world.append(ink.svg); frame.append(world); screen.insertBefore(frame, veil);
    const p = { frame, world, ink, sheets, parts, states, w, h, here: [] }; pages.set(name, p);
    return p;
  }
  function fetched(at) {
    const [name, state] = at.split('/'), p = page(name);
    return p.states[state].reduce((all, b) => {
      if (p.here[b] === undefined) { p.here[b] = false; const done = () => { p.here[b] = true; }; Promise.all(p.sheets.map(({ bits }) => { bits[b].src = `${FOLDER}${p.parts[b][0]}.webp`; return bits[b].decode(); })).then(done, done); }
      return p.here[b] && all;
    }, true);
  }
  const steps = (k) => scenes[k].cues.filter(([, what]) => what === 'show').map((cue) => cue[2]);
  const first = (k) => (k ? steps(k - 1).at(-1) ?? first(k - 1) : scenes[0].state);
  const ready = (k) => [first(k), ...steps(k)].reduce((all, at) => fetched(at) && all, true);

  function put(sheet, state, states) { if (sheet.state !== state) { sheet.state = state; sheet.bits.forEach((i, b) => { i.style.visibility = states[state].includes(b) ? '' : 'hidden'; }); } }
  /** Shows a page f of the way from one state to another. edge: where the one after stops, if it is uncovered from the left. */
  function blend(p, before, after, f, edge) {
    // the sheet that is already showing the state before stays as it is, under the other one
    const [x, y] = p.sheets, over = p.sheets.find((s) => s.state === after) ?? (x.state === before ? y : x), under = over === x ? y : x;
    put(over, after, p.states);
    if (before !== after && (f < 1 || edge !== undefined)) put(under, before, p.states);
    under.box.style.zIndex = 1; under.box.style.opacity = 1; under.box.style.clipPath = '';
    over.box.style.zIndex = 2; over.box.style.opacity = f; over.box.style.clipPath = edge === undefined ? '' : `inset(0 ${(p.w - edge).toFixed(1)}px 0 0)`;
  }

  /* ---------------------------------------------------------------- the camera: it always fills the screen. view: [x, y, how much of the page's width is in view] */
  function lens(name, [x, y, wide]) { const { w, h } = page(name), k = Math.max(W / wide, W / w, H / h); return { k, x: clamp(W / 2 - x * k, W - w * k, 0), y: clamp(H / 2 - y * k, H - h * k, 0) }; }
  /** The nearest place to x that is on a whole pixel: an edge in the middle of one would let through what is under the picture. */
  const whole = (c, x) => (Math.round((c.x + x * c.k) * devicePixelRatio) / devicePixelRatio - c.x) / c.k;
  const onScreen = (c, [x, y]) => [c.x + x * c.k, c.y + y * c.k], onPage = (c, [x, y]) => [(x - c.x) / c.k, (y - c.y) / c.k];

  /* ---------------------------------------------------------------- the action: what each cue has done to a moment, s seconds after it */
  const acts = {
    look(m, s, view, long = 1) { m.view = mix(m.view, pick(view), calm(s / long)); },
    go(m, s, place, long = 0.8) { m.hand = reach(m.hand, place, s / long); },
    press(m, s) { m.press = s; },
    away(m) { m.hand = null; },
    drag(m, s, [from, to], long, values) { const k = easeInOut(clamp(s / long, 0, 1)); m.hand = mix(from, to, k); m.press = s; m.held = true; m.slide = { x: m.hand[0], value: lerp(...values, k), held: Math.min(clamp(s / 0.12, 0, 1), clamp((long + GRIP - s) / 0.1, 0, 1)) }; },
    trace(m, s, years, long) { m.year = lerp(...years, easeInOut(clamp(s / long, 0, 1))); const [x, y] = online(m.year); m.hand = [x, y + UNDER]; },
    show(m, s, to, how = 'fade', { long = LONG[how], view, bars } = {}) {
      const [name, state] = to.split('/'), at = m.hand && onScreen(lens(m.page, m.view), m.hand);
      Object.assign(m, { was: { page: m.page, state: m.state, view: m.view }, how, bars, long, u: long ? clamp(s / long, 0, 1) : 1, slide: null, year: null, held: false });
      if (name !== m.page) { m.view = pick(view); if (at) m.hand = onPage(lens(name, m.view), at); } // the hand stays where it is on the screen
      Object.assign(m, { page: name, state });
    },
  };
  function start(k) {
    if (!k) { const [name, state] = scenes[0].state.split('/'); return { page: name, state, view: pick(scenes[0].view), hand: scenes[0].hand }; }
    const { page: name, state, view, hand } = starts[k] ??= moment(k - 1, Infinity);
    return { page: name, state, view, hand };
  }
  function moment(k, at) {
    const m = { ...start(k), press: Infinity, was: null, u: 1, how: 'cut', held: false, slide: null, year: null };
    for (const [when, what, ...rest] of scenes[k].cues) if (at >= when) acts[what](m, at - when, ...rest);
    return m;
  }

  /* ---------------------------------------------------------------- putting it on the screen */
  function draw() {
    if (n < 0) return;
    const m = moment(n, t), { was, how, u } = m, on = page(m.page), e = calm(u), turning = was && was.page !== m.page && u < 1;
    let f = how === 'draw' ? 1 : u;
    if (how === 'bars' && u < 1) f = on.ink.draw('bars', ...m.bars, u * m.long, m.long); else on.ink.hide('bars');
    if (m.slide) on.ink.draw('slider', m.slide); else on.ink.hide('slider');
    if (m.year) on.ink.draw('label', m.year); else on.ink.hide('label');
    for (const [name, p] of pages) {
      const front = p === on, back = turning && name === was.page;
      p.frame.style.visibility = front || back ? '' : 'hidden';
      if (!front && !back) continue;
      const c = lens(name, front ? m.view : was.view), slides = front ? how === 'over' : how === 'off';
      p.world.style.transform = `translate(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px) scale(${c.k.toFixed(5)})`;
      if (back) blend(p, was.state, was.state, 1); else blend(p, was && !turning && was.page === name ? was.state : m.state, m.state, turning ? 1 : f, how === 'draw' && u < 1 ? whole(c, lerp(...EDGES, e)) : undefined);
      // one page gives way to another: it fades in over it, or slides up over it, or slides down off it
      p.frame.style.zIndex = turning && front !== (how === 'off') ? 2 : 1;
      p.frame.style.opacity = turning && front && how === 'page' ? u : 1;
      p.frame.style.transform = turning && slides ? `translateY(${((front ? 1 - e : e) * 100).toFixed(2)}%)` : '';
    }
    const at = m.hand && !covered && onScreen(lens(m.page, m.view), m.hand), r = clamp(m.press / 0.5, 0, 1);
    cursor.style.opacity = at ? 1 : 0; ring.style.opacity = at && r < 1 ? 1 - r : 0;
    if (at) {
      const put = `translate3d(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px, 0)`;
      cursor.style.transform = `${put} scale(${m.held || m.press < 0.1 ? 0.86 : 1})`; ring.style.transform = `${put} scale(${(0.3 + r * 1.4).toFixed(3)})`;
    }
    const name = covered ? SITE : TITLES[turning && u < 0.5 ? was.page : m.page] ?? SITE;
    if (title.textContent !== name) title.textContent = name;
  }

  return {
    ready,
    seek(k, at) { n = k; t = at; draw(); },
    resize() { W = screen.clientWidth; H = screen.clientHeight; narrow = W < 560; starts = []; draw(); },
    /** While something else is in the window, which shows the site. */
    cover(on) { if (on !== covered) { covered = on; draw(); } },
    /** Hides the picture behind white, from 0 to 1. */
    veil(k) { veil.style.opacity = k; },
    /** Where a place on the page a scene ends on is in the window, measured from the window's middle. */
    find(k, place) { const m = moment(k, Infinity), [x, y] = onScreen(lens(m.page, m.view), place); return [x - W / 2, y - H / 2 + (screen.parentElement.offsetHeight - H) / 2]; },
  };
}

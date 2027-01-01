// What is drawn over the pictures while something in them moves: the bars of a chart on their way from one step to
// the next, a slider being dragged, and the label that follows a line. At both ends it lines up with the pictures.
// Lines are thin rectangles here, and outlines are a shape inside another: the first real line that moves would hold up the browser for a tenth of a second.
import { clamp, easeInOut, lerp } from '../util.js';
import { CHARTS, COLOURS, LINE, RIGHT, TOP } from './charts.js';

const INK = 'rgb(29, 29, 29)', GREY = 'rgb(64, 64, 64)', BLUE = 'rgb(0, 114, 178)', ASIDE = 'rgb(248, 248, 247)'; // as the site has them
const SWAP = 0.4; // when one kind of chart gives way to another, as a share of the time it takes
const GAP = 0.4; // half the white line between the parts of a bar
const IN = 0.1, OUT = 0.24; // seconds for the drawing to come over the picture before, and to give way to the one after: nothing in it moves meanwhile

const put = (e, attrs) => { for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
const add = (into, name, attrs = {}) => into.appendChild(put(document.createElementNS('http://www.w3.org/2000/svg', name), attrs));
const list = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const part = (u, from, to) => easeInOut(clamp((u - from) / (to - from), 0, 1));
const show = (e, on) => { e.style.display = on ? '' : 'none'; };

/** A bar chart. draw() says how far the picture of the step after may show through outside the plot. */
function createBars(g) {
  const paper = add(g, 'rect', { fill: '#fff', x: 399, y: TOP - 2, width: RIGHT + 2 - 399 });
  const scales = list(2, () => list(10, () => { const e = add(g, 'g'); return { e, line: add(e, 'rect', { fill: 'rgb(230, 230, 230)', height: 1, 'shape-rendering': 'crispEdges' }), mark: add(e, 'rect', { fill: GREY, width: 4, height: 1, 'shape-rendering': 'crispEdges' }), say: add(e, 'text', { 'text-anchor': 'end', 'font-size': 12.5, fill: INK }) }; }));
  const towers = list(5, () => ({ back: add(g, 'rect', { fill: '#fff' }), parts: list(5, () => add(g, 'rect')) }));
  const ground = add(g, 'rect', { fill: GREY, height: 1, 'shape-rendering': 'crispEdges' }), side = add(g, 'rect', { fill: GREY, width: 1, y: TOP, 'shape-rendering': 'crispEdges' });
  for (const t of towers) Object.assign(t, { halo: add(g, 'circle', { r: 4.25, fill: '#fff' }), dot: add(g, 'circle', { r: 2.75, fill: INK }), say: add(g, 'text', { 'text-anchor': 'middle', 'font-size': 13, fill: INK }) });

  return (from, to, s, long) => {
    const a = CHARTS[from], b = CHARTS[to], same = a.kind === b.kind, more = b.unit < a.unit, u = clamp((s - IN) / (long - IN - OUT), 0, 1);
    // the scale and the bars take turns, or the change could hardly be seen: more to show needs room first, and less is brought closer after
    const turn = same ? part(u, ...(more ? [0, 0.4] : [0.56, 1])) : u < SWAP ? 0 : 1, grown = same ? part(u, ...(more ? [0.34, 1] : [0, 0.46])) : u < SWAP ? 1 - part(u, 0, SWAP) : part(u, SWAP, 1);
    const on = turn ? b : a, left = lerp(a.left, b.left, turn), zero = on.zero, wide = lerp(a.wide, b.wide, turn), unit = a.unit * (b.unit / a.unit) ** turn;
    const bars = same ? a.bars.map((p, i) => p.map((v, k) => lerp(v, b.bars[i][k], k ? grown : turn))) : on.bars.map(([x, ...parts]) => [x, ...parts.map((v) => v * grown)]);

    put(paper, { height: zero + 3.5 - TOP });
    put(ground, { x: left - 1, y: zero, width: RIGHT + 1 - left }); put(side, { x: left - 1, height: zero + 0.5 - TOP });
    [a, b].forEach((c, n) => scales[n].forEach(({ e, line, mark, say }, i) => {
      const y = zero - i * c.step * unit, o = n ? clamp(turn * 2 - 0.9, 0, 1) : 1 - clamp(turn * 2, 0, 1);
      show(e, o > 0 && y > TOP);
      if (o <= 0 || y <= TOP) return;
      put(line, { x: left, y: y - 0.5, width: i ? RIGHT - left : 0 }); put(mark, { x: left - 5, y: y - 0.5 }); put(say, { x: left - 7.5, y: y + 4.38 }); say.textContent = i * c.step; e.style.opacity = o;
    }));
    towers.forEach(({ back, parts, halo, dot, say }, i) => {
      const [x, ...values] = bars[i] ?? [0]; let y = zero, all = 0;
      parts.forEach((rect, k) => { const v = values[k] ?? 0, high = v * unit; show(rect, high > 0.01); if (high > 0.01) { y -= high; all += v; put(rect, { x: x + GAP, y: y + GAP, width: wide - 2 * GAP, height: Math.max(0, high - 2 * GAP), fill: COLOURS[on.kind][k] }); } });
      show(back, all); if (all) put(back, { x: x - GAP, y: y - GAP, width: wide + 2 * GAP, height: zero - y + 2 * GAP });
      const there = values.length && (same || grown > 0.02); show(halo, there); show(dot, there); show(say, there);
      if (there) { put(halo, { cx: x + wide / 2, cy: y }); put(dot, { cx: x + wide / 2, cy: y }); put(say, { x: x + wide / 2, y: y - 8.62 }); say.textContent = all.toFixed(1); }
    });
    g.style.opacity = Math.min(clamp(s / IN, 0, 1), clamp((long - s) / OUT, 0, 1));
    return same ? clamp((s - IN) / 0.2, 0, 1) : clamp((u - SWAP) * long / 0.16 + 0.5, 0, 1);
  };
}

/** A slider: its track, its thumb, and the value over it. */
function createSlider(g) {
  const y = 387, [from, to] = [36, 264];
  add(g, 'rect', { fill: ASIDE, x: 24, y: 357, width: 250, height: 39 }); add(g, 'rect', { fill: 'rgb(169, 169, 162)', 'fill-opacity': 0.25, x: from, y: y - 2, width: to - from, height: 4 });
  const done = add(g, 'rect', { fill: BLUE, x: from, y: y - 2, height: 4 }), ring = add(g, 'circle', { cy: y, r: 9.2, fill: BLUE, 'fill-opacity': 0.5 }), thumb = add(g, 'circle', { cy: y, r: 6, fill: BLUE }), say = add(g, 'text', { y: 374, 'text-anchor': 'middle', 'font-size': 14, fill: BLUE });
  return ({ x, value, held }) => {
    const text = `${Math.round(value / 5) * 5}%`; // it goes in steps of five
    put(done, { width: x - from }); put(ring, { cx: x }); put(thumb, { cx: x }); ring.style.opacity = held;
    if (say.textContent !== text) say.textContent = text;
    put(say, { x: Math.min(x, 270 - text.length * 3.48 - 2.3) });
  };
}

/** A flag pointing left at its origin, and ending at x. by: how far outside its outline. */
const flag = (x, by) => `M${-by * Math.SQRT2} 0 ${6 - by} ${6 + by * (Math.SQRT2 - 1)}V${19.95 + by}H${(x + by).toFixed(2)}V${-19.95 - by}H${6 - by}V${-6 - by * (Math.SQRT2 - 1)}Z`;

/** The label of a year on the line. */
function createLabel(g) {
  const edge = add(g, 'path', { fill: 'rgb(95, 95, 95)' }), box = add(g, 'path', { fill: '#fff' }), name = add(g, 'text', { x: 9, y: -3.95, 'font-size': 13, 'font-weight': 700, fill: INK }), say = add(g, 'text', { x: 9, y: 12.95, 'font-size': 13, fill: INK });
  name.textContent = 'C';
  return (year) => {
    const [x, y] = online(year), [nearest, , , worth] = LINE[Math.round(year) - LINE[0][0]], text = `${nearest}: £${worth.toFixed(1)}bn`;
    if (say.textContent !== text) { say.textContent = text; const end = 12 + say.getComputedTextLength(); put(edge, { d: flag(end, 0.5) }); put(box, { d: flag(end, -0.5) }); }
    put(g, { transform: `translate(${x.toFixed(2)} ${y.toFixed(2)})` });
  };
}

/** Where a year is on the line. */
export function online(year) {
  const i = clamp(Math.floor(year) - LINE[0][0], 0, LINE.length - 2), f = year - LINE[i][0];
  return [lerp(LINE[i][1], LINE[i + 1][1], f), lerp(LINE[i][2], LINE[i + 1][2], f)];
}

/** The drawings over a page of w by h. draw(name, ...) brings one of them up to date, and hide(name) takes it away. */
export function createInk(w, h) {
  const svg = put(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), { class: 'film__ink', width: w, height: h, viewBox: `0 0 ${w} ${h}` }), made = {}, kinds = { bars: createBars, slider: createSlider, label: createLabel };
  return {
    svg,
    draw(name, ...args) { const m = made[name] ??= (() => { const g = add(svg, 'g'); return { g, run: kinds[name](g) }; })(); show(m.g, true); return m.run(...args); },
    hide(name) { if (made[name]) show(made[name].g, false); },
  };
}

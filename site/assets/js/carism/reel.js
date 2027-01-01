// The film of the real site as a card that plays by itself, one scene after another. It stops while it is out of
// view and whenever it is asked to, and can start from any scene. With reduced motion it is a set of stills.
import { $, clamp, easeInOut, loop, onResize, reducedMotion, watch } from '../util.js';
import { createFilm } from './film.js';
import { createPlayer } from './player.js';
import { scenes } from './scenes.js';

const LEANS = [[3, -8], [2, -5], [4, -9], [2, -5], [3, -8], [2, -5], [3, -7]]; // how the window is turned in each scene, in degrees

/**
 * root: a .reel with the names of its scenes in data-scenes, holding a .film__screen, [data-n], [data-say], [data-note], [data-pause] and .reel__shots.
 * ending: for a last scene with a place of its own, as in tour.js: { pose(room), place(room, pose, point), show(t, soon) }.
 */
export function playReel(root, ending) {
  const list = scenes(root.dataset.scenes), LAST = list.length - 1, still = reducedMotion();
  const browser = $('.film__browser', root), set = $('.reel__set', root), words = $('.reel__words', root), count = $('[data-n]', root), say = $('[data-say]', root), note = $('[data-note]', root), pause = $('[data-pause]', root);
  const film = createFilm($('.film__screen', root), list), player = createPlayer(film, list, { again: true, turned });
  let playing = !still, seen = false, seat = 0, wall = null;

  const buttons = list.map((scene, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', scene.title); b.append(document.createElement('i'));
    b.addEventListener('click', () => { if (still) player.still(i); else { player.pick(i); setPlaying(true); } });
    return b;
  });
  $('.reel__shots', root).replaceChildren(...buttons);

  const ends = () => Boolean(ending) && player.scene === LAST, fill = () => buttons.forEach((b, i) => b.style.setProperty('--p', `${(i < player.scene ? 100 : i > player.scene ? 0 : player.part * 100).toFixed(1)}%`));
  function turned(n) {
    count.textContent = `${n + 1} / ${list.length}`; say.textContent = `${list[n].title}.`; note.textContent = list[n].note;
    for (const e of [say, note]) { e.classList.remove('is-new'); void e.offsetWidth; e.classList.add('is-new'); }
    buttons.forEach((b, i) => { if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    fill(); turn();
    if (still) sit(1);
  }
  function turn() {
    const [x, y] = LEANS[player.scene % LEANS.length] ?? LEANS[0];
    browser.style.transform = ends() && wall ? `translate(${(wall.x ?? 0).toFixed(1)}px, ${wall.y.toFixed(1)}px) scale(${wall.scale})` : `rotateX(${x}deg) rotateY(${y}deg)`;
  }
  /** Brings the last scene's place into view, or takes it away again. by: how much of the way. */
  function sit(by) { if (ending) { seat = clamp(seat + (ends() ? by : -by), 0, 1); ending.show(easeInOut(seat), player.scene > LAST - 2 || (player.scene === LAST - 2 && player.time > list[LAST - 2].done)); } } // got ready while nothing else moves

  const run = loop((dt) => { player.tick(dt); sit(ends() ? dt / 1.3 : dt * 2.4); fill(); }); // the room empties faster than it fills
  function setPlaying(on) {
    playing = on;
    pause.classList.toggle('is-paused', !on); pause.setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (on && seen) run.start(); else run.stop();
  }
  function measure() {
    film.resize();
    if (!ending) return;
    const room = { W: root.clientWidth, H: root.clientHeight, small: set.offsetTop < words.offsetTop, set: { x: set.offsetLeft, y: set.offsetTop, w: set.offsetWidth, h: browser.offsetHeight }, text: words.offsetTop };
    wall = ending.pose(room); ending.place(room, wall, film.find(LAST, list[LAST].point)); if (player.scene >= 0) turn();
  }
  pause.addEventListener('click', () => setPlaying(!playing));
  onResize(root, measure);
  measure();
  watch(root, { margin: '900px 0px', enter: () => { if (player.scene < 0) { if (still) player.still(0); else player.pick(0); } } }); // its pictures are only fetched once it is near
  if (still) pause.hidden = true; else watch(root, { enter: () => { seen = true; setPlaying(playing); }, leave: () => { seen = false; run.stop(); } });
}

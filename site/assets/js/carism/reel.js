// The film of the real site as a card that plays by itself. It stops while it is out of view and
// whenever it is asked to, and can start from any scene. With reduced motion it is a set of stills.
import { $, $$, clamp, loop, onResize, reducedMotion, watch } from '../util.js';
import { createFilm, TOUR } from './film.js';

const SHOT = 4.6; // seconds a scene lasts
const LEANS = [[4, -11], [2, -7], [5, -13], [2, -8], [5, -12], [3, -6], [4, -10]]; // how the window is turned in each scene, in degrees

/** root: a .reel holding a .film__screen, [data-n], [data-say], [data-pause] and one button per scene. */
export function playReel(root) {
  const screen = $('.film__screen', root), browser = $('.film__browser', root), pause = $('[data-pause]', root), say = $('[data-say]', root), count = $('[data-n]', root), scenes = $$('.reel__shots button', root);
  const film = createFilm(screen, TOUR, { round: true }), still = reducedMotion();
  let at = still ? 0.7 : 0, playing = !still, seen = false, said = 0;
  function paint() {
    film.show(at);
    const n = Math.floor(at) % TOUR.length;
    scenes.forEach((b, i) => b.style.setProperty('--p', `${(i < n ? 1 : i > n ? 0 : still ? 1 : clamp(at % 1, 0, 1)) * 100}%`));
    if (n === said) return;
    said = n;
    count.textContent = `${n + 1} / ${TOUR.length}`;
    say.textContent = `${scenes[n].getAttribute('aria-label')}.`;
    say.classList.remove('is-new'); void say.offsetWidth; say.classList.add('is-new');
    scenes.forEach((b, i) => (i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    browser.style.transform = `rotateX(${LEANS[n][0]}deg) rotateY(${LEANS[n][1]}deg)`;
  }
  const run = loop((dt) => { at += dt / SHOT; paint(); });
  function set(on) {
    playing = on;
    pause.classList.toggle('is-paused', !on); pause.setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (on && seen) run.start(); else run.stop();
  }
  pause.addEventListener('click', () => set(!playing));
  scenes.forEach((b, i) => b.addEventListener('click', () => { at = i + (playing ? 0 : 0.7); paint(); }));
  onResize(screen, () => { film.resize(); paint(); });
  film.resize();
  if (still) pause.hidden = true; else watch(root, { enter: () => { seen = true; set(playing); }, leave: () => { seen = false; run.stop(); } });
  paint();
}

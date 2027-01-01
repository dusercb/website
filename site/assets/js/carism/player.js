// Plays a film by the clock, one scene after another, for the tour and for the cards on the home and work pages.
import { VEIL } from './film.js';

const WAIT = 8; // the longest it waits for pictures, in seconds

/** again: whether it starts over at the end. turned(n) is called whenever another scene begins. */
export function createPlayer(film, scenes, { again = false, turned = () => {} } = {}) {
  let n = -1, t = 0, next = null, veil = 0, waited = 0;
  const open = (k, at = 0) => { n = k; t = at; waited = 0; film.ready(k); film.seek(n, t); turned(n); };
  return {
    get scene() { return n; },
    /** Seconds into the scene, and how much of it has been played. */
    get time() { return t; },
    get part() { return n < 0 ? 0 : Math.min(1, t / scenes[n].length); },
    get over() { return n === scenes.length - 1 && next === null && t >= scenes[n].length; },
    /** Goes to a scene, behind a veil if another one is showing. */
    pick(k) { if (n < 0) open(k); else next = k; },
    /** Shows a scene as it ends, for somebody who would rather not see things move. */
    still(k) { n = k; t = scenes[k].length; film.ready(k); film.seek(k, t); turned(k); },
    tick(dt) {
      if (n < 0) return;
      if (next !== null) { veil = Math.min(1, veil + dt / VEIL.shut); if (veil === 1) { open(next); next = null; } }
      else if (film.ready(n) || (waited += dt) > WAIT) {
        veil = Math.max(0, veil - dt / VEIL.lift); t += dt;
        if (scenes[n + 1]) film.ready(n + 1); // the next scene's pictures come in while this one plays
        if (t >= scenes[n].length) { if (scenes[n + 1]) open(n + 1, t - scenes[n].length); else if (again) next = 0; else t = scenes[n].length; }
      }
      film.veil(veil); film.seek(n, t);
    },
  };
}

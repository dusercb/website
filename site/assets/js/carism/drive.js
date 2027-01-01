// The tour plays by itself. It stops while it is mostly out of view and whenever it is asked to, goes to any scene
// that is picked, and rests on the last one. Scrolling is left alone.
import { $, reducedMotion, watch } from '../util.js';
import { createPlayer } from './player.js';

export function createDrive(film, scenes, strip) {
  const button = $('[data-pause]', strip), calm = reducedMotion(), player = createPlayer(film, scenes);
  let held = false, seen = false, was = '';
  button.addEventListener('click', () => { if (player.over) { player.pick(0); held = false; } else held = !held; });
  button.hidden = calm;
  watch($('#stage'), { threshold: [0, 0.45], enter: (e) => { seen = e.intersectionRatio >= 0.45; }, leave: () => { seen = false; } });
  if (calm) player.still(0); else player.pick(0);
  return {
    get scene() { return player.scene; }, get time() { return player.time; }, get part() { return calm ? 1 : player.part; },
    pick(k) { held = false; if (calm) player.still(k); else player.pick(k); },
    /** there: whether the film is in front of you, and not the opening. */
    run(dt, there) {
      if (calm) return;
      if (there && seen && !held) player.tick(dt);
      const is = player.over ? 'again' : held ? 'play' : 'pause';
      if (is !== was) { was = is; button.dataset.is = is; button.setAttribute('aria-label', { again: 'Play the tour again', play: 'Play the tour', pause: 'Pause the tour' }[is]); }
    },
  };
}

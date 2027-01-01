// Client work, CARISM: a film of the real site, which ends in a lecture room at Parliament.
import { $ } from './util.js';
import { hall } from './carism/hall.js';
import { playReel } from './carism/reel.js';

export function init(section) {
  const reel = $('.reel', section);
  playReel(reel, hall(reel));
}

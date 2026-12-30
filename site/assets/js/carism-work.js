// Client work, CARISM: a film of the real site.
import { $ } from './util.js';
import { playReel } from './carism/reel.js';

export const init = (section) => playReel($('.reel', section));

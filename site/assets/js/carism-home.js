// Latest client work: a film of the real site, which ends in a lecture room at Parliament.
import { $ } from './util.js';
import { hall } from './carism/hall.js';
import { playReel } from './carism/reel.js';

const reel = $('#carism .reel');
playReel(reel, hall(reel));

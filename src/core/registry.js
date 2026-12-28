import {generic} from '../games/generic/index.js';
import {coinche} from '../games/coinche/index.js';
import {forest} from '../games/forest/index.js';
export const games=[generic,coinche,forest];
export const gameById=id=>games.find(g=>g.id===id);

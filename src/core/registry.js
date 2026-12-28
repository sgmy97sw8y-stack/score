import {generic} from '../games/generic/index.js';
import {coinche} from '../games/coinche/index.js';
export const games=[generic,coinche];
export const gameById=id=>games.find(g=>g.id===id);

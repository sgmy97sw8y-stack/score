import test from 'node:test';
import assert from 'node:assert/strict';
import {memoView,cardValues} from '../src/games/coinche/memo.js';
import {gameView,configView} from '../src/components/views.js';
import {coinche} from '../src/games/coinche/index.js';
import {generic} from '../src/games/generic/index.js';
import {makeGame} from '../src/core/model.js';
import {timerDefault} from '../src/core/timer.js';
import {readFileSync} from 'node:fs';
test('card reference has the approved totals and all four scoring modes',()=>{
 const sum=i=>cardValues.reduce((a,r)=>a+r[i],0);
 assert.equal(sum(1)+3*sum(2)+10,162);assert.equal(4*sum(3)+10,162);assert.equal(4*sum(1)+10,258);
 const cards=memoView('cards');assert.match(cards,/Tout atout/);assert.match(cards,/258/);assert.match(cards,/Sans atout/);
 const ann=memoView('announcements','without');assert.match(ann,/Carré de valets/);assert.match(ann,/sans annonces/);
 const contracts=memoView('scores');assert.match(contracts,/×4/);assert.match(contracts,/Capot/);
});
test('memo opens on coinche screens only and lives in a separate dialog',()=>{
 const d=coinche.initial();
 assert.match(configView(d),/data-action="coinche-help"/);assert.match(gameView(makeGame(d),'order',timerDefault()),/data-action="coinche-help"/);
 const genericDraft=generic.initial();genericDraft.name='Test';assert.doesNotMatch(gameView(makeGame(genericDraft),'order',timerDefault()),/data-action="coinche-help"/);
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.match(html,/<dialog id="coinche-help"/);assert.match(html,/<dialog id="sheet"/);
});

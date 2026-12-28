import test from 'node:test';
import assert from 'node:assert/strict';
import {coinche} from '../src/games/coinche/index.js';
import {nextDealer,startDonne,recordDonne,passDonne,cancelDonne,assertDealerOrder,isGuidedCoinche} from '../src/games/coinche/flow.js';
import {makeGame,totals,undo,deleteRound,finish} from '../src/core/model.js';
import {emptyState,validateState} from '../src/core/storage.js';
import {newProfile,profileStats} from '../src/core/profiles.js';
const setup=()=>makeGame(coinche.initial());
const contract=(g,change={})=>({taker:g.teams[1].id,contract:'100',suit:'hearts',multiplier:'surcoinche',...change});
const points=(g,a,b)=>({[g.teams[0].id]:a,[g.teams[1].id]:b});

test('first dealer, alternating teams, four player rotation and passes',()=>{
 const g=setup();g.settings.firstDealerId=g.players[1].id;
 for(const i of [1,2,3,0,1]){
  assert.equal(nextDealer(g).id,g.players[i].id);passDonne(g);
 }
 assert.equal(nextDealer(g).id,g.players[2].id);
 assert.deepEqual(totals(g),points(g,0,0));
 assert.ok(g.rounds.every(r=>r.meta.passed));
 assert.equal(undo(g),true);assert.equal(nextDealer(g).id,g.players[1].id);
});
test('contract before gameplay, persisted pending deal, manual score addition only',()=>{
 let g=setup(),d=nextDealer(g);
 assert.throws(()=>recordDonne(g,points(g,100,60)),/contrat/);
 startDonne(g,contract(g,{suit:'all'}));assert.equal(nextDealer(g).id,d.id);
 assert.deepEqual(totals(g),points(g,0,0));assert.equal(g.rounds.length,0);
 const state=emptyState();state.games.push(g);g=validateState(state).games[0];
 recordDonne(g,points(g,123,456),{beloteTeams:[g.teams[1].id]});
 assert.deepEqual(totals(g),points(g,123,456));assert.ok(!g.pendingDonne);
 assert.equal(g.rounds[0].meta.multiplier,'surcoinche');assert.equal(g.rounds[0].meta.beloteTeams[0],g.teams[1].id);
 assert.equal(nextDealer(g).id,g.players[1].id);
 startDonne(g,contract(g,{multiplier:'normal',suit:'none'}));
 recordDonne(g,points(g,7,23),{beloteTeams:[g.teams[0].id]});
 assert.deepEqual(totals(g),points(g,130,479));assert.deepEqual(g.rounds[1].meta.beloteTeams,[]);
});
test('cancel keeps dealer; correction, undo and deletion preserve scores and turn',()=>{
 const g=setup(),first=nextDealer(g).id;
 startDonne(g,contract(g,{suit:'spades'}));cancelDonne(g);assert.equal(nextDealer(g).id,first);
 startDonne(g,contract(g));const r=recordDonne(g,points(g,80,40));
 const second=nextDealer(g).id;recordDonne(g,points(g,85,42),{roundId:r.id});
 assert.deepEqual(totals(g),points(g,85,42));assert.equal(nextDealer(g).id,second);
 undo(g);assert.deepEqual(totals(g),points(g,80,40));
 undo(g);assert.deepEqual(totals(g),points(g,0,0));assert.equal(g.pendingDonne.dealerId,first);
 recordDonne(g,points(g,80,40));deleteRound(g,g.rounds[0].id);assert.equal(nextDealer(g).id,first);
});
test('invalid inputs rejected, old manual games remain unchanged',()=>{
 const g=setup();
 assert.throws(()=>startDonne(g,contract(g,{taker:'invalid'})),/preneuse/);
 assert.throws(()=>startDonne(g,contract(g,{suit:'wrong'})),/atout/);
 startDonne(g,contract(g,{contract:'Capot'}));
 assert.throws(()=>recordDonne(g,points(g,-1,0)),/entier/);
 assert.throws(()=>recordDonne(g,points(g,'',0)),/nombre/);
 assert.throws(()=>recordDonne(g,points(g,1.5,0)),/entier/);
 assert.equal(g.rounds.length,0);assert.ok(g.pendingDonne);
 const old=coinche.initial();delete old.settings.firstDealerId;assert.ok(!isGuidedCoinche(makeGame(old)));
 [g.players[1],g.players[2]]=[g.players[2],g.players[1]];assert.throws(()=>assertDealerOrder(g),/alterner/);
});
test('only passed deals do not create a classified victory or draw',()=>{
 const g=setup(),p=newProfile('Pierre');g.players[0].profileId=p.id;
 passDonne(g);finish(g);const stats=profileStats(p.id,[g]);
 assert.equal(stats.unclassified,1);assert.equal(stats.draws,0);
});

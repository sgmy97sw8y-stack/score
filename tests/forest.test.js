import test from 'node:test';
import assert from 'node:assert/strict';
import {forest,forestCategories,saveForestScore,calculatorKey,newCalculator,calculatorTotal,assertForestSetup} from '../src/games/forest/index.js';
import {makeGame,totals,winners,undo,rematch,player} from '../src/core/model.js';
import {emptyState,validateState} from '../src/core/storage.js';
import {profileStats,newProfile} from '../src/core/profiles.js';
import {homeView,configView,gameView,historyView} from '../src/components/views.js';
import {forestCalculatorView} from '../src/games/forest/views.js';
import {timerDefault} from '../src/core/timer.js';
const setup=()=>makeGame(forest.initial());
const values=(g,a,b)=>Object.fromEntries(g.players.map((p,i)=>[p.id,Object.fromEntries(forestCategories.map(([id],j)=>[id,(i?b:a)[j]]))]));
test('forest totals the four categories and archives exactly once',()=>{
 const g=setup();const v=values(g,[23,35,27,6],[15,26,10,8]);saveForestScore(g,v);
 assert.equal(totals(g)[g.players[0].id],91);assert.equal(totals(g)[g.players[1].id],59);assert.equal(winners(g)[0].id,g.players[0].id);
 assert.ok(g.endedAt);assert.equal(g.rounds.length,1);assert.equal(g.ruleVersion,'forest-final-1');
 const s=emptyState();s.games.push(g);assert.equal(validateState(s).games[0].rounds[0].meta.breakdown[g.players[0].id].cave,6);
 saveForestScore(g,values(g,[0,0,0,10],[3,3,3,1]));assert.equal(g.rounds.length,1);assert.equal(winners(g).length,2);
 undo(g);assert.equal(totals(g)[g.players[0].id],91);assert.equal(g.rounds.length,1);
 undo(g);assert.equal(g.rounds.length,0);assert.equal(g.endedAt,null);
 assert.equal(rematch(g).module,'forest');
});
test('forest inputs must be valid; complete final score remains internally consistent',()=>{
 const g=setup(),v=values(g,[0,1,2,3],[4,5,6,7]);v[g.players[0].id].cave=-1;
 assert.throws(()=>saveForestScore(g,v),/entier/);assert.equal(g.rounds.length,0);
 saveForestScore(g,values(g,[0,1,2,3],[4,5,6,7]));const s=emptyState();s.games.push(g);
 g.rounds[0].points[g.players[0].id]=99;assert.throws(()=>validateState(s),/incohérent/);
 const tooMany=forest.initial();while(tooMany.players.length<6)tooMany.players.push(player('A'));assert.throws(()=>assertForestSetup(tooMany),/2 à 5/);
});
test('calculator adds, subtracts, corrects and clears without eval',()=>{
 let c=newCalculator(0);for(const k of ['1','2','+','5','+','8','-','3'])c=calculatorKey(c,k);assert.equal(calculatorTotal(c),22);
 c=calculatorKey(c,'back');assert.equal(calculatorTotal(c),25);c=calculatorKey(c,'clear');assert.equal(calculatorTotal(c),0);
 c=newCalculator(12);for(const k of ['4','+','7'])c=calculatorKey(c,k);assert.equal(calculatorTotal(c),23);
 assert.match(forestCalculatorView(c,'Pierre','Grotte'),/Valider le sous-total/);
});
test('forest view exposes separate scoresheet, history filter and profiles',()=>{
 const g=setup(),p=newProfile('Pierre');g.players[0].profileId=p.id;
 assert.match(homeView(emptyState()),/data-id="forest"/);assert.match(configView(forest.initial()),/Joueurs \(2 à 5\)/);
 const html=gameView(g,'order',timerDefault(),[p]);for(const [id,label] of forestCategories){assert.ok(html.includes('data-category="'+id+'"'));assert.ok(html.includes(label));}
 assert.match(html,/data-action="forest-calc"/);assert.ok(!html.includes('data-action="new-round"'));
 saveForestScore(g,values(g,[15,10,10,1],[0,2,0,1]));assert.equal(profileStats(p.id,[g]).wins,1);assert.equal(profileStats(p.id,[g]).groups[0].label,'Forêt Mixte');
 const st=emptyState();st.games.push(g);assert.match(historyView(st,{module:'forest',status:'all'},''),/Décompte final/);
});

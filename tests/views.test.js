import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {homeView,configView,gameView,historyView,roundForm,roundHistory,timerView,settingsView} from '../src/components/views.js';
import {makeGame,recordRound} from '../src/core/model.js';
import {emptyState} from '../src/core/storage.js';
import {generic} from '../src/games/generic/index.js';
import {coinche} from '../src/games/coinche/index.js';
import {contractForm,resultForm} from '../src/games/coinche/views.js';
import {startDonne} from '../src/games/coinche/flow.js';
import {timerDefault} from '../src/core/timer.js';

test('views render home, configurations, scoring and history without throwing',()=>{
 const state=emptyState(),timer=timerDefault(),d=generic.initial(); d.name='Skyjo';d.players[0].name='<img src=x onerror=alert(1)>';
 const g=makeGame(d);state.games.push(g);recordRound(g,{[g.players[0].id]:-10,[g.players[1].id]:5});
 const views=[homeView(state),configView(d),gameView(g,'order',timer),gameView(g,'ranking',timer),roundForm(g,g.rounds[0]),roundHistory(g),historyView(state,{module:'all',status:'all'},''),timerView(timer,state.settings),settingsView(state)];
 assert.ok(views.every(v=>typeof v==='string'&&v.length>100));
 for(const html of views)assert.ok(!html.includes('<img src=x onerror=alert(1)>'));
 assert.match(views[2],/&lt;img/);
});
test('coinche view exposes six atouts, manual scoring and both announcements profiles',()=>{
 let d=coinche.initial(),g=makeGame(d);
 assert.match(configView(d),/Sans annonces/);
 assert.match(configView(d),/Premier donneur/);
 assert.match(gameView(g,'order',timerDefault()),/distribution/i);
 const form=contractForm(g);
 for(const id of ['spades','hearts','clubs','diamonds','all','none','normal','coinche','surcoinche'])assert.ok(form.includes('value="'+id+'"'));
 assert.match(form,/Tout le monde passe/);
 startDonne(g,{taker:g.teams[0].id,contract:'100',suit:'all',multiplier:'coinche'});
 assert.match(gameView(g,'order',timerDefault()),/Saisir les points/);
 assert.match(resultForm(g),/Points finaux à ajouter/);
 assert.ok(!resultForm(g).includes('name="declarations"'));
 g.settings.announcements='with';
 assert.ok(resultForm(g).includes('name="declarations"'));
 const legacy=coinche.initial();delete legacy.settings.firstDealerId;
 assert.match(gameView(makeGame(legacy),'order',timerDefault()),/Saisie manuelle/);
 assert.match(roundForm(makeGame(legacy)),/Saisie manuelle/);
});
test('PWA manifest and service worker reference existing local files',()=>{
 const root=new URL('../',import.meta.url),manifest=JSON.parse(readFileSync(new URL('manifest.webmanifest',root),'utf8'));
 assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'./');
 for(const icon of manifest.icons)assert.ok(existsSync(new URL(icon.src,root)));
 const sw=readFileSync(new URL('sw.js',root),'utf8'), files=sw.match(/const FILES=\[(.*?)\]/s)[1].match(/'[^']+'/g).map(s=>s.slice(1,-1));
 for(const file of files)assert.ok(existsSync(new URL(file,root)),file);
});
test('pop-retro brand and dedicated game title blocks are reused consistently',()=>{
 const home=homeView(emptyState());
 assert.match(home,/À vous de jouer\./);
 assert.match(home,/brand-colors/);
 assert.match(home,/brand-checker/);
 assert.match(home,/brand-spark/);
 const genericDraft=generic.initial(); genericDraft.name='Skyjo & amis';
 const coincheDraft=coinche.initial();
 for(const [draft,art,style] of [[genericDraft,'pop-dice','generic'],[coincheDraft,'pop-cards','coinche']]){
  assert.match(configView(draft),new RegExp('module-hero '+style+' module-display'));
  assert.ok(configView(draft).includes(art));
  const game=gameView(makeGame(draft),'order',timerDefault());
  assert.match(game,new RegExp('module-hero '+style));
  assert.ok(game.includes(art));
 }
 assert.match(gameView(makeGame(genericDraft),'order',timerDefault()),/Skyjo &amp; amis\./);
 assert.match(configView(genericDraft,true),/Modifier la partie/);
});

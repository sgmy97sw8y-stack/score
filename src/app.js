import {games,gameById} from './core/registry.js';
import {player,team,makeGame,uid,now,clone,checkpoint,undo,participants,totals,parsePoints,recordRound,deleteRound,adjust,rematch,finish,reopen,finite} from './core/model.js';
import {load,save,emptyState,mergeImport,validateState} from './core/storage.js';
import {timerDefault,remaining,start,pause,reset,tick,formatTime} from './core/timer.js';
import {esc,fmt,icon,action} from './core/dom.js';
import {homeView,configView,gameView,historyView,historyList,settingsView,roundForm,roundHistory,timerView,nav} from './components/views.js';
import {newProfile,attachProfile,assertUniqueProfiles,profileTheme} from './core/profiles.js';
import {profileList,profileDetails,profileForm} from './components/profiles-view.js';
import {isGuidedCoinche,assertDealerOrder,startDonne,cancelDonne,passDonne,recordDonne} from './games/coinche/flow.js';
import {contractForm,resultForm} from './games/coinche/views.js';
import {memoButton,memoView} from './games/coinche/memo.js';
import {forestCategories,assertForestSetup,saveForestScore,newCalculator,calculatorKey,calculatorTotal} from './games/forest/index.js';
import {forestCalculatorView} from './games/forest/views.js';
const app=document.querySelector('#app'), sheet=document.querySelector('#sheet'), sheetContent=document.querySelector('#sheet-content'),toast=document.querySelector('#toast');
const coincheHelp=document.querySelector('#coinche-help'),coincheHelpContent=document.querySelector('#coinche-help-content');
let state,storageBlocked=false;
try {state=load();} catch(err){state=emptyState();storageBlocked=true;console.error(err);}
state.timer ||= timerDefault();
let route='home',activeId=null,draft=null,editing=false,sort='order',query='',filter={module:'all',status:'all'},sheetType='',dragId=null,toastTimeout,installPrompt=null,waitingWorker=null,audioContext=null,wakeLock=null;
const current=()=>state.games.find(g=>g.id===activeId);
let forestCalc=null;
const flash=(message)=>{toast.textContent=message;clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>toast.textContent='',3600);};
function persist(){if(storageBlocked){flash('Stockage indisponible : les changements ne sont pas sauvegardés.');return false;}try{save(state);return true;}catch(err){console.error(err);flash('Impossible de sauvegarder. Exporte tes parties pour les conserver.');return false;}}
function theme(){
 const p=route==='profile'?state.profiles.find(p=>p.id===activeId):null;
 const module=route==='game'?current()?.module:route==='config'?draft?.module:null;
 document.body.dataset.theme=['coinche','forest'].includes(module)?module:'default';
 if(p)document.body.dataset.profileColor=p.color;else delete document.body.dataset.profileColor;
 document.querySelector('meta[name=theme-color]').content=p?profileTheme(p.color).bg:(document.body.dataset.theme==='coinche'?'#FFF5DF':document.body.dataset.theme==='forest'?'#F3F4E4':'#FFF9F0');
}
function render(){
 theme();let html='';
 if(route==='config'&&draft)html=configView(draft,editing,state.profiles,editing&&draft.module==='forest'&&!!current()?.rounds.length);else if(route==='game'&&current())html=gameView(current(),sort,state.timer,state.profiles);else if(route==='history')html=historyView(state,filter,query);else if(route==='settings')html=settingsView(state);else if(route==='players')html=profileList(state,nav('players'));else if(route==='profile'&&state.profiles.find(p=>p.id===activeId))html=profileDetails(state.profiles.find(p=>p.id===activeId),state,nav('players'));else{route='home';html=homeView(state);}
 app.innerHTML=`<main class="app-shell">${html}</main>`;
 if(storageBlocked){const div=document.createElement('div');div.className='notice';div.textContent='Une sauvegarde locale est illisible ou inaccessible. Score. ne l’écrasera pas. Les changements de cette session restent en mémoire.';app.querySelector('main').prepend(div);}
 if(waitingWorker&&route!=='config'){const update=document.createElement('button');update.className='btn secondary full';update.dataset.action='update-app';update.textContent='Mise à jour disponible · actualiser';app.querySelector('main').append(update);}
}
function setRoute(next,id=null,{hash=true}={}){
 if(coincheHelp.open)coincheHelp.close();
 if(sheet.open)sheet.close();
 route=next;activeId=id;render();window.scrollTo(0,0);
 if(hash){const value=next==='profile'?`#profile/${encodeURIComponent(id)}`:next==='game'?`#game/${encodeURIComponent(id)}`:next==='home'?'#home':`#${next}`;if(location.hash!==value)history.pushState(null,'',value);}
}
function fromHash(){const h=location.hash.slice(1);if(h.startsWith('game/')){let id;try{id=decodeURIComponent(h.slice(5));}catch{id='';}if(state.games.some(g=>g.id===id)){setRoute('game',id,{hash:false});return;}}if(h.startsWith('profile/')){let id;try{id=decodeURIComponent(h.slice(8));}catch{id='';}if(state.profiles.some(p=>p.id===id)){setRoute('profile',id,{hash:false});return;}}if(['history','settings','players'].includes(h)){setRoute(h,null,{hash:false});return;}setRoute('home',null,{hash:false});}
addEventListener('popstate',fromHash);
function openSheet(title,content,type='generic'){
 sheetType=type;
 const close=`<button type="button" data-action="close-sheet" aria-label="Fermer">${icon('close')}</button>`;
 const hasMemo=current()?.module==='coinche'&&['coinche-contract','coinche-results','round','rounds','adjust'].includes(type);
 sheetContent.innerHTML=`<div class="sheet-handle" aria-hidden="true"></div><div class="sheet-head"><h2 id="sheet-title">${esc(title)}</h2>${hasMemo?`<div class="sheet-head-actions">${memoButton()}${close}</div>`:close}</div>${content}`;
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
function closeSheet(){if(sheet.open)sheet.close();sheetType='';}
// A separate dialog keeps the underlying contract or score inputs intact.
function showCoincheMemo(tab='cards'){
 const game=route==='config'?draft:current();if(game?.module!=='coinche')return;
 const mode=(route==='config'?document.querySelector('#announcements')?.value:null)||game.settings.announcements;
 const alreadyOpen=coincheHelp.open;
 coincheHelpContent.innerHTML=memoView(tab,mode);
 if(!alreadyOpen)coincheHelp.showModal();
 coincheHelp.scrollTop=0;
 if(alreadyOpen)coincheHelpContent.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
}
coincheHelp.addEventListener('click',e=>{if(e.target===coincheHelp){const b=coincheHelp.getBoundingClientRect();if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)coincheHelp.close();}});

sheet.addEventListener('close',()=>sheetType='');
sheet.addEventListener('click',e=>{if(e.target===sheet){let box=sheet.getBoundingClientRect();if(e.clientY<box.top||e.clientX<box.left||e.clientX>box.right)closeSheet();}});
function confirmSheet(title,message,onAction,cls='btn danger full'){
 openSheet(title,`<div class="stack"><p>${esc(message)}</p><button class="${cls}" id="confirm-action" type="button">Confirmer</button><button class="btn secondary full" data-action="close-sheet">Annuler</button></div>`,'confirm');
 document.querySelector('#confirm-action').onclick=()=>{closeSheet();onAction();};
}
function syncDraft(){
 if(!draft||route!=='config')return;
 const f=document.querySelector('#config-form');if(!f)return;
 draft.name=f.elements.name.value;
 const a=f.elements.announcements;if(a)draft.settings.announcements=a.value;
 if(f.elements.firstDealerId)draft.settings.firstDealerId=f.elements.firstDealerId.value;
 const mode=f.elements.teamMode;if(mode)draft.settings.teamMode=mode.value==='true';
 const win=f.elements.win;if(win)draft.settings.win=win.value;
 for(const key of ['target','maxRounds'])if(f.elements[key]){const v=f.elements[key].value;draft.settings[key]=v===''?null:Number(v);}
 f.querySelectorAll('[data-player-name]').forEach(x=>{const p=draft.players.find(p=>p.id===x.dataset.playerName);if(p)p.name=x.value;});
 f.querySelectorAll('[data-player-team]').forEach(x=>{const p=draft.players.find(p=>p.id===x.dataset.playerTeam);if(p)p.teamId=x.value||null;});
 f.querySelectorAll('[data-team-name]').forEach(x=>{const t=draft.teams.find(t=>t.id===x.dataset.teamName);if(t)t.name=x.value;});
}
function configChange(fn){syncDraft();fn();render();}
function validateDraft(){
 draft.name=draft.name.trim();
 if(!draft.name)throw new Error('Choisis un nom de partie.');
 assertUniqueProfiles(draft.players);
 for(const p of [...draft.players,...draft.teams]){p.name=p.name.trim();if(!p.name)throw new Error('Chaque participant doit avoir un nom.');}
 if(!draft.players.some(p=>p.active))throw new Error('Il faut au moins un joueur actif.');
 for(const key of ['target','maxRounds'])if(draft.settings[key]!==null&&(!finite(draft.settings[key])||draft.settings[key]<=0||(key==='maxRounds'&&!Number.isInteger(draft.settings[key]))))throw new Error('Le seuil et le nombre de manches doivent être positifs.');
 if(draft.settings.teamMode){
  const activeTeams=draft.teams.filter(t=>t.active);
  if(!activeTeams.length)throw new Error('Ajoute au moins une équipe.');
  if(draft.players.some(p=>p.active&&!activeTeams.some(t=>t.id===p.teamId)))throw new Error('Affecte chaque joueur actif à une équipe active.');
 }else if(!editing){draft.teams=[];draft.players.forEach(p=>p.teamId=null);}
 if(draft.module==='coinche'&&(draft.players.length!==4||draft.teams.length!==2||draft.teams.some(t=>draft.players.filter(p=>p.teamId===t.id).length!==2)))throw new Error('La coinche nécessite deux équipes de deux joueurs.');
 assertDealerOrder(draft);
 assertForestSetup(draft);
 if(draft.module==='forest'&&editing&&current()?.rounds.length){const ids=current().players.map(p=>p.id);if(draft.players.length!==ids.length||draft.players.some(p=>!ids.includes(p.id)))throw new Error('Les participants d’un décompte déjà enregistré ne peuvent pas être supprimés ou ajoutés.');}
}
function addConfig(module){draft=gameById(module)?.initial();if(!draft)return;editing=false;setRoute('config');}
function editGame(){const g=current();if(!g)return;draft=clone({module:g.module,name:g.name,players:g.players,teams:g.teams,settings:g.settings});editing=true;setRoute('config',g.id);}
function saveConfig(){
 syncDraft();try{validateDraft();}catch(e){document.querySelector('#config-error').textContent=e.message;return;}
 if(editing){const g=current();checkpoint(g);Object.assign(g,clone(draft),{updatedAt:now()});persist();setRoute('game',g.id);flash('Modifications enregistrées.');}
 else {const g=makeGame(draft);state.games.push(g);persist();sort='order';setRoute('game',g.id);}
 draft=null;
}
function openProfileForm(id=null,participantId=''){
 const p=state.profiles.find(p=>p.id===id);
 if(participantId)syncDraft();
 const initial=participantId?draft?.players.find(p=>p.id===participantId)?.name||'':'';
 openSheet(p?'Modifier le joueur.':'Nouveau joueur.',profileForm(p,initial,participantId),'profile-form');
}
function saveProfile(form){
 try{
  const data=new FormData(form),value=newProfile(data.get('profileName'),data.get('profileColor')),old=state.profiles.find(p=>p.id===form.dataset.profileId);
  let profile=value;
  if(old){old.name=value.name;old.color=value.color;profile=old;}
  else state.profiles.push(value);
  const target=form.dataset.participantId;
  if(target&&route==='config'&&draft){const participant=draft.players.find(p=>p.id===target);if(participant)attachProfile(participant,profile);}
  persist();closeSheet();render();flash(old?'Profil modifié.':'Joueur enregistré.');
 }catch(err){const el=document.querySelector('#profile-error');if(el)el.textContent=err.message;else flash(err.message);}
}
function playerMove(id,delta){configChange(()=>{const i=draft.players.findIndex(p=>p.id===id),j=i+delta;if(j>=0&&j<draft.players.length){[draft.players[i],draft.players[j]]=[draft.players[j],draft.players[i]];}});}
function showRounds(){const g=current();if(g)openSheet(g.module==='coinche'?'Les donnes.':'Les manches.',roundHistory(g),'rounds');}
function showCoincheContract(){const g=current();if(g&&isGuidedCoinche(g)&&!g.endedAt)openSheet(g.pendingDonne?'Modifier le contrat.':'Nouvelle donne.',contractForm(g),'coinche-contract');}
function showCoincheResults(id=null){const g=current(),r=id?g?.rounds.find(r=>r.id===id):null;if(!g||!isGuidedCoinche(g)||!(r? r.meta.guided&&!r.meta.passed : g.pendingDonne&&!g.endedAt))return;openSheet(r?'Corriger les points.':'Points de la donne.',resultForm(g,r),'coinche-results');}
function saveCoincheContract(f){const g=current();try{const data=new FormData(f);startDonne(g,{taker:data.get('taker'),contract:data.get('contract'),suit:data.get('suit'),multiplier:data.get('multiplier')});persist();closeSheet();render();flash('Contrat enregistré.');}catch(e){document.querySelector('#coinche-contract-error').textContent=e.message;}}
function saveCoincheResults(f){const g=current();try{const data=new FormData(f),values=Object.fromEntries(g.teams.map(t=>[t.id,data.get('points-'+t.id)]));recordDonne(g,values,{roundId:f.dataset.roundId||null,beloteTeams:data.getAll('beloteTeams'),declarations:data.get('declarations')||''});persist();closeSheet();render();flash(f.dataset.roundId?'Points corrigés.':'Points enregistrés.');}catch(e){document.querySelector('#coinche-result-error').textContent=e.message;}}
function refreshDealerOptions(){if(route!=='config'||!isGuidedCoinche(draft))return;syncDraft();const select=document.querySelector('#firstDealerId');if(!select)return;for(const opt of select.options){const p=draft.players.find(p=>p.id===opt.value);if(p)opt.textContent=p.name+' — '+(draft.teams.find(t=>t.id===p.teamId)?.name||'Équipe');}}
function showRound(id=null){const g=current();if(!g)return;const r=g.rounds.find(r=>r.id===id);if(isGuidedCoinche(g)&&(!r||r.meta.guided)){if(r){showCoincheResults(id);return;}if(g.pendingDonne)showCoincheResults();else showCoincheContract();return;}if(!r&&!participants(g,true).length){flash('Ajoute un participant actif.');return;}
 openSheet(r?'Corriger.':g.module==='coinche'?'Nouvelle donne.':'Nouvelle manche.',roundForm(g,r),'round');
}
function saveRound(form){
 const g=current();if(!g)return;
 const points=Object.create(null),inputs=[...form.querySelectorAll('[data-points]')];
 try{for(const inp of inputs){if(!inp.disabled)points[inp.dataset.points]=parsePoints(inp.value);}
  if(g.module==='coinche'&&Object.keys(points).length!==2)throw new Error('Renseigne les deux scores finaux.');
  const meta={};if(g.module==='coinche'){for(const k of ['taker','contract','suit','multiplier','result','declarations','belote','tricks'])meta[k]=new FormData(form).get(k)||'';}
  recordRound(g,points,meta,form.dataset.roundId||null);persist();closeSheet();render();flash(form.dataset.roundId?'Manche corrigée.':'Points enregistrés.');
 }catch(e){document.querySelector('#round-error').textContent=e.message;}
}
function showAdjust(id){const g=current(),p=participants(g).find(p=>p.id===id);if(!p)return;openSheet('Corriger le score.',`<form id="adjust-form" data-id="${esc(id)}" class="stack"><p>Score de <strong>${esc(p.name)}</strong> : ${fmt(totals(g)[id])} points.</p><div class="field"><label for="adjust">Nouveau total</label><input id="adjust" name="adjust" type="text" inputmode="decimal" value="${esc(totals(g)[id])}" required></div><p class="muted">Un ajustement traçable sera ajouté sans modifier les manches précédentes.</p><p class="form-error" id="adjust-error"></p><button type="submit" class="btn full">Valider la correction</button></form>`,'adjust');}
function showGameMenu(){const g=current();if(!g)return;if(g.module==='forest'){openSheet('Options.',`<div class="stack"><button class="btn secondary full" data-action="edit-game">${icon('edit')} Modifier les joueurs</button><button class="btn secondary full" data-action="rematch">Revanche</button><button class="btn danger full" data-action="delete-game">${icon('trash')} Supprimer la partie</button></div>`,'options');return;}openSheet('Options.',`<div class="stack"><button class="btn secondary full" data-action="edit-game">${icon('edit')} Modifier joueurs, équipes et paramètres</button><button class="btn secondary full" data-action="rematch">Revanche</button><button class="btn secondary full" data-action="show-rounds">Historique des manches</button><button class="btn danger full" data-action="delete-game">${icon('trash')} Supprimer la partie</button></div>`,'options');}
function forestInputs(){return [...document.querySelectorAll('#forest-score-form [data-forest-cell]')];}
function updateForestTotals(){const sums=Object.create(null),invalid=new Set();for(const input of forestInputs()){
 const pid=input.dataset.playerId,n=Number(input.value);
 if(!/^\d+$/.test(input.value)||!Number.isSafeInteger(n)||n>1e9)invalid.add(pid);
 else sums[pid]=(sums[pid]||0)+n;
 }for(const el of document.querySelectorAll('[data-forest-total]'))el.textContent=invalid.has(el.dataset.forestTotal)?'—':fmt(sums[el.dataset.forestTotal]||0);
}
function saveForestForm(){const g=current();try{const values=Object.create(null);for(const input of forestInputs())(values[input.dataset.playerId]||=(Object.create(null)))[input.dataset.category]=input.value;saveForestScore(g,values);persist();render();flash('Résultats enregistrés.');}catch(e){document.querySelector('#forest-error').textContent=e.message;}}
function openForestCalculator(pid,category){const g=current(),input=forestInputs().find(x=>x.dataset.playerId===pid&&x.dataset.category===category);if(g?.module!=='forest'||!input)return;const initial=Number(input.value);forestCalc={pid,category,value:newCalculator(Number.isSafeInteger(initial)&&initial>=0&&initial<=1e9?initial:0)};const name=g.players.find(p=>p.id===pid)?.name||'',label=forestCategories.find(([id])=>id===category)?.[1]||'';openSheet('Calculette.',forestCalculatorView(forestCalc.value,name,label),'forest-calc');}
function updateForestCalculator(key){if(!forestCalc||sheetType!=='forest-calc')return;forestCalc.value=calculatorKey(forestCalc.value,key);const c=forestCalc.value;sheetContent.querySelector('[data-forest-calc-expr]').textContent=fmt(c.sum)+' '+(c.sign===-1?'−':'+')+' '+(c.entry||'0');sheetContent.querySelector('[data-forest-calc-total]').textContent=fmt(calculatorTotal(c));sheetContent.querySelector('#forest-calc-error').textContent='';}
function applyForestCalculator(){if(!forestCalc||sheetType!=='forest-calc')return;const n=calculatorTotal(forestCalc.value);if(!Number.isSafeInteger(n)||n<0||n>1e9){sheetContent.querySelector('#forest-calc-error').textContent='Le sous-total doit être compris entre 0 et 1 000 000 000.';return;}const input=forestInputs().find(x=>x.dataset.playerId===forestCalc.pid&&x.dataset.category===forestCalc.category);if(input){input.value=String(n);updateForestTotals();}closeSheet();forestCalc=null;}
function showTimer(){openSheet('Minuteur.',timerView(state.timer,state.settings),'timer');updateTimerUI();}
function changeTimer(fn){fn(state.timer);persist();if(sheetType==='timer')showTimer();updateTimerUI();}
function unlockAudio(){try{const A=window.AudioContext||window.webkitAudioContext;if(A){audioContext ||=new A();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});}}catch{}}
function alarm(){if(state.settings.sound){try{unlockAudio();if(audioContext?.state==='running'){for(let i=0;i<3;i++){const o=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime+i*.27;o.type='sine';o.frequency.value=880;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.18,t+.025);gain.gain.exponentialRampToValueAtTime(.0001,t+.19);o.connect(gain);gain.connect(audioContext.destination);o.start(t);o.stop(t+.21);}}}catch{}}
 if(state.settings.vibrate&&navigator.vibrate)try{navigator.vibrate([180,80,180]);}catch{}
}
async function requestWake(){if('wakeLock'in navigator&&document.visibilityState==='visible'&&state.timer.status==='running'){try{wakeLock=await navigator.wakeLock.request('screen');}catch{}}}
function releaseWake(){wakeLock?.release().catch(()=>{});wakeLock=null;}
function updateTimerUI(){
 const t=state.timer,n=remaining(t);
 document.querySelectorAll('[data-timer-value]').forEach(e=>{e.textContent=formatTime(n,t.mode==='countdown');e.closest('.timer-mini')?.classList.toggle('timer-finished',t.status==='finished');});
 const circle=document.querySelector('[data-timer-circle]');if(circle){circle.style.setProperty('--progress',`${t.mode==='countdown'&&t.duration?100*n/t.duration:100}%`);circle.classList.toggle('timer-finished',t.status==='finished');}
}
function timerTick(){if(tick(state.timer)){persist();alarm();releaseWake();if(sheetType==='timer')showTimer();flash('Temps écoulé !');}updateTimerUI();}
setInterval(timerTick,250);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){timerTick();requestWake();}});
function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='score-sauvegarde-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);flash('Sauvegarde préparée.');}
async function importData(file){if(!file)return;try{if(file.size>15*1024*1024)throw new Error('Fichier trop volumineux (15 Mo maximum).');const imported=JSON.parse(await file.text()),merged=mergeImport(state,imported);confirmSheet('Importer les joueurs et les parties ?',`${merged.added} nouvelle(s) partie(s), ${merged.duplicates} doublon(s) de parties, ${merged.profilesAdded} nouveau(x) joueur(s) enregistré(s). Les données existantes ne seront pas écrasées.`,()=>{state=merged.state;persist();render();flash('Import terminé.');},'btn full');}catch(e){flash('Import impossible : '+e.message);}}
app.addEventListener('input',e=>{if(e.target.matches('[data-forest-cell]'))updateForestTotals();if(e.target.matches('[data-player-name],[data-team-name],[data-player-team]'))refreshDealerOptions();if(e.target.matches('[data-history-search]')){query=e.target.value;document.querySelector('#history-results').innerHTML=historyList(state,filter,query);}});
document.addEventListener('input',e=>{if(e.target.matches('[data-coinche-score]')){const input=e.target,total=[...sheet.querySelectorAll('[data-coinche-total]')].find(x=>x.dataset.coincheTotal===input.dataset.coincheScore);if(total){const n=Number(input.value);total.textContent=input.value!==''&&Number.isSafeInteger(n)&&n>=0?fmt(Number(input.dataset.base)+n):'—';}}});
document.addEventListener('change',e=>{
 if(e.target.matches('[data-player-team]'))refreshDealerOptions();
 if(e.target.matches('[data-setting]')){state.settings[e.target.dataset.setting]=e.target.checked;unlockAudio();persist();}
 if(e.target.matches('[data-player-profile]')&&route==='config'){
  const id=e.target.dataset.playerProfile,value=e.target.value;
  configChange(()=>{const p=draft.players.find(p=>p.id===id),profile=state.profiles.find(p=>p.id===value);if(p)attachProfile(p,profile);});
 }
 if(e.target.id==='teamMode'&&route==='config'){syncDraft();if(draft.settings.teamMode){if(!draft.teams.length)draft.teams=[team('Équipe 1'),team('Équipe 2')];draft.players.forEach((p,i)=>{if(!p.teamId)p.teamId=draft.teams[i%draft.teams.length].id;});}render();}
 if(e.target.id==='import-file'){importData(e.target.files[0]);e.target.value='';}
});
app.addEventListener('dragstart',e=>{const node=e.target.closest('[data-drag-id]');if(route!=='config'||!node)return;dragId=node.dataset.dragId;e.dataTransfer.setData('text/plain',dragId);e.dataTransfer.effectAllowed='move';});
app.addEventListener('dragover',e=>{if(dragId&&e.target.closest('[data-drag-id]'))e.preventDefault();});
app.addEventListener('drop',e=>{const target=e.target.closest('[data-drag-id]')?.dataset.dragId;if(!dragId||!target||dragId===target)return;e.preventDefault();configChange(()=>{const i=draft.players.findIndex(p=>p.id===dragId),j=draft.players.findIndex(p=>p.id===target);if(i>=0&&j>=0)draft.players.splice(j,0,draft.players.splice(i,1)[0]);});dragId=null;});
app.addEventListener('dragend',()=>dragId=null);
document.addEventListener('submit',e=>{const f=e.target;if(!['config-form','round-form','adjust-form','timer-duration','profile-form','coinche-contract-form','coinche-result-form','forest-score-form'].includes(f.id))return;e.preventDefault();
 if(f.id==='config-form')saveConfig();
 if(f.id==='profile-form')saveProfile(f);
 if(f.id==='round-form')saveRound(f);
 if(f.id==='coinche-contract-form')saveCoincheContract(f);
 if(f.id==='coinche-result-form')saveCoincheResults(f);
 if(f.id==='forest-score-form')saveForestForm();
 if(f.id==='adjust-form'){try{adjust(current(),f.dataset.id,parsePoints(f.elements.adjust.value));persist();closeSheet();render();flash('Score corrigé.');}catch(e){document.querySelector('#adjust-error').textContent=e.message;}}
 if(f.id==='timer-duration'){const m=Number(f.elements.minutes.value),s=Number(f.elements.seconds.value);if(!Number.isInteger(m)||!Number.isInteger(s)||m<0||m>1440||s<0||s>59||m+s===0){document.querySelector('#timer-error').textContent='Choisis une durée positive.';return;}changeTimer(t=>{reset(t);t.duration=(m*60+s)*1000;});}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const a=b.dataset.action,id=b.dataset.id,g=current();
 switch(a){
  case'home':case'history':case'settings':case'players':setRoute(a);break;
  case'new-game':addConfig(id);break;
  case'open-profile':setRoute('profile',id);break;
  case'new-profile':openProfileForm();break;
  case'edit-profile':openProfileForm(id);break;
  case'new-profile-for-player':openProfileForm(null,id);break;
  case'toggle-profile-archive':{const p=state.profiles.find(p=>p.id===id);if(!p)break;if(p.archived){p.archived=false;persist();render();flash('Joueur réactivé.');}else confirmSheet('Archiver ce joueur ?','Il ne sera plus proposé dans les nouvelles parties. Ses statistiques et son historique seront conservés.',()=>{p.archived=true;persist();render();flash('Joueur archivé.');},'btn full');break;}
  case'open-game':sort='order';setRoute('game',id);break;
  case'cancel-edit':draft=null;setRoute('game',activeId);break;
  case'edit-game':closeSheet();editGame();break;
  case'add-player':configChange(()=>{if(draft.module==='forest'&&(draft.players.length>=5||editing&&current()?.rounds.length)){flash('La liste des joueurs est complète ou le décompte est enregistré.');return;}const t=draft.teams.find(t=>t.active);draft.players.push(player('Joueur '+(draft.players.length+1),draft.settings.teamMode?t?.id||null:null));});break;
  case'remove-player':configChange(()=>{if(draft.module==='forest'&&(draft.players.length<=2||editing&&current()?.rounds.length)){flash('Garde au moins deux joueurs ; les résultats enregistrés conservent leurs participants.');return;}if(draft.players.length<=1)flash('Garde au moins un joueur.');else draft.players=draft.players.filter(p=>p.id!==id);});break;
  case'deactivate-player':case'activate-player':configChange(()=>{const p=draft.players.find(p=>p.id===id);if(p)p.active=a==='activate-player';});break;
  case'player-up':playerMove(id,-1);break;case'player-down':playerMove(id,1);break;
  case'add-team':configChange(()=>draft.teams.push(team('Équipe '+(draft.teams.length+1))));break;
  case'remove-team':configChange(()=>{if(draft.teams.length<=1){flash('Garde au moins une équipe.');return;}draft.teams=draft.teams.filter(t=>t.id!==id);draft.players.forEach(p=>{if(p.teamId===id)p.teamId=null;});});break;
  case'deactivate-team':case'activate-team':configChange(()=>{let t=draft.teams.find(t=>t.id===id);if(t)t.active=a==='activate-team';});break;
  case'sort-order':sort='order';render();break;case'sort-ranking':sort='ranking';render();break;
  case'new-round':showRound();break;case'edit-round':showRound(id);break;
  case'forest-calc':openForestCalculator(id,b.dataset.category);break;
  case'forest-calc-key':updateForestCalculator(id);break;
  case'forest-calc-apply':applyForestCalculator();break;
  case'coinche-help':showCoincheMemo();break;
  case'coinche-help-tab':showCoincheMemo(id);break;
  case'coinche-help-close':if(coincheHelp.open)coincheHelp.close();break;
  case'coinche-contract':showCoincheContract();break;
  case'coinche-results':showCoincheResults();break;
  case'coinche-contract-value':{const input=document.querySelector('#coinche-contract-form #contract');if(input)input.value=id;break;}
  case'coinche-pass':confirmSheet('Tout le monde passe ?','Aucun point ne sera marqué. La distribution passe au joueur suivant.',()=>{try{passDonne(g);persist();render();flash('Donne passée.');}catch(err){flash(err.message);}},'btn full');break;
  case'coinche-cancel':confirmSheet('Annuler cette donne ?','Aucun point ne sera ajouté. Le même donneur reste en place.',()=>{cancelDonne(g);persist();render();flash('Donne annulée.');},'btn full');break;
  case'skip-score':{const input=[...sheet.querySelectorAll('[data-points]')].find(x=>x.dataset.points===id);if(input){input.disabled=!input.disabled;b.textContent=input.disabled?'Passé':'Passer';b.setAttribute('aria-pressed',String(input.disabled));}break;}
  case'adjust-score':showAdjust(id);break;
  case'show-rounds':showRounds();break;
  case'delete-round':confirmSheet('Supprimer cette manche ?','Les scores seront recalculés.',()=>{deleteRound(g,id);persist();render();showRounds();});break;
  case'delete-adjust':confirmSheet('Supprimer cet ajustement ?','Le total du joueur sera recalculé.',()=>{checkpoint(g);g.adjustments=g.adjustments.filter(x=>x.id!==id);g.updatedAt=now();persist();render();showRounds();});break;
  case'undo':if(g&&undo(g)){persist();render();flash('Dernière action annulée.');}break;
  case'game-menu':showGameMenu();break;
  case'finish':confirmSheet('Terminer la partie ?','Elle restera accessible dans l’historique.',()=>{finish(g);persist();render();},'btn full');break;
  case'reopen':reopen(g);persist();render();flash('Partie reprise.');break;
  case'rematch':confirmSheet('Lancer la revanche ?','Les mêmes joueurs, équipes et paramètres seront utilisés. Tous les scores repartiront de zéro.',()=>{const newGame=rematch(g);state.games.push(newGame);persist();setRoute('game',newGame.id);},'btn full');break;
  case'delete-game':confirmSheet('Supprimer la partie ?','Cette suppression efface définitivement ses scores et ses manches.',()=>{state.games=state.games.filter(x=>x.id!==g.id);persist();setRoute('history');});break;
  case'delete-all':confirmSheet('Effacer l’historique ?','Toutes les parties, y compris celles en cours, seront supprimées de cet appareil. Les profils resteront mais leurs statistiques seront remises à zéro.',()=>{state.games=[];persist();render();});break;
  case'filter-module':filter.module=id;render();break;case'filter-status':filter.status=id;render();break;
  case'close-sheet':closeSheet();break;
  case'timer':unlockAudio();showTimer();break;case'timer-mode':changeTimer(t=>{if(t.mode!==id){reset(t);t.mode=id;releaseWake();}});break;
  case'timer-preset':changeTimer(t=>{reset(t);t.duration=Number(id)*1000;});break;
  case'timer-start':{unlockAudio();changeTimer(t=>{if(t.mode==='countdown'&&t.duration<=0)t.duration=60000;start(t);});requestWake();break;}
  case'timer-pause':changeTimer(t=>pause(t));releaseWake();break;case'timer-reset':changeTimer(t=>reset(t));releaseWake();break;
  case'test-alarm':unlockAudio();setTimeout(alarm,100);flash('Test de l’alarme.');break;
  case'export':exportData();break;case'import':document.querySelector('#import-file')?.click();break;
  case'install':if(installPrompt){installPrompt.prompt();installPrompt.userChoice.then(()=>{installPrompt=null;});}else flash('Utilise les étapes d’installation indiquées ci-dessus.');break;
  case'update-app':confirmSheet('Actualiser Score. ?','La partie est sauvegardée. Tu peux reprendre après l’actualisation.',()=>{if(persist())waitingWorker?.postMessage({type:'SKIP_WAITING'});},'btn full');break;
 }
});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
if('serviceWorker'in navigator){let wasControlled=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('./sw.js').then(reg=>{if(reg.waiting){waitingWorker=reg.waiting;if(route==='config')syncDraft();render();}reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller){waitingWorker=worker;if(route==='config')syncDraft();render();}});});}).catch(err=>console.warn('Hors ligne indisponible',err));navigator.serviceWorker.addEventListener('controllerchange',()=>{if(wasControlled)location.reload();wasControlled=true;});}
fromHash();timerTick();

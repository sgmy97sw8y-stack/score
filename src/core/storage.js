import {SCHEMA,finite,clone} from './model.js';
import {PROFILE_COLORS,assertUniqueProfiles} from './profiles.js';
import {isGuidedCoinche,assertDealerOrder,checkedContract} from '../games/coinche/flow.js';
import {validateForestGame} from '../games/forest/index.js';
const KEY='score.local.v1';
export function emptyState(){return {version:SCHEMA,games:[],profiles:[],settings:{sound:true,vibrate:true},timer:null};}
export function load(storage=globalThis.localStorage) {
  const raw=storage.getItem(KEY);if(raw===null)return emptyState();
  return validateState(JSON.parse(raw));
}
export function save(state,storage=globalThis.localStorage){storage.setItem(KEY,JSON.stringify(state));}
const str=x=>typeof x==='string'&&x.length<=1000;
const date=x=>str(x)&&Number.isFinite(Date.parse(x));
const id=x=>str(x)&&x.length>0&&x.length<150&&!['__proto__','constructor','prototype'].includes(x);
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const optionalNumber=x=>x===null||x===undefined||(finite(x)&&x>0);
function validateGame(g) {
  if(!object(g)||!id(g.id)||!str(g.name)||!['generic','coinche','forest'].includes(g.module)||!str(g.ruleVersion)||!date(g.createdAt)||!date(g.updatedAt)||(g.endedAt!==null&&!date(g.endedAt))||!object(g.settings))throw new Error('Partie invalide.');
  if(typeof g.settings.teamMode!=='boolean'||!['high','low'].includes(g.settings.win)||!optionalNumber(g.settings.target)||!optionalNumber(g.settings.maxRounds))throw new Error('Paramètres invalides.');
  if(!Array.isArray(g.players)||!Array.isArray(g.teams)||!Array.isArray(g.rounds)||!Array.isArray(g.adjustments))throw new Error('Données de partie invalides.');
  const unique=(list)=>new Set(list.map(p=>p.id)).size===list.length;
  for(const list of [g.players,g.teams]) {
    if(!list.every(p=>object(p)&&id(p.id)&&str(p.name)&&typeof p.active==='boolean')||!unique(list))throw new Error('Participants invalides.');
  }
  const teamIds=new Set(g.teams.map(t=>t.id)), participantIds=new Set((g.settings.teamMode?g.teams:g.players).map(p=>p.id));
  if(!g.players.every(p=>p.teamId===null||teamIds.has(p.teamId)))throw new Error('Équipe inconnue.');
  if(!g.players.every(p=>p.profileId===undefined||p.profileId===null||id(p.profileId)))throw new Error('Profil invalide.');
  assertUniqueProfiles(g.players);
  if(g.module==='coinche'&&(!g.settings.teamMode||g.players.length!==4||g.teams.length!==2||!['with','without'].includes(g.settings.announcements)||g.teams.some(t=>g.players.filter(p=>p.teamId===t.id).length!==2)))throw new Error('Configuration coinche invalide.');
  if(g.module==='coinche'&&g.settings.firstDealerId!==undefined){if(!isGuidedCoinche(g))throw new Error('Premier donneur invalide.');assertDealerOrder(g);}
  if(g.pendingDonne!==undefined){if(!object(g.pendingDonne)||g.pendingDonne.guided!==true||g.pendingDonne.passed!==false||!g.players.some(p=>p.id===g.pendingDonne.dealerId))throw new Error('Donne en cours invalide.');checkedContract(g,g.pendingDonne,g.pendingDonne.dealerId);}
  if(!unique(g.rounds)||!g.rounds.every(r=>object(r)&&id(r.id)&&date(r.at)&&object(r.points)&&Object.entries(r.points).every(([pid,n])=>participantIds.has(pid)&&finite(n)&&Math.abs(n)<=1e14)&&Array.isArray(r.roster)&&r.roster.every(p=>object(p)&&id(p.id)&&str(p.name))&&object(r.meta)))throw new Error('Manches invalides.');
  for(const r of g.rounds)if(r.meta.guided===true&&g.module==='coinche'){
    if(!isGuidedCoinche(g)||typeof r.meta.passed!=='boolean'||!g.players.some(p=>p.id===r.meta.dealerId)||g.teams.some(t=>!Object.hasOwn(r.points,t.id)||!Number.isSafeInteger(r.points[t.id])||r.points[t.id]<0))throw new Error('Donne guidée invalide.');
    if(r.meta.passed){if(Object.values(r.points).some(n=>n!==0))throw new Error('Une passe ne marque aucun point.');}
    else{checkedContract(g,r.meta,r.meta.dealerId);if(!Array.isArray(r.meta.beloteTeams)||new Set(r.meta.beloteTeams).size!==r.meta.beloteTeams.length||r.meta.beloteTeams.some(id=>!teamIds.has(id))||!str(r.meta.declarations))throw new Error('Informations de donne invalides.');}
  }
  if(!unique(g.adjustments)||!g.adjustments.every(a=>object(a)&&id(a.id)&&participantIds.has(a.participantId)&&date(a.at)&&finite(a.delta)&&Math.abs(a.delta)<=1e14))throw new Error('Corrections invalides.');
  validateForestGame(g);
  // Undo snapshots are validated independently, not trusted as executable content.
  if(Array.isArray(g.undo)){if(g.undo.length>20)throw new Error('Historique d’annulation invalide.');for(const snap of g.undo){if(!object(snap)||snap.undo!==undefined||snap.id!==g.id)throw new Error('Annulation invalide.');validateGame(snap);}}else if(g.undo!==undefined)throw new Error('Annulation invalide.');
  return g;
}
export function validateState(input) {
  if(!object(input)||input.version!==SCHEMA||!Array.isArray(input.games)||!object(input.settings))throw new Error('Format de sauvegarde incompatible.');
  if(new Set(input.games.map(g=>g.id)).size!==input.games.length)throw new Error('Identifiants de parties en double.');
  const profiles=input.profiles===undefined?[]:input.profiles;
  if(!Array.isArray(profiles)||!profiles.every(p=>object(p)&&id(p.id)&&str(p.name)&&p.name.trim().length>0&&p.name.length<=80&&PROFILE_COLORS.includes(p.color)&&date(p.createdAt)&&typeof p.archived==='boolean')||new Set(profiles.map(p=>p.id)).size!==profiles.length)throw new Error('Répertoire de joueurs invalide.');
  const knownProfiles=new Set(profiles.map(p=>p.id));
  const checkLinks=g=>{for(const p of g.players)if(p.profileId&&!knownProfiles.has(p.profileId))throw new Error('Profil de joueur inconnu.');for(const snap of g.undo||[])checkLinks(snap);};
  for(const g of input.games){validateGame(g);checkLinks(g);}
  if(typeof input.settings.sound!=='boolean'||typeof input.settings.vibrate!=='boolean')throw new Error('Réglages invalides.');
  const timer=input.timer;
  if(timer!==null&&timer!==undefined&&(!object(timer)||!['countdown','stopwatch'].includes(timer.mode)||!['idle','running','paused','finished'].includes(timer.status)||!finite(timer.duration)||timer.duration<0||!finite(timer.elapsed)||timer.elapsed<0||(timer.startedAt!==null&&!finite(timer.startedAt))))throw new Error('Minuteur invalide.');
  return {...clone(input),profiles:clone(profiles),timer:timer||null};
}
export function mergeImport(current, imported) {
  const clean=validateState(imported), known=new Set(current.games.map(g=>g.id));
  const add=clean.games.filter(g=>!known.has(g.id));
  const knownProfiles=new Set((current.profiles||[]).map(p=>p.id));
  const newProfiles=clean.profiles.filter(p=>!knownProfiles.has(p.id));
  return {state:{...current,profiles:[...(current.profiles||[]),...newProfiles],games:[...current.games,...add]},added:add.length,duplicates:clean.games.length-add.length,profilesAdded:newProfiles.length,profileDuplicates:clean.profiles.length-newProfiles.length};
}

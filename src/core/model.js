export const SCHEMA = 1;
export const uid = () => globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const now = () => new Date().toISOString();
export const clone = obj => JSON.parse(JSON.stringify(obj));
export const player = (name = '', teamId = null) => ({id:uid(),name,teamId,active:true});
export const team = (name = '') => ({id:uid(),name,active:true});
export const finite = value => typeof value === 'number' && Number.isFinite(value);
export function parsePoints(value) {
  const clean = String(value).trim().replace(',', '.');
  if (!clean || !/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(clean)) throw new Error('Saisis un nombre valide ou passe ce joueur.');
  const n = Number(clean);
  if (!finite(n) || Math.abs(n)>1e12) throw new Error('Valeur trop grande.');
  return n;
}
export function normalizeNumber(n) { return Number(n.toFixed(8)); }
export function makeGame({module='generic',name,players,teams=[],settings={}}) {
  const at=now();
  return {id:uid(),module,ruleVersion:module==='coinche'?'manual-preview-1':module==='forest'?'forest-final-1':'generic-1',name,players:clone(players),teams:clone(teams),settings:clone(settings),rounds:[],adjustments:[],createdAt:at,updatedAt:at,endedAt:null,undo:[]};
}
export function participants(game, onlyActive=false) {
  const list=game.settings.teamMode ? game.teams : game.players;
  return list.filter(p=>!onlyActive || p.active!==false);
}
export function totals(game) {
  const result=Object.fromEntries(participants(game).map(p=>[p.id,0]));
  for (const r of game.rounds) for(const [id,n] of Object.entries(r.points)) if(Object.hasOwn(result,id)&&finite(n)) result[id]=normalizeNumber(result[id]+n);
  for(const a of game.adjustments) if(Object.hasOwn(result,a.participantId)&&finite(a.delta)) result[a.participantId]=normalizeNumber(result[a.participantId]+a.delta);
  return result;
}
export function ranking(game,onlyActive=false) {
  const t=totals(game), direction=game.settings.win==='low'?1:-1;
  return participants(game,onlyActive).map((p,i)=>({...p,total:t[p.id]||0,initialOrder:i})).sort((a,b)=>direction*(a.total-b.total)||a.initialOrder-b.initialOrder).map((p,i,all)=>({...p,rank:i&&p.total===all[i-1].total?all.findIndex(a=>a.total===p.total)+1:i+1}));
}
export const winners=game=>ranking(game,true).filter(p=>p.rank===1);
export function checkpoint(game) {
  const {undo,...state}=game;
  game.undo=[...(undo||[]).slice(-19),clone(state)];
}
export function undo(game) {
  if(!game.undo?.length) return false;
  const previous=game.undo.pop(), remaining=game.undo;
  for(const key of Object.keys(game)) delete game[key];
  Object.assign(game,previous,{undo:remaining,updatedAt:now()});return true;
}
export function recordRound(game,points,meta={},roundId=null) {
  const ids=new Set(participants(game).map(p=>p.id));
  const entries=Object.entries(points);
  if(!entries.length||entries.some(([id,n])=>!ids.has(id)||!finite(n)))throw new Error('Renseigne au moins un score valide.');
  checkpoint(game);
  const old=game.rounds.find(r=>r.id===roundId);
  const record={id:old?.id||uid(),at:old?.at||now(),points:clone(points),roster:old?.roster||game.players.map(({id,name,teamId})=>({id,name,teamId})),meta:clone(meta)};
  if(old)game.rounds[game.rounds.indexOf(old)]=record;else game.rounds.push(record);
  game.updatedAt=now();return record;
}
export function deleteRound(game,id) {
  if(!game.rounds.some(r=>r.id===id))return false;
  checkpoint(game);game.rounds=game.rounds.filter(r=>r.id!==id);game.updatedAt=now();return true;
}
export function adjust(game,id,newTotal) {
  if(!finite(newTotal)||!participants(game).some(p=>p.id===id))throw new Error('Score invalide.');
  const delta=normalizeNumber(newTotal-totals(game)[id]);if(delta===0)return;
  checkpoint(game);game.adjustments.push({id:uid(),participantId:id,delta,at:now()});game.updatedAt=now();
}
export function reachedGoal(game) {
  return ((finite(game.settings.target)&&game.settings.target>0&&participants(game,true).some(p=>totals(game)[p.id]>=game.settings.target))
    ||(finite(game.settings.maxRounds)&&game.settings.maxRounds>0&&game.rounds.length>=game.settings.maxRounds));
}
export function rematch(game) {
  return makeGame({module:game.module,name:game.name,players:game.players.filter(p=>p.active!==false),teams:game.teams.filter(t=>t.active!==false),settings:game.settings});
}
export function finish(game) {checkpoint(game);game.endedAt=now();game.updatedAt=now();}
export function reopen(game) {checkpoint(game);game.endedAt=null;game.updatedAt=now();}

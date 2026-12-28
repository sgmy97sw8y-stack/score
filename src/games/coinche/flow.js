import {checkpoint,now,recordRound,parsePoints} from '../../core/model.js';

export const isGuidedCoinche=g=>g?.module==='coinche'&&typeof g.settings?.firstDealerId==='string';
export const contractTypes=['normal','coinche','surcoinche'];
export const suitIds=['spades','hearts','clubs','diamonds','all','none'];

export function assertDealerOrder(g){
 if(!isGuidedCoinche(g))return;
 const ps=g.players;
 if(ps.length!==4||!ps.some(p=>p.id===g.settings.firstDealerId))throw new Error('Choisis le premier donneur.');
 if(ps.some((p,i)=>p.teamId===ps[(i+1)%ps.length].teamId))throw new Error('L’ordre autour de la table doit alterner les deux équipes.');
}
export function nextDealer(g){
 const ps=g.players;
 if(!ps.length)return null;
 if(g.pendingDonne){const p=ps.find(p=>p.id===g.pendingDonne.dealerId);if(p)return p;}
 const last=g.rounds?.at(-1)?.meta?.dealerId;
 const i=last?ps.findIndex(p=>p.id===last):-1;
 return i>=0?ps[(i+1)%ps.length]:ps.find(p=>p.id===g.settings.firstDealerId)||ps[0];
}
export function contractLabel(c){return c==='capot'?'Capot':String(c||'');}
export function multiplierLabel(m){return {normal:'Normal',coinche:'Coinché',surcoinche:'Surcoinché'}[m]||'';}

export function checkedContract(g,value,dealerId=nextDealer(g)?.id){
 if(!isGuidedCoinche(g)||!g.players.some(p=>p.id===dealerId))throw new Error('Donneur inconnu.');
 const taker=value.taker,contract=String(value.contract||'').trim().toLowerCase(),suit=value.suit,multiplier=value.multiplier;
 if(!g.teams.some(t=>t.id===taker))throw new Error('Sélectionne l’équipe preneuse.');
 if(contract!=='capot'&&(!/^\d{1,5}$/.test(contract)||Number(contract)<=0))throw new Error('Choisis un contrat positif ou capot.');
 if(!suitIds.includes(suit))throw new Error('Sélectionne un atout.');
 if(!contractTypes.includes(multiplier))throw new Error('Sélectionne normal, coinché ou surcoinché.');
 return {guided:true,passed:false,dealerId,taker,contract,suit,multiplier};
}
export function startDonne(g,value){
 if(g.endedAt)throw new Error('Reprends la partie avant une nouvelle donne.');
 const contract=checkedContract(g,value,g.pendingDonne?.dealerId||nextDealer(g)?.id);
 checkpoint(g);g.pendingDonne=contract;g.updatedAt=now();return contract;
}
export function cancelDonne(g){
 if(!g.pendingDonne)return false;
 checkpoint(g);delete g.pendingDonne;g.updatedAt=now();return true;
}
export function passDonne(g){
 if(!isGuidedCoinche(g)||g.endedAt)throw new Error('Partie indisponible.');
 const dealerId=nextDealer(g)?.id;
 const record=recordRound(g,Object.fromEntries(g.teams.map(t=>[t.id,0])),{guided:true,passed:true,dealerId});
 delete g.pendingDonne;return record;
}
export function recordDonne(g,values,{roundId=null,beloteTeams=[],declarations='' }={}){
 const old=roundId?g.rounds.find(r=>r.id===roundId):null;
 if(roundId&&(!old||!old.meta.guided||old.meta.passed))throw new Error('Donne introuvable.');
 if(!old&&(!g.pendingDonne||g.endedAt))throw new Error('Valide le contrat d’abord.');
 const contract=checkedContract(g,old?old.meta:g.pendingDonne,old?old.meta.dealerId:g.pendingDonne.dealerId);
 const points=Object.create(null);
 for(const t of g.teams){
  const n=parsePoints(values[t.id]);
  if(!Number.isSafeInteger(n)||n<0)throw new Error('Saisis un nombre entier positif ou zéro pour chaque équipe.');
  points[t.id]=n;
 }
 const selected=[...new Set(beloteTeams)].filter(id=>g.teams.some(t=>t.id===id));
 const meta={...contract,beloteTeams:contract.suit==='none'?[]:contract.suit==='all'?selected:selected.slice(0,1),declarations:g.settings.announcements==='with'?String(declarations).slice(0,160):''};
 // The entered scores are final. Contract, multiplier and declarations are annotations only.
 const record=recordRound(g,points,meta,roundId);
 if(!old)delete g.pendingDonne;
 return record;
}

import {uid,now,ranking,normalizeNumber} from './model.js';

export const PROFILE_COLORS=['pink','ice','yellow','pistachio','lilac','peach'];
// Each choice pairs the profile's actual background with a tested dark foreground.
export const PROFILE_THEMES={
 pink:{bg:'#FFB3CD',fg:'#2429D9'},
 ice:{bg:'#CBE5EE',fg:'#2429D9'},
 yellow:{bg:'#FFBF18',fg:'#173F32'},
 pistachio:{bg:'#DCE8AE',fg:'#173F32'},
 lilac:{bg:'#E8E7FF',fg:'#2429D9'},
 peach:{bg:'#FFD8BD',fg:'#680B20'}
};
export const profileTheme=color=>PROFILE_THEMES[color]||PROFILE_THEMES.pink;
export function newProfile(name,color='pink') {
  name=String(name).trim();
  if(!name||name.length>80)throw new Error('Choisis un prénom ou un pseudo (80 caractères maximum).');
  if(!PROFILE_COLORS.includes(color))throw new Error('Couleur inconnue.');
  return {id:uid(),name,color,createdAt:now(),archived:false};
}
export function attachProfile(participant,profile) {
  participant.profileId=profile?.id||null;
  if(profile)participant.name=profile.name;
}
export function assertUniqueProfiles(players) {
  const ids=players.map(p=>p.profileId).filter(Boolean);
  if(new Set(ids).size!==ids.length)throw new Error('Un joueur enregistré ne peut apparaître qu’une fois dans une partie.');
}
// Statistics always derive from current archived results, never from opaque accumulated counters.
function resultFor(game,p) {
  const active=p.active!==false;
  const targetId=game.settings.teamMode?p.teamId:p.id;
  const ranks=ranking(game,true), result=ranks.find(r=>r.id===targetId);
  const scoredRounds=game.module==='coinche'?game.rounds.filter(r=>!r.meta?.passed):game.rounds;
  const hasScores=scoredRounds.some(r=>Object.hasOwn(r.points,targetId))||game.adjustments.some(a=>a.participantId===targetId);
  const scored=ranks.filter(r=>scoredRounds.some(round=>Object.hasOwn(round.points,r.id))||game.adjustments.some(a=>a.participantId===r.id)).length>=2;
  if(!game.endedAt)return {outcome:'ongoing',score:null,rank:null};
  // A player withdrawn from the game is recorded as participation but has no classified result.
  if(!active||!result||!hasScores||!scored||ranks.length<2)return {outcome:'unclassified',score:null,rank:null};
  const tiedFirst=ranks.filter(r=>r.rank===1).length>1;
  return {outcome:result.rank===1?(tiedFirst?'draw':'win'):'loss',score:result.total,rank:result.rank};
}
function summary(rows){
 const completed=rows.filter(r=>r.outcome!=='ongoing');
 const count=o=>completed.filter(r=>r.outcome===o).length;
 const wins=count('win'),losses=count('loss'),draws=count('draw'),unclassified=count('unclassified'),classified=wins+losses+draws;
 const values=completed.filter(r=>r.score!==null).map(r=>r.score);
 return {played:completed.length,ongoing:rows.length-completed.length,wins,losses,draws,unclassified,classified,winRate:classified?Math.round(wins/classified*100):null,average:values.length?normalizeNumber(values.reduce((a,b)=>a+b,0)/values.length):null};
}
export function profileStats(profileId,games){
 const rows=[];
 for(const game of games){
  const p=game.players.find(p=>p.profileId===profileId);if(!p)continue;
  const team=!!game.settings.teamMode;
  // Keep different games, score directions, rule versions and team modes separate.
  const key=JSON.stringify([game.module,game.module==='coinche'?'coinche':game.module==='forest'?'forest':game.name.trim().toLocaleLowerCase('fr'),team,game.settings.win,game.settings.announcements||'',game.ruleVersion]);
  const label=game.module==='coinche'?'Coinche · '+(game.settings.announcements==='with'?'avec annonces':'sans annonces'):game.module==='forest'?'Forêt Mixte':game.name;
  rows.push({gameId:game.id,label,key,team,winDirection:game.settings.win,endedAt:game.endedAt,updatedAt:game.updatedAt,participantName:p.name,...resultFor(game,p)});
 }
 const grouped=new Map();
 for(const r of rows){if(!grouped.has(r.key))grouped.set(r.key,[]);grouped.get(r.key).push(r);}
 const groups=[...grouped.values()].map(rs=>({key:rs[0].key,label:rs[0].label,team:rs[0].team,winDirection:rs[0].winDirection,...summary(rs)})).sort((a,b)=>b.played-a.played||a.label.localeCompare(b.label,'fr'));
 return {...summary(rows),groups,rows:rows.sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))};
}

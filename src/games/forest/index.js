import {player,recordRound,now,parsePoints} from '../../core/model.js';

export const forestCategories=[
 ['trees','Arbres'],
 ['vertical','Haut / Bas'],
 ['horizontal','Gauche / Droite'],
 ['cave','Grotte']
];
export const forest={
 id:'forest',title:'Forêt mixte.',description:'Le décompte final',theme:'forest',
 initial(){return {module:'forest',name:'Forêt Mixte',players:[player('Joueur 1'),player('Joueur 2')],teams:[],settings:{teamMode:false,win:'high',target:null,maxRounds:null}};}
};
export function assertForestSetup(g){
 if(g.module!=='forest')return;
 if(g.players.length<2||g.players.length>5||g.players.some(p=>!p.active||p.teamId!==null)||g.settings.teamMode||g.settings.win!=='high'||g.teams.length!==0||g.settings.target!==null||g.settings.maxRounds!==null)throw new Error('Forêt Mixte : de 2 à 5 joueurs individuels.');
}
export function normalizeForestScores(g,values){
 assertForestSetup(g);
 const breakdown=Object.create(null),points=Object.create(null);
 for(const p of g.players){
  breakdown[p.id]=Object.create(null);
  for(const [id] of forestCategories){
   const n=parsePoints(values?.[p.id]?.[id]);
   if(!Number.isSafeInteger(n)||n<0||n>1e9)throw new Error('Renseigne un nombre entier positif ou zéro pour chaque catégorie.');
   breakdown[p.id][id]=n;
  }
  points[p.id]=Object.values(breakdown[p.id]).reduce((a,b)=>a+b,0);
 }
 return {breakdown,points};
}
export function saveForestScore(g,values){
 if(g.module!=='forest')throw new Error('Partie non compatible.');
 const {breakdown,points}=normalizeForestScores(g,values);
 const r=recordRound(g,points,{forestFinal:true,breakdown},g.rounds[0]?.id||null);
 // One checkpoint for the score and finalization, so undo restores the entire entry.
 g.endedAt ||= now();g.updatedAt=now();return r;
}
export function validateForestGame(g){
 if(g.module!=='forest')return;
 assertForestSetup(g);
 if(g.ruleVersion!=='forest-final-1'||g.rounds.length>1||g.adjustments.length||Boolean(g.endedAt)!==Boolean(g.rounds.length))throw new Error('Décompte Forêt Mixte invalide.');
 if(g.rounds.length){
  const r=g.rounds[0];
  if(r.meta.forestFinal!==true)throw new Error('Décompte final manquant.');
  if(!r.meta.breakdown||typeof r.meta.breakdown!=='object'||Array.isArray(r.meta.breakdown)||Object.keys(r.meta.breakdown).length!==g.players.length||g.players.some(p=>{const row=r.meta.breakdown[p.id];return !row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).length!==forestCategories.length||forestCategories.some(([id])=>!Number.isSafeInteger(row[id]));}))throw new Error('Détail des catégories invalide.');
  const {points}=normalizeForestScores(g,r.meta.breakdown);
  if(g.players.some(p=>r.points[p.id]!==points[p.id]))throw new Error('Total Forêt Mixte incohérent.');
 }
}
export function newCalculator(initial=0){return {sum:initial,entry:'',sign:1};}
export function calculatorTotal(c){return c.sum+c.sign*Number(c.entry||0);}
export function calculatorKey(c,key){
 if(key==='clear')return newCalculator();
 if(key==='back')return {...c,entry:c.entry.slice(0,-1)};
 if(key==='+'||key==='-')return {sum:calculatorTotal(c),entry:'',sign:key==='+'?1:-1};
 if(/^\d$/.test(key)&&c.entry.length<10)return {...c,entry:(c.entry+key).replace(/^0+(?=\d)/,'')};
 return c;
}

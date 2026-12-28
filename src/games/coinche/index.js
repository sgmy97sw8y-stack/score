import {player,team} from '../../core/model.js';
export const coinche={
  id:'coinche',title:'Coinche.',description:'Avec ou sans annonces',theme:'coinche',initial(){
    const a=team('Nous'),b=team('Eux');
    const players=[player('Joueur 1',a.id),player('Joueur 2',b.id),player('Joueur 3',a.id),player('Joueur 4',b.id)];
    return {module:'coinche',name:'Coinche',players,teams:[a,b],settings:{teamMode:true,win:'high',target:1000,maxRounds:null,announcements:'without',firstDealerId:players[0].id}};
  }
};
export const suits=[['spades','♠','Pique'],['hearts','♥','Cœur'],['clubs','♣','Trèfle'],['diamonds','♦','Carreau'],['all','TA','Tout-atout'],['none','SA','Sans-atout']];
export function suitName(id){return suits.find(s=>s[0]===id)?.[2]||id;}

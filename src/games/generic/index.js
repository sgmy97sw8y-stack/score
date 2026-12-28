import {player,team} from '../../core/model.js';
export const generic={
  id:'generic',title:'Jeux de société.',description:'Le compteur universel',theme:'default',initial(){
    return {module:'generic',name:'',players:[player('Joueur 1'),player('Joueur 2')],teams:[team('Équipe 1'),team('Équipe 2')],settings:{teamMode:false,win:'high',target:null,maxRounds:null}};
  }
};

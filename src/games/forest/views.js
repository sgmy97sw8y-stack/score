import {esc,fmt,icon} from '../../core/dom.js';
import {ranking} from '../../core/model.js';
import {forestCategories,calculatorTotal} from './index.js';
const categoryIcons={trees:'tree',vertical:'arrows-up-down',horizontal:'arrows-left-right',cave:'cave'};
export function forestArt(){return '<span class="art" aria-hidden="true"><span class="forest-art"><i class="forest-tree tall"></i><i class="forest-tree short"></i><i class="forest-sun"></i><i class="forest-ground"></i></span></span>';}
export function forestGameView(g,header,profiles=[]){
 const done=!!g.endedAt, old=g.rounds[0]?.meta.breakdown||{}, ranked=done?ranking(g,true):[], top=ranked[0]?.total, winners=ranked.filter(x=>x.total===top);
 return `${header}
 ${done?`<div class="forest-victory"><small>${winners.length>1?'Victoire partagée':'Victoire'}</small><h2>${winners.map(p=>esc(p.name)).join(' & ')}</h2><strong>${fmt(top)} <small>points</small></strong></div><div class="forest-ranking">${ranked.map(p=>`<div><span class="forest-rank">${p.rank}</span><b>${esc(p.name)}</b><strong>${fmt(p.total)}</strong></div>`).join('')}</div>`:''}
 <form id="forest-score-form" class="stack">
 <div class="forest-heading"><h2>Décompte final.</h2><p class="muted">Additionne les cartes visibles par catégorie. Chaque carte dans la grotte rapporte 1 point.</p></div>
 ${g.players.length>2?'<p class="muted">Fais défiler le tableau pour voir tous les joueurs.</p>':''}
 <div class="forest-table-wrap" tabindex="0" role="region" aria-label="Tableau des points par joueur">
 <table class="forest-table"><thead><tr><th scope="col">Catégorie</th>${g.players.map((p,i)=>{const profile=profiles.find(x=>x.id===p.profileId);return `<th scope="col" class="${profile?'color-'+esc(profile.color):'forest-col-'+(i%5)}">${esc(p.name)}</th>`;}).join('')}</tr></thead>
 <tbody>${forestCategories.map(([id,label])=>`<tr><th scope="row"><span class="forest-category-icon" aria-hidden="true">${icon(categoryIcons[id],20)}</span>${label}${id==='cave'?'<small>1 pt / carte</small>':''}</th>${g.players.map(p=>`<td><div class="forest-cell"><input type="text" inputmode="numeric" pattern="[0-9]+" required value="${esc(old[p.id]?.[id]??0)}" data-forest-cell="true" data-player-id="${esc(p.id)}" data-category="${id}" aria-label="${esc(label+' — '+p.name)}" maxlength="10"><button type="button" class="forest-calc-button" data-action="forest-calc" data-id="${esc(p.id)}" data-category="${id}" aria-label="Calculette ${esc(label+' — '+p.name)}">${icon('calculator',18)}</button></div></td>`).join('')}</tr>`).join('')}</tbody>
 <tfoot><tr><th scope="row">Total</th>${g.players.map(p=>`<td data-forest-total="${esc(p.id)}">${fmt(Object.values(old[p.id]||{}).reduce((a,b)=>a+b,0))}</td>`).join('')}</tr></tfoot></table></div>
 <p class="form-error" id="forest-error" role="alert"></p>
 <button class="btn full" type="submit">${done?'Enregistrer les corrections':'Enregistrer les résultats'} ${icon('check')}</button>
 <div class="grid2"><button class="btn secondary" type="button" data-action="edit-game">Modifier les joueurs</button><button class="btn secondary" type="button" data-action="undo" ${g.undo?.length?'':'disabled'}>${icon('undo',18)} Annuler</button></div>
 ${done?'<button class="btn secondary full" type="button" data-action="rematch">Revanche</button>':''}
 </form>`;
}
export function forestCalculatorView(c,name,category){
 const op=c.sign===-1?'−':'+';
 return `<div class="stack forest-calculator"><p class="muted">${esc(name)} · ${esc(category)}</p><div class="forest-calc-display"><small data-forest-calc-expr>${fmt(c.sum)} ${op} ${c.entry||'0'}</small><strong data-forest-calc-total>${fmt(calculatorTotal(c))}</strong></div><div class="forest-keypad">${[['clear','C'],['back','⌫'],['-','−'],['+','+'],['7','7'],['8','8'],['9','9'],['4','4'],['5','5'],['6','6'],['1','1'],['2','2'],['3','3'],['0','0']].map(([key,label])=>`<button type="button" class="forest-key ${['+','-','clear','back'].includes(key)?'op':''}" data-action="forest-calc-key" data-id="${key}" aria-label="${key==='clear'?'Effacer tout':key==='back'?'Effacer le dernier chiffre':key==='+'?'Ajouter':key==='-'?'Soustraire':key}">${label}</button>`).join('')}</div><p class="form-error" id="forest-calc-error" role="alert"></p><button class="btn full" type="button" data-action="forest-calc-apply">Valider le sous-total ${icon('check')}</button><button class="btn ghost full" type="button" data-action="close-sheet">Annuler</button></div>`;
}

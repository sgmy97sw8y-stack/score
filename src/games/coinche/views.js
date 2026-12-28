import {esc,fmt,icon} from '../../core/dom.js';
import {totals} from '../../core/model.js';
import {suits,suitName} from './index.js';
import {nextDealer,contractLabel,multiplierLabel} from './flow.js';
const teamName=(g,id)=>g.teams.find(t=>t.id===id)?.name||'Équipe';
const playerName=(g,id)=>g.players.find(p=>p.id===id)?.name||'Joueur';

function choices(name,options,value,cls=''){
 return `<div class="coinche-choices ${cls}">${options.map(([id,label])=>`<label class="coinche-choice"><input type="radio" name="${name}" value="${esc(id)}" ${id===value?'checked':''} required><span>${esc(label)}</span></label>`).join('')}</div>`;
}
export function dealerSetup(g){
 return `<div class="field"><label for="firstDealerId">Premier donneur</label><select id="firstDealerId" name="firstDealerId">${g.players.map(p=>`<option value="${esc(p.id)}" ${p.id===g.settings.firstDealerId?'selected':''}>${esc(p.name)} — ${esc(teamName(g,p.teamId))}</option>`).join('')}</select><small>La distribution tourne ensuite dans l’ordre des joueurs, une équipe après l’autre.</small></div>`;
}
export function dealerStatus(g){
 const p=nextDealer(g);if(!p)return '';
 return `<div class="dealer-panel"><span class="dealer-symbol" aria-hidden="true">♠</span><div class="grow"><small>À la distribution</small><strong>${esc(p.name)}</strong><small>${esc(teamName(g,p.teamId))}</small></div>${g.pendingDonne?'<span class="dealer-tag">En cours</span>':''}</div>`;
}
export function dealSummary(g,meta){
 if(meta?.passed)return 'Tout le monde passe';
 if(!meta?.guided)return '';
 return `${esc(teamName(g,meta.taker))} · ${esc(contractLabel(meta.contract))} ${esc(suitName(meta.suit))} · ${esc(multiplierLabel(meta.multiplier))}`;
}
export function pendingPanel(g){
 const m=g.pendingDonne;if(!m)return '';
 return `<div class="deal-pending stack"><div><small>Contrat validé</small><h2>${esc(contractLabel(m.contract))} ${esc(suitName(m.suit))}</h2><p>${esc(teamName(g,m.taker))} · ${esc(multiplierLabel(m.multiplier))}</p></div><button class="btn full" data-action="coinche-results">Saisir les points ${icon('arrow',19)}</button><div class="grid2"><button class="btn secondary" data-action="coinche-contract">Modifier contrat</button><button class="btn ghost" data-action="coinche-cancel">Annuler donne</button></div></div>`;
}
export function contractForm(g){
 const m=g.pendingDonne||{},p=nextDealer(g);
 return `<form id="coinche-contract-form" class="stack coinche">
 <div class="dealer-panel"><span class="dealer-symbol" aria-hidden="true">♠</span><div><small>Donne ${g.rounds.length+1} · Distribution</small><strong>${esc(p?.name||'')}</strong><small>${esc(teamName(g,p?.teamId))}</small></div></div>
 <fieldset><legend>Équipe preneuse</legend>${choices('taker',g.teams.map(t=>[t.id,t.name]),m.taker)}</fieldset>
 <div class="field"><label for="contract">Contrat</label><input id="contract" name="contract" value="${esc(m.contract==='capot'?'Capot':m.contract||'80')}" maxlength="5" autocomplete="off" required placeholder="80"><div class="contract-presets">${[80,90,100,110,120,130,140,150,160,'Capot'].map(c=>`<button type="button" class="chip" data-action="coinche-contract-value" data-id="${c}">${c}</button>`).join('')}</div></div>
 <fieldset><legend>Atout</legend><div class="coinche-choices suits">${suits.map(([id,symbol,name])=>`<label class="coinche-choice suit-tile ${['hearts','diamonds'].includes(id)?'red':''}"><input type="radio" name="suit" value="${id}" ${m.suit===id?'checked':''} required><span><b>${symbol}</b><small>${name}</small></span></label>`).join('')}</div></fieldset>
 <fieldset><legend>Type de contrat</legend>${choices('multiplier',[['normal','Normal'],['coinche','Coinché'],['surcoinche','Surcoinché']],m.multiplier||'normal','three')}</fieldset>
 <p class="form-error" id="coinche-contract-error" role="alert"></p>
 <button class="btn full" type="submit">Valider le contrat ${icon('check')}</button>
 <button class="btn secondary full" type="button" data-action="coinche-pass">Tout le monde passe</button></form>`;
}
export function resultForm(g,r=null){
 const m=r?.meta||g.pendingDonne, current=totals(g);
 return `<form id="coinche-result-form" class="stack coinche" data-round-id="${esc(r?.id||'')}">
 <div class="deal-summary"><small>Contrat · ${esc(playerName(g,m.dealerId))} distribue</small><h2>${esc(contractLabel(m.contract))} ${esc(suitName(m.suit))}</h2><p>${esc(teamName(g,m.taker))} · ${esc(multiplierLabel(m.multiplier))}</p></div>
 ${m.suit==='none'?'':`<fieldset><legend>Belote-rebelote (facultatif)</legend>${m.suit==='all'?`<div class="coinche-choices">${g.teams.map(t=>`<label class="coinche-choice"><input type="checkbox" name="beloteTeams" value="${esc(t.id)}" ${m.beloteTeams?.includes(t.id)?'checked':''}><span>${esc(t.name)}</span></label>`).join('')}</div>`:`${choices('beloteTeams',[['','Aucune'],...g.teams.map(t=>[t.id,t.name])],m.beloteTeams?.[0]||'','three')}`}</fieldset>`}
 ${g.settings.announcements==='with'? `<div class="field"><label for="declarations">Annonces (facultatif)</label><input id="declarations" name="declarations" value="${esc(m.declarations||'')}" maxlength="160" placeholder="Équipe et annonces validées"></div>`:''}
 <fieldset><legend>Points finaux à ajouter</legend><p class="muted">Inclus déjà la belote, les annonces et les éventuels multiplicateurs.</p><div class="grid2 score-input-grid">${g.teams.map((t,i)=>`<label class="score-input ${i?'alt':''}"><span>${esc(t.name)}</span><input type="number" inputmode="numeric" min="0" step="1" autocomplete="off" required placeholder="0" name="points-${esc(t.id)}" data-coinche-score="${esc(t.id)}" data-base="${esc(current[t.id]-(r?.points[t.id]||0))}" value="${r?esc(r.points[t.id]??0):''}"><small>Total : <b data-coinche-total="${esc(t.id)}">${fmt(current[t.id])}</b></small></label>`).join('')}</div></fieldset>
 <p class="form-error" id="coinche-result-error" role="alert"></p><button class="btn full" type="submit">${r?'Enregistrer la correction':'Valider les points'} ${icon('check')}</button></form>`;
}

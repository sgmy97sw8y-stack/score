import {icon} from '../../core/dom.js';

// Barème informatif, pas un moteur de calcul. La variante de tout-atout est
// celle choisie par l'utilisateur : 258 points bruts, conversion sur 162.
export const cardValues=[
 ['As',11,11,19],['10',10,10,10],['Roi',4,4,4],['Dame',3,3,3],
 ['Valet',20,2,2],['9',14,0,0],['8',0,0,0],['7',0,0,0]
];
const tabs=[['cards','Cartes'],['announcements','Annonces'],['scores','Contrats']];

export function memoButton(){
 return `<button class="coinche-help-button" type="button" data-action="coinche-help" title="Mémo coinche" aria-label="Ouvrir le mémo de coinche">${icon('bulb',22)}</button>`;
}

function valueTable(headers,rows){
 return `<table class="memo-table"><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([name,...values])=>`<tr><th scope="row">${name}</th>${values.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function cards(){
 return `<section class="memo-section stack" aria-label="Valeurs des cartes">
 <div class="memo-highlight"><h3>Valeur par carte</h3><p>En tout-atout, utilise la colonne Atout.</p></div>
 ${valueTable(['Carte','Atout','Hors atout','Sans atout'],cardValues)}
 <div class="memo-order"><strong>Ordre de force</strong><p><b>Atout / tout-atout :</b> V · 9 · As · 10 · R · D · 8 · 7</p><p><b>Hors atout / sans-atout :</b> As · 10 · R · D · V · 9 · 8 · 7</p></div>
 <div class="memo-totals"><div><small>Atout classique</small><strong>162</strong></div><div><small>Sans atout</small><strong>162</strong></div><div><small>Tout atout</small><strong>258</strong><small>bruts</small></div></div>
 <p><strong>Dix de der :</strong> +10 points pour le dernier pli, déjà compris dans ces totaux.</p>
 <div class="memo-highlight"><h3>Tout-atout : conversion</h3><p>Points bruts × 162 ÷ 258 (≈ 0,628). Ajouter ensuite la belote et les annonces éventuelles. Exemple : 198 points bruts ≈ 124 points.</p></div>
 </section>`;
}
function announcements(mode){
 return `<section class="memo-section stack" aria-label="Valeurs des annonces">
 <div class="memo-highlight"><div class="memo-label">Belote-rebelote</div><div class="memo-big">+20</div><p>Roi et dame d’atout chez un même joueur. Conservée par son équipe, même si elle chute. Sans-atout : aucune belote ; tout-atout : jusqu’à 4, soit 80 points.</p></div>
 ${mode==='without'?'<p class="memo-note">Cette partie est sans annonces : la belote reste possible, mais les autres annonces ci-dessous ne comptent pas.</p>':''}
 <h3>Suites et carrés</h3>
 ${valueTable(['Annonce','Points'],[['Tierce · 3 cartes de suite',20],['Cinquante · 4 cartes',50],['Cent · 5 cartes',100],['Carré de valets',200],['Carré de 9',150],['Carré d’as, de 10, de rois ou de dames',100],['Carré de 7 ou de 8',0]])}
 <p><strong>Sans-atout :</strong> carré d’as = 200, carré de 10 = 150 ; carrés de rois, dames, valets et 9 = 100.</p>
 <div class="memo-order"><strong>Qui marque les annonces ?</strong><p>Seul le camp qui présente la meilleure annonce comptabilise ses annonces. À valeur égale, comparer la nature de l’annonce (carré avant suite), puis la hauteur, puis l’atout. Si l’égalité subsiste, aucune annonce n’est retenue. La belote reste distincte.</p><p>Les annonces retenues assistent la réalisation du contrat.</p></div>
 </section>`;
}
function scores(){
 return `<section class="memo-section stack" aria-label="Comptage des contrats">
 <div class="memo-multipliers"><div><small>Normal</small><strong>×1</strong></div><div><small>Coinché</small><strong>×2</strong></div><div><small>Surcoinché</small><strong>×4</strong></div></div>
 <div class="memo-order"><strong>Contrat réussi</strong><p>Les preneurs atteignent le contrat et dépassent la défense. Ils marquent les points réalisés + le contrat ; la défense marque ses points.</p><strong>Contrat chuté</strong><p>La défense marque 160 + le contrat. Les preneurs ne marquent pas de points de plis, mais conservent leur belote éventuelle.</p><strong>Coinché ou surcoinché</strong><p>Le camp gagnant reçoit la base 160 + le contrat, doublée ou quadruplée. Dans le barème de référence, ajoute aussi au gagnant ses belotes et les annonces attribuées à son camp avant de multiplier. Le perdant garde sa belote, sans la multiplier. Les annonces peuvent changer de camp en cas de chute.</p></div>
 <h3>Exemple · contrat de 100</h3>
 <p class="muted">Hors belote, annonces et capot.</p>
 ${valueTable(['Type','Réussi (110 / 52)','Chuté'],[['Normal','210 / 50','0 / 260'],['Coinché','520 / 0','0 / 520'],['Surcoinché','1 040 / 0','0 / 1 040']])}
 <p>Les points de marque sont arrondis à la dizaine la plus proche : 84 → 80, 85 → 90. L’arrondi ne suffit pas pour réussir un contrat.</p>
 <div class="memo-highlight"><h3>Capot</h3><p>Remporter les huit plis : base de 250 points. Capot non annoncé réussi par les preneurs : 250 + contrat. Capot annoncé et réussi : 500, 1 000 si coinché, 2 000 si surcoinché (hors bonus).</p><p class="memo-note">Un capot annoncé puis chuté varie selon les règles de table (base 410 ou 500). Convenez de votre barème avant de jouer.</p></div>
 <p><strong>Tout le monde passe :</strong> zéro point, nouveau donneur.</p>
 </section>`;
}
export function memoView(tab='cards',mode='with'){
 if(!tabs.some(([id])=>id===tab))tab='cards';
 return `<div class="memo-header"><div class="memo-title"><span class="memo-bulb" aria-hidden="true">${icon('bulb',27)}</span><h2 id="coinche-help-title">Mémo coinche.</h2><button class="memo-close" type="button" data-action="coinche-help-close" aria-label="Fermer le mémo">${icon('close')}</button></div><nav class="memo-tabs" aria-label="Sections du mémo">${tabs.map(([id,label])=>`<button type="button" data-action="coinche-help-tab" data-id="${id}" aria-pressed="${id===tab}">${label}</button>`).join('')}</nav></div>
 <div class="memo-body">${tab==='cards'?cards():tab==='announcements'?announcements(mode):scores()}
 <p class="memo-sources">Repères : <a href="https://www.ffbelote.org/regles-coinche/" target="_blank" rel="noopener noreferrer">Fédération française de belote</a> et <a href="https://www.ffbelote.org/documents/REGLES-DE-LA-BELOTE-COINCHEE.pdf" target="_blank" rel="noopener noreferrer">règlement PDF</a>, avec la variante tout-atout choisie. Les règles de table peuvent différer.</p><p class="memo-manual">Score. additionne uniquement les points finaux que tu saisis.</p></div>`;
}

export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const fmt=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:8}).format(n);
export const dateFmt=s=>new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium',timeStyle:'short'}).format(new Date(s));
export const shortDate=s=>new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'long'}).format(new Date(s));
export const icons={
 home:'<path d="m3 10 9-7 9 7v10H6V10M10 20v-6h5v6"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 5"/>',
 history:'<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7M12 7v5l4 2"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/><circle cx="12" cy="12" r="8"/>',
 arrow:'<path d="M5 19 19 5M8 5h11v11"/>',
 back:'<path d="m14 5-7 7 7 7"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 calculator:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M8 6h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2"/>',
 tree:'<path d="m12 2-7 9h4l-5 7h16l-5-7h4zM12 18v4"/>',
 'arrows-up-down':'<path d="M12 3v18m-4-14 4-4 4 4M8 17l4 4 4-4"/>',
 'arrows-left-right':'<path d="M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4"/>',
 cave:'<path d="M2 21 5 10 10 4l4 1 5 6 3 10H2zM9 21v-6a3 3 0 0 1 6 0v6"/>',
 bulb:'<path d="M9 18h6M10 22h4M8 15c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7l-.5 1h-7zM2 4l2 1m16 0 2-1M12 1V0"/>',
 edit:'<path d="m4 20 4-1 12-12-4-4L4 15zM13 6l4 4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
 undo:'<path d="M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',
 upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v7m4-7v7"/>',
 trophy:'<path d="M7 3h10v8a5 5 0 0 1-10 0zM7 5H3v3a5 5 0 0 0 4 5m10-8h4v3a5 5 0 0 1-4 5M12 16v5m-5 0h10"/>',
};
export const icon=(name,size=22)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||''}</svg>`;
export const action=(act,label,{cls='',id='',attrs='',body=''}={})=>`<button type="button" class="${cls}" data-action="${act}"${id?' data-id="'+esc(id)+'"':''} ${attrs}>${body||esc(label)}</button>`;

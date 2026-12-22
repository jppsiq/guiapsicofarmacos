/* Guia de Psicofármacos: aplicação. Os dados vêm de dados/*.json (embutidos no build). */
(function(){
'use strict';
const D = JSON.parse(document.getElementById('dados').textContent);
const subBase = f => String(f.subclasse||'').replace(/\s*\(.*\)\s*$/,'');
const SUBORD = {}; D.farmacos.forEach((f,i)=>{ const k=f.classe+'|'+subBase(f); if(!(k in SUBORD)) SUBORD[k]=i; });
const F = D.farmacos.slice().sort((a,b)=>a.nome.localeCompare(b.nome,'pt'));
const byId = Object.fromEntries(F.map(f=>[f.id,f]));
const CL = Object.fromEntries(D.classes.map(c=>[c.id,c]));
const app = document.getElementById('app');

/* utilidades */
const esc = s => String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const arr = x => x==null ? [] : Array.isArray(x) ? x : [x];
const txt = x => Array.isArray(x) ? x.join(' ') : (x==null?'':String(x));
/* texto com marcação mínima: **negrito** e quebras */
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
const lista = xs => arr(xs).length ? '<ul>'+arr(xs).map(x=>'<li>'+md(x)+'</li>').join('')+'</ul>' : '';
const store = {
  get(k,d){ try{ const v = localStorage.getItem('gpf.'+k); return v==null?d:JSON.parse(v);}catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem('gpf.'+k, JSON.stringify(v)); }catch(e){} }
};
function toast(m){ const t=document.createElement('div'); t.className='toast'; t.textContent=m; document.body.appendChild(t); setTimeout(()=>t.remove(),1800); }
const clsColor = id => 'var(--c-'+((CL[id]||{}).cor||'out')+')';
const clsName = id => (CL[id]||{}).nome || id;
function clsChip(f){ return `<span class="chip cls" style="--cc:${clsColor(f.classe)}"><span class="dot"></span>${esc(clsName(f.classe))}${f.subclasse?' · '+esc(f.subclasse):''}</span>`; }

/* estado */
const S = {
  fav: new Set(store.get('fav',[])),
  cmp: store.get('cmp',[]).filter(id=>byId[id]),
  itx: store.get('itx',[]),
  q: '', filtros: {classe:'', indicacao:'', pop:'', ae:[]}
};
const saveSets = () => { store.set('fav',[...S.fav]); store.set('cmp',S.cmp); store.set('itx',S.itx); };

/* tema */
function applyTheme(t){ if(t) document.documentElement.setAttribute('data-theme',t); else document.documentElement.removeAttribute('data-theme'); }
applyTheme(store.get('tema',null));
const temTx=s=>/[\p{L}\d]/u.test(String(s||'')); // há texto de verdade (não só ponto ou traço)
function curTheme(){ const t=document.documentElement.getAttribute('data-theme'); if(t) return t; return matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'; }

/* ícones */
const I = {
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
  staro:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
  cols:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/></svg>',
  link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 12h8M5 8a4 4 0 0 0 0 8h2M19 8a4 4 0 0 1 0 8h-2"/></svg>',
  pdf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/></svg>',
  swap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
  scale:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/></svg>',
  lista:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  alert:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/></svg>'
};


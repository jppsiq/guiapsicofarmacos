/* ---------- FILTROS EM MENUS: um componente para Fármacos, Psicoterapias, Intervenções e Materiais ----------
   Uma linha com a busca local e os menus; abaixo, a contagem, os filtros ativos removíveis e "Limpar filtros".
   Os filtros ficam no endereço da página (#psicoterapias?cond=TOC). No celular, um botão "Filtros" abre uma folha. */
const evN=e=>({A:3,B:2,C:1,D:0})[e]??0;
const evPontos=e=>`<span class="evp" role="img" aria-label="Evidência ${esc(String(EVID_T[e]||'').replace(/^Evidência /i,'').toLowerCase())} (${esc(e)})" title="${esc(EVID_T[e]||'')} (${esc(e)})">${[0,1,2].map(k=>`<i class="${k<evN(e)?'on':''}"></i>`).join('')}</span>`;
const evLegenda=()=>`<span class="evl"><span class="evl-t">Evidência:</span><span>${evPontos('A')}alta</span><span>${evPontos('B')}moderada</span><span>${evPontos('C')}baixa</span><span>${evPontos('D')}relatos</span></span>`;
/* parâmetros no endereço */
function rotaParams(){ const h=location.hash; const i=h.indexOf('?'); return new URLSearchParams(i<0?'':h.slice(i+1)); }
function rotaGrava(obj){ const base=location.hash.split('?')[0]||'#'; const p=new URLSearchParams(); Object.entries(obj).forEach(([k,v])=>{ if(Array.isArray(v)){ if(v.length) p.set(k,v.join(',')); } else if(v===true) p.set(k,'1'); else if(v) p.set(k,v); }); const s=p.toString(); try{ history.replaceState(null,'',base+(s?'?'+s:'')); }catch(e){} }
let FX_ABERTO=null;
const FX_CHEV='<svg class="fx-c" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
/* cfg: {id, q:{v,ph,aria}, menus:[{k,rot,multi,toggle,on,busca,valor,op:[{v,l,n,g}]}], n, rotN:[singular,plural], legenda} */
function fxHTML(cfg){
  const ativos=[];
  const menus=cfg.menus.map(m=>{
    if(m.toggle){ if(m.on) ativos.push({k:m.k,v:'1',l:m.rot}); return `<button type="button" class="fx-b fx-t ${m.on?'on':''}" data-fxt="${m.k}" aria-pressed="${!!m.on}">${m.icone||''}${esc(m.rot)}</button>`; }
    const sel=m.multi?arr(m.valor):(m.valor?[m.valor]:[]);
    const nomes=sel.map(v=>{ const o=m.op.find(x=>x.v===v); return o?o.l:v; });
    nomes.forEach((l,i)=>ativos.push({k:m.k,v:sel[i],l:m.rot+': '+l}));
    const rot=sel.length?(m.multi&&sel.length>1?`${m.rot}: ${sel.length}`:`${m.rot}: ${nomes[0]}`):m.rot;
    return `<div class="fx-m"><button type="button" class="fx-b ${sel.length?'on':''}" data-fxm="${m.k}" aria-haspopup="true" aria-expanded="false" aria-controls="fxp-${cfg.id}-${m.k}"><span>${esc(rot)}</span>${FX_CHEV}</button>
      <div class="fx-p" id="fxp-${cfg.id}-${m.k}" data-fxp="${m.k}" role="dialog" aria-label="${esc(m.rot)}" hidden>${fxOpcoes(cfg,m,sel)}</div></div>`;
  }).join('');
  const n=cfg.n, rn=cfg.rotN||['resultado','resultados'];
  return `<div class="fx noprint" data-fx="${cfg.id}">
    <div class="fx-l">
      <label class="fx-q">${I.search}<input type="search" data-fxq value="${esc(cfg.q.v||'')}" placeholder="${esc(cfg.q.ph)}" aria-label="${esc(cfg.q.aria||cfg.q.ph)}" autocomplete="off"></label>
      <div class="fx-ms">${menus}</div>
      <button type="button" class="fx-b fx-cel" data-fxcel aria-haspopup="dialog">Filtros${ativos.length?` (${ativos.length})`:''}</button>
      ${cfg.legenda?`<div class="fx-leg">${cfg.legenda}</div>`:''}
    </div>
    <div class="fx-at"><span class="fx-cnt" aria-live="polite">${n} ${n===1?rn[0]:rn[1]}</span>${ativos.map(a=>`<button type="button" class="fx-chip" data-fxrm="${a.k}" data-v="${esc(a.v)}" aria-label="Remover filtro ${esc(a.l)}">${esc(a.l)}<span aria-hidden="true">×</span></button>`).join('')}${ativos.length||cfg.q.v?`<button type="button" class="fx-limpa" data-fxlimpa>Limpar filtros</button>`:''}</div>
  </div>`;
}
function fxOpcoes(cfg,m,sel){
  const grupos=[]; m.op.forEach(o=>{ const g=o.g||''; let x=grupos.find(y=>y[0]===g); if(!x){ x=[g,[]]; grupos.push(x); } x[1].push(o); });
  const op=o=>{ const on=sel.includes(o.v); const des=!on&&o.n===0;
    return m.multi?`<label class="fx-o ${on?'on':''} ${des?'des':''}"><input type="checkbox" data-fxo="${m.k}" value="${esc(o.v)}" ${on?'checked':''} ${des?'disabled':''}><span>${esc(o.l)}</span>${o.n!=null?`<span class="fx-n">${o.n}</span>`:''}</label>`
      :`<button type="button" class="fx-o ${on?'on':''} ${o.grupo?'fx-og':''}" role="menuitemradio" aria-checked="${on}" data-fxo="${m.k}" data-v="${esc(o.v)}" ${des?'disabled':''}><span>${esc(o.l)}</span>${o.n!=null?`<span class="fx-n">${o.n}</span>`:''}</button>`; };
  return `${m.busca?`<input type="search" class="fx-pq" placeholder="Filtrar ${esc(m.rot.toLowerCase())}" aria-label="Filtrar opções de ${esc(m.rot.toLowerCase())}">`:''}
    <div class="fx-os">${!m.multi?`<button type="button" class="fx-o fx-todos ${sel.length?'':'on'}" data-fxo="${m.k}" data-v="">${esc(m.todos||'Todos')}</button>`:''}${grupos.map(([g,l])=>`${g?`<div class="fx-gh">${esc(g)}</div>`:''}${l.map(op).join('')}`).join('')}</div>
    ${m.multi&&sel.length?`<button type="button" class="fx-limpa fx-limpa-m" data-fxlm="${m.k}">Limpar ${esc(m.rot.toLowerCase())}</button>`:''}`;
}
/* liga os eventos; cfg.mudou(k, valor) recebe o novo valor ('' para limpar), cfg.busca(texto), cfg.limpa() */
function fxLiga(root,cfg){
  const fx=root.querySelector(`[data-fx="${cfg.id}"]`); if(!fx) return;
  const fecha=()=>{ fx.querySelectorAll('.fx-p').forEach(p=>p.hidden=true); fx.querySelectorAll('[data-fxm]').forEach(b=>b.setAttribute('aria-expanded','false')); FX_ABERTO=null; };
  const abre=k=>{ fecha(); const p=fx.querySelector(`[data-fxp="${k}"]`), b=fx.querySelector(`[data-fxm="${k}"]`); if(!p) return; p.hidden=false; b.setAttribute('aria-expanded','true'); FX_ABERTO=cfg.id+':'+k;
    const r=p.getBoundingClientRect(); p.classList.toggle('fx-dir',r.right>window.innerWidth-8); const f=p.querySelector('.fx-pq')||p.querySelector('.fx-o.on')||p.querySelector('.fx-o'); if(f) f.focus({preventScroll:true}); };
  const q=fx.querySelector('[data-fxq]');
  q.addEventListener('input',()=>cfg.busca(q.value));
  fx.addEventListener('click',e=>{
    const bm=e.target.closest('[data-fxm]'); if(bm){ e.stopPropagation(); const p=fx.querySelector(`[data-fxp="${bm.dataset.fxm}"]`); if(p&&!p.hidden) fecha(); else abre(bm.dataset.fxm); return; }
    const bt=e.target.closest('[data-fxt]'); if(bt){ const m=cfg.menus.find(x=>x.k===bt.dataset.fxt); cfg.mudou(m.k,!m.on); return; }
    const o=e.target.closest('button[data-fxo]'); if(o){ cfg.mudou(o.dataset.fxo,o.dataset.v); return; }
    const rm=e.target.closest('[data-fxrm]'); if(rm){ const m=cfg.menus.find(x=>x.k===rm.dataset.fxrm); if(m.toggle) cfg.mudou(m.k,false); else if(m.multi) cfg.mudou(m.k,arr(m.valor).filter(v=>v!==rm.dataset.v)); else cfg.mudou(m.k,''); return; }
    const lm=e.target.closest('[data-fxlm]'); if(lm){ FX_ABERTO=null; cfg.mudou(lm.dataset.fxlm,[]); return; }
    if(e.target.closest('[data-fxlimpa]')){ cfg.limpa(); return; }
    if(e.target.closest('[data-fxcel]')){ fxFolha(cfg); return; }
  });
  fx.addEventListener('change',e=>{ const c=e.target.closest('input[type=checkbox][data-fxo]'); if(!c) return; const m=cfg.menus.find(x=>x.k===c.dataset.fxo); const v=new Set(arr(m.valor)); c.checked?v.add(c.value):v.delete(c.value); FX_ABERTO=cfg.id+':'+m.k; cfg.mudou(m.k,[...v]); });
  fx.addEventListener('input',e=>{ const pq=e.target.closest('.fx-pq'); if(!pq) return; const t=norm(pq.value); const p=pq.closest('.fx-p');
    p.querySelectorAll('.fx-o').forEach(o=>{ if(o.classList.contains('fx-todos')) return; o.hidden=t&&!norm(o.textContent).includes(t); });
    p.querySelectorAll('.fx-gh').forEach(h=>{ let n=h.nextElementSibling, vis=false; while(n&&!n.classList.contains('fx-gh')){ if(!n.hidden) vis=true; n=n.nextElementSibling; } h.hidden=!vis; }); });
  fx.addEventListener('keydown',e=>{
    const p=e.target.closest('.fx-p'); if(!p) return;
    if(e.key==='Escape'){ const k=p.dataset.fxp; fecha(); const b=fx.querySelector(`[data-fxm="${k}"]`); if(b) b.focus(); }
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); const os=[...p.querySelectorAll('.fx-o:not([hidden]),.fx-pq')].filter(x=>!x.disabled&&!(x.querySelector&&x.querySelector('input:disabled'))); const i=os.indexOf(document.activeElement.closest('.fx-o')||document.activeElement); const nx=os[(i+(e.key==='ArrowDown'?1:-1)+os.length)%os.length]; (nx.querySelector&&nx.querySelector('input'))?nx.querySelector('input').focus():nx.focus(); }
  });
  if(FX_ABERTO&&FX_ABERTO.startsWith(cfg.id+':')) abre(FX_ABERTO.split(':')[1]);
}
/* celular: folha que sobe da parte de baixo, com todos os menus abertos */
function fxFolha(cfg){
  let F=document.getElementById('fx-folha'); if(F) F.remove();
  F=document.createElement('div'); F.id='fx-folha'; F.className='sheet-bg fx-folha-bg';
  F.innerHTML=`<div class="sheet fx-folha" role="dialog" aria-modal="true" aria-label="Filtros"><div class="sheet-h"><b>Filtros</b><button type="button" class="iconbtn" data-fxf-x aria-label="Fechar">×</button></div>
    ${cfg.menus.map(m=>m.toggle?`<div class="fx-fs"><button type="button" class="fx-b fx-t ${m.on?'on':''}" data-fxt="${m.k}" aria-pressed="${!!m.on}">${esc(m.rot)}</button></div>`:`<details class="fx-fs" ${(m.multi?arr(m.valor).length:m.valor)?'open':''}><summary>${esc(m.rot)}</summary>${fxOpcoes(cfg,m,m.multi?arr(m.valor):(m.valor?[m.valor]:[]))}</details>`).join('')}
    <div class="fx-fr"><button type="button" class="btn" data-fxlimpa>Limpar filtros</button><button type="button" class="btn pri" data-fxf-x>Ver ${cfg.n} ${cfg.n===1?(cfg.rotN||[])[0]||'resultado':(cfg.rotN||[])[1]||'resultados'}</button></div></div>`;
  document.body.appendChild(F);
  const sai=()=>F.remove();
  F.addEventListener('click',e=>{
    if(e.target===F||e.target.closest('[data-fxf-x]')){ sai(); return; }
    const bt=e.target.closest('[data-fxt]'); if(bt){ const m=cfg.menus.find(x=>x.k===bt.dataset.fxt); sai(); cfg.mudou(m.k,!m.on); fxReabre(); return; }
    const o=e.target.closest('button[data-fxo]'); if(o){ sai(); cfg.mudou(o.dataset.fxo,o.dataset.v); fxReabre(); return; }
    if(e.target.closest('[data-fxlimpa]')){ sai(); cfg.limpa(); return; }
    const lm=e.target.closest('[data-fxlm]'); if(lm){ sai(); cfg.mudou(lm.dataset.fxlm,[]); fxReabre(); }
  });
  F.addEventListener('change',e=>{ const c=e.target.closest('input[type=checkbox][data-fxo]'); if(!c) return; const m=cfg.menus.find(x=>x.k===c.dataset.fxo); const v=new Set(arr(m.valor)); c.checked?v.add(c.value):v.delete(c.value); sai(); cfg.mudou(m.k,[...v]); fxReabre(); });
  F.addEventListener('keydown',e=>{ if(e.key==='Escape') sai(); });
  const b=F.querySelector('summary,button'); if(b) b.focus();
}
const fxReabre=()=>setTimeout(()=>{ const b=document.querySelector('[data-fxcel]'); if(b) b.click(); },0);
window.addEventListener('hashchange',()=>{ const F=document.getElementById('fx-folha'); if(F) F.remove(); FX_ABERTO=null; });
document.addEventListener('click',e=>{ if(e.target.closest('.fx-m')) return; document.querySelectorAll('.fx-p').forEach(p=>{ p.hidden=true; }); document.querySelectorAll('[data-fxm]').forEach(b=>b.setAttribute('aria-expanded','false')); });

/* ---------- menu Imprimir (fichas de psicoterapia e intervenção) ---------- */
function impMenuHTML(itens){
  return `<div class="fa-imp"><button class="btn" id="b-imp" aria-haspopup="true" aria-expanded="false" aria-controls="m-imp">${I.pdf}<span>Imprimir</span></button>
    <div class="menu-imp" id="m-imp" role="menu" hidden>${itens.map(([id,t,d])=>`<button type="button" role="menuitem" id="${id}">${t}<small>${d}</small></button>`).join('')}</div></div>`;
}
function impMenuLiga(){
  const bi=document.getElementById('b-imp'), mi=document.getElementById('m-imp'); if(!bi||!mi) return;
  const fecha=()=>{ mi.hidden=true; bi.setAttribute('aria-expanded','false'); };
  bi.onclick=e=>{ e.stopPropagation(); const ab=mi.hidden; mi.hidden=!ab; bi.setAttribute('aria-expanded',String(ab)); if(ab) mi.querySelector('button').focus(); };
  mi.addEventListener('click',()=>setTimeout(fecha,0));
  mi.addEventListener('keydown',e=>{ if(e.key==='Escape'){ fecha(); bi.focus(); } if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); const bs=[...mi.querySelectorAll('button')]; const k=bs.indexOf(document.activeElement); bs[(k+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length].focus(); } });
  document.addEventListener('click',e=>{ if(!e.target.closest('.fa-imp')) fecha(); });
}

/* ---------- CONDIÇÃO: Diagnóstico, Tratamento e Seguimento ----------
   Só reagrupa na tela o que renderCondicaoBase já monta; os dados não mudam.
   As cinco seções de tratamento (fases, algoritmo, sequência, diretrizes, escolha) viram um bloco com fluxograma. */
const COND_GRUPOS=[
  ['diag','Diagnóstico',['criterios','rastreio','diferencial','discussao','escalas']],
  ['trat','Tratamento',['tratamento','farmacos','avaliacao','naofarm','psicoterapias','intervencoes','populacoes']],
  ['seg','Seguimento',['monitorar','duracao','armadilhas','psico','diretrizes']]
];
let COND_TAB='trat';
function condTratamento(M,info){
  const pega=id=>M.querySelector('#c-'+id);
  const fases=pega('fases'), alg=pega('algoritmo');
  const subs=[['etapas','Sequência detalhada'],['manejo','Segundo as diretrizes'],['escolha','Como escolher o fármaco']].map(([id,t])=>[id,t,pega(id)]).filter(x=>x[2]);
  if(!fases&&!alg&&!subs.length) return null;
  const d=document.createElement('details'); d.className='cbloco fsec cdet'; d.id='c-tratamento'; d.open=true;
  const A=arr(info.algoritmo);
  const fluxo=A.length?`<div class="tf-parte"><span class="tf-k">Fluxograma</span><ol class="tf-l">${A.map((a,i)=>`<li class="tf-p"><div class="tf-box"><span class="tf-n">${i+1}</span><div><b>${esc(a.passo||'')}</b><p>${md(a.acao||'')}</p></div></div>${a.se_falha?(i<A.length-1?`<div class="tf-dec"><span class="tf-losango" aria-hidden="true"></span><p>${md(a.se_falha)}</p></div>`:`<div class="tf-fim"><p>${md(a.se_falha)}</p></div>`):(i<A.length-1?'<div class="tf-dec tf-simples"></div>':'')}</li>`).join('')}</ol></div>`:'';
  d.innerHTML=`<summary><h2>Tratamento passo a passo</h2></summary><div class="fbody"><div class="tf">
    ${fases?`<div class="tf-parte"><span class="tf-k">Fases</span><div class="tf-fases"></div></div>`:''}
    ${fluxo}
    ${subs.length?`<div class="tf-parte tf-sub"><div class="tf-tabs" role="tablist" aria-label="Detalhes do tratamento">${subs.map(([id,t],i)=>`<button type="button" role="tab" aria-selected="${i===0}" data-tf="${id}">${t}</button>`).join('')}</div>${subs.map(([id],i)=>`<div class="tf-pan${i===0?' on':''}" role="tabpanel" data-tfp="${id}" id="c-${id}"></div>`).join('')}</div>`:''}
  </div></div>`;
  if(fases){ const ol=fases.querySelector('.cfases'); if(ol) d.querySelector('.tf-fases').appendChild(ol); fases.remove(); }
  if(alg) alg.remove();
  subs.forEach(([id,,el])=>{ const alvo=d.querySelector(`[data-tfp="${id}"]`); const b=el.querySelector('.fbody'); if(b) while(b.firstChild) alvo.appendChild(b.firstChild); el.remove(); });
  d.querySelectorAll('[data-tf]').forEach(b=>b.onclick=()=>{ d.querySelectorAll('[data-tf]').forEach(x=>x.setAttribute('aria-selected',x===b)); d.querySelectorAll('[data-tfp]').forEach(p=>p.classList.toggle('on',p.dataset.tfp===b.dataset.tf)); });
  return d;
}
function condMostra(el){
  if(!el) return;
  const sp=el.closest&&el.closest('.tf-pan'); if(sp&&!sp.classList.contains('on')){ const b=document.querySelector(`[data-tf="${sp.dataset.tfp}"]`); if(b) b.click(); }
  const p=el.closest&&el.closest('.cg-pan'); if(p&&!p.classList.contains('on')) condTab(p.dataset.g,false);
  const det=el.closest&&el.closest('details'); if(det) det.open=true;
}
function condTab(g,rolar){
  COND_TAB=g;
  document.querySelectorAll('.cg-pan').forEach(p=>p.classList.toggle('on',p.dataset.g===g));
  document.querySelectorAll('[data-cg]').forEach(b=>{ b.setAttribute('aria-selected',b.dataset.cg===g); b.classList.toggle('on',b.dataset.cg===g); });
  const lista=document.querySelector('.cg-lista');
  if(lista) lista.querySelectorAll('[data-ir]').forEach(a=>{ a.hidden=a.dataset.g!==g; });
  if(rolar){ const t=document.querySelector('.cg-tabs'); const p=document.querySelector('.cg-pan.on'); if(p&&t){ const y=p.getBoundingClientRect().top+window.scrollY-(window.innerWidth<1100?150:120); if(window.scrollY>y) window.scrollTo({top:y,behavior:'smooth'}); } }
}
function condReorg(slug){
  const M=document.getElementById('main'); const g=COND_SLUG[slug]; if(!g||!M.querySelector('.cdet')) return;
  const info=(D.condicoes||{})[g]||{};
  const trat=condTratamento(M,info);
  const dets=Object.fromEntries([...M.querySelectorAll(':scope > details.cbloco')].map(d=>[d.id.replace(/^c-/,''),d]));
  if(trat) dets.tratamento=trat;
  const ctoc=M.querySelector('.ctoc'); const img=dets.imagem;
  const ancora=img||ctoc||M.querySelector('.page-h');
  const usados=new Set(['imagem']);
  const paineis=COND_GRUPOS.map(([k,t,ids])=>{ const p=document.createElement('div'); p.className='cg-pan'; p.dataset.g=k; p.id='cg-'+k; p.innerHTML=`<h2 class="cg-tit">${t}</h2>`;
    ids.forEach(id=>{ if(dets[id]){ p.appendChild(dets[id]); usados.add(id); } }); return p; });
  Object.entries(dets).forEach(([id,d])=>{ if(!usados.has(id)) paineis[1].appendChild(d); });
  const leg=[...M.querySelectorAll(':scope > p.small.muted')].pop();
  let ref=ancora; paineis.forEach(p=>{ ref.insertAdjacentElement('afterend',p); ref=p; });
  if(leg) paineis[1].appendChild(leg);
  /* acordeões: no celular, só o primeiro de cada grupo aberto */
  const cel=window.innerWidth<=700;
  paineis.forEach(p=>[...p.querySelectorAll(':scope > details')].forEach((d,i)=>{ d.open=!cel||i===0; }));
  if(img) img.open=!cel;
  const conta=k=>paineis.find(p=>p.dataset.g===k).querySelectorAll(':scope > details').length;
  const grupos=COND_GRUPOS.filter(([k])=>conta(k));
  if(!grupos.some(([k])=>k===COND_TAB)) COND_TAB=grupos.length?grupos[0][0]:'trat';
  paineis.forEach(p=>{ if(!conta(p.dataset.g)) p.remove(); });
  /* barra de grupos no lugar do sumário antigo */
  if(ctoc){
    const tit=d=>{ const h=d.querySelector(':scope > summary h2'); return h?h.textContent:''; };
    ctoc.innerHTML=`<div class="cg-tabs" role="tablist" aria-label="Partes da condição">${grupos.map(([k,t])=>`<button type="button" role="tab" data-cg="${k}" aria-controls="cg-${k}"><span>${t}</span><b>${conta(k)}</b></button>`).join('')}</div>
      <nav class="ctoc-lista cg-lista" aria-label="Seções">${grupos.map(([k])=>[...M.querySelectorAll(`#cg-${k} > details`)].map(d=>`<a href="#condicao-${slug}" data-ir="${d.id}" data-g="${k}">${esc(tit(d))}</a>`).join('')).join('')}</nav>`;
    ctoc.querySelectorAll('[data-cg]').forEach(b=>b.onclick=()=>condTab(b.dataset.cg,true));
    ctoc.querySelectorAll('[data-ir]').forEach(a=>a.onclick=e=>{ e.preventDefault(); const el=document.getElementById(a.dataset.ir); condMostra(el); irPara(el,ctoc); });
  }
  condTab(COND_TAB,false);
  const spy=()=>{ const l=document.querySelector('.cg-lista'); if(!l) return; const p=document.querySelector('.cg-pan.on'); if(!p) return; let cur=null; p.querySelectorAll(':scope > details').forEach(d=>{ if(d.getBoundingClientRect().top<180) cur=d.id; }); if(!cur){ const f=p.querySelector(':scope > details'); cur=f&&f.id; } l.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.dataset.ir===cur)); };
  window.onscroll=spy; spy();
}
function renderCondicao(slug){ renderCondicaoBase(slug); condReorg(slug); }


/* =====================================================================
   REFERÊNCIAS ESTRUTURADAS
   catálogo das fichas de fármacos (dados/guia/referencias.json) + referências
   das psicoterapias e intervenções, numa lista única com busca (#referencias)
   ===================================================================== */
IC.refs='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/></svg>';
const REFC=(D.referencias&&D.referencias.refs)||[];
const REF_TIPOS=Object.assign({},(D.referencias&&D.referencias.tipos)||{},{metanalise:'Metanálise'});
const REF_AP={}; REFC.forEach(r=>arr(r.apelidos).forEach(a=>{ REF_AP[a]=r; }));
const refPubmed=q=>'https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(q);
const refAnvisa=n=>'https://consultas.anvisa.gov.br/#/bulario/q/?nomeProduto='+encodeURIComponent(n);
const refChave=t=>norm(String(t||'')).replace(/[^a-z0-9]+/g,'').slice(0,80);
/* título de uma citação em estilo Vancouver: o trecho entre o primeiro e o segundo ponto */
function refTitulo(t){ const s=String(t||''); const a=s.search(/\.\s/); if(a<0) return ''; const r=s.slice(a+2); const b=r.search(/[.?]\s/); return (b<0?r:r.slice(0,b)).trim(); }
const refRevista=t=>/\b(19|20)\d\d;\s*\d/.test(String(t||''))||/\b(19|20)\d\d;\s*[A-Za-z]?\d/.test(String(t||''));

/* índice global: uma entrada por referência, com onde ela é citada */
let REFIDX=null;
function refIndice(){
  if(REFIDX) return REFIDX;
  const por={}, L=[];
  const add=(o,cit)=>{ const k=refChave(o.ref); let e=por[k];
    if(!e){ e=por[k]=Object.assign({k,cit:[],orig:new Set()},o); e.gid=o.gid||('r-'+k.slice(0,40)); L.push(e); }
    else { ['pubmed','anvisa','ano'].forEach(x=>{ if(!e[x]&&o[x]) e[x]=o[x]; }); }
    e.orig.add(cit.o); if(!e.cit.some(c=>c.h===cit.h)) e.cit.push(cit); };
  // fármacos: pelo catálogo
  F.forEach(f=>arr(f.fontes).forEach(t=>{ const r=REF_AP[t]; const o=r?{gid:r.id,tipo:r.tipo,ref:r.ref,ano:r.ano,pubmed:r.pubmed,anvisa:r.anvisa}:{tipo:'outro',ref:t};
    add(o,{o:'farmacos',h:'#ficha-'+f.id,n:f.nome}); }));
  // psicoterapias e intervenções: já estruturadas em cada módulo
  const mod=(m,iv)=>arr(m.referencias).forEach(r=>{ const tit=refTitulo(r.ref);
    add({tipo:r.tipo,ref:r.ref,ano:r.ano,pubmed:(refRevista(r.ref)&&tit.length>12)?tit:null},{o:iv?'intervencoes':'psicoterapias',h:'#'+(iv?'intervencao-':'psicoterapia-')+m.id+'~referencias',n:m.nome}); });
  (typeof PSM!=='undefined'?PSM:[]).filter(m=>!m._iv).forEach(m=>mod(m,false));
  (typeof IVM!=='undefined'?IVM:[]).forEach(m=>mod(m,true));
  L.forEach(e=>{ e.txt=norm(e.ref+' '+(REF_TIPOS[e.tipo]||'')+' '+e.cit.map(c=>c.n).join(' ')); e.aut=norm(e.ref).replace(/^[^a-z]+/,''); });
  REFIDX=L; return L;
}
function refLinks(e){
  const l=[];
  if(e.pubmed) l.push(`<a href="${refPubmed(e.pubmed)}" target="_blank" rel="noopener">PubMed</a>`);
  if(e.anvisa) l.push(`<a href="${refAnvisa(e.anvisa)}" target="_blank" rel="noopener">Bulário da Anvisa</a>`);
  return l.length?`<span class="ref-lk noprint">${l.join('')}</span>`:'';
}
const refBadge=t=>`<span class="badge ref-t ref-${esc(t||'outro')}">${esc(REF_TIPOS[t]||PS_REFT[t]||t||'Outro')}</span>`;

/* ficha de fármaco: lista numerada no lugar do parágrafo de fontes */
function refsFicha(f){
  const l=arr(f.fontes); if(!l.length) return '';
  const vis=new Set();
  const it=l.map(t=>REF_AP[t]||{id:null,tipo:'outro',ref:t}).filter(r=>{ const k=r.id||r.ref; if(vis.has(k)) return false; vis.add(k); return true; });
  const ord={diretriz:0,livro:1,manual:1,metanalise:2,revisao:3,ensaio:4,artigo:5,bula:6,normativa:7,outro:8};
  it.sort((a,b)=>(ord[a.tipo]??9)-(ord[b.tipo]??9));
  return `<h3>Referências</h3><ol class="refs-f">${it.map(r=>`<li>${refBadge(r.tipo)} <span class="ref-x">${esc(r.ref)}</span>${refLinks(r)}</li>`).join('')}</ol>
    <p class="small noprint"><a href="#referencias">Todas as referências do guia</a></p>`;
}

/* psicoterapias e intervenções: mesmos links nas listas de referências */
(()=>{ if(typeof PS_B==='undefined') return;
  PS_B.referencias=m=>`<ol class="ps-refs">${arr(m.referencias).map(r=>{ const tit=refTitulo(r.ref);
    return `<li id="ref-${r.id}">${refBadge(r.tipo)} ${esc(r.ref)}${refLinks({pubmed:(refRevista(r.ref)&&tit.length>12)?tit:null})}</li>`; }).join('')}</ol>
    <p class="small noprint"><a href="#referencias">Todas as referências do guia</a></p>`;
})();

/* página global */
const REF_ST={q:'',tipo:'',orig:'',ord:'cit'};
const REF_ORIG=[['farmacos','Fármacos'],['psicoterapias','Psicoterapias'],['intervencoes','Intervenções']];
function renderReferencias(arg){
  const M=document.getElementById('main'); const L=refIndice();
  if(arg&&!/^q=/.test(arg)){ REF_ST.q=''; REF_ST.tipo=''; REF_ST.orig=''; }
  if(arg&&/^q=/.test(arg)) REF_ST.q=decodeURIComponent(arg.slice(2));
  document.title='Referências · Guia de Psicofármacos';
  const tipos=[...new Set(L.map(e=>e.tipo))].sort((a,b)=>L.filter(e=>e.tipo===b).length-L.filter(e=>e.tipo===a).length);
  M.innerHTML=`<div class="page-h"><h1>Referências</h1><p>Todas as fontes citadas nas fichas de fármacos, psicoterapias e intervenções, em uma lista. Cada referência mostra onde é citada e, quando existe, o atalho para a busca no PubMed ou para o bulário da Anvisa.</p></div>
   <div class="ref-bar noprint"><div class="search ref-q">${I.search}<input id="rq" type="search" placeholder="Autor, título, revista, ano ou ficha" value="${esc(REF_ST.q)}" aria-label="Buscar nas referências"></div>
    <label class="ref-ord">Ordenar <select id="rord"><option value="ano"${REF_ST.ord==='ano'?' selected':''}>mais recentes</option><option value="aut"${REF_ST.ord==='aut'?' selected':''}>autor</option><option value="cit"${REF_ST.ord==='cit'?' selected':''}>mais citadas</option></select></label></div>
   <div class="fchips ref-chips noprint" role="group" aria-label="Origem">${[['','Tudo']].concat(REF_ORIG).map(([k,t])=>`<button type="button" class="fchip" data-ro="${k}" aria-pressed="${REF_ST.orig===k}">${t}</button>`).join('')}</div>
   <div class="fchips ref-chips noprint" role="group" aria-label="Tipo">${[''].concat(tipos).map(k=>`<button type="button" class="fchip" data-rt="${k}" aria-pressed="${REF_ST.tipo===k}">${k?esc(REF_TIPOS[k]||PS_REFT[k]||k):'Todos os tipos'}</button>`).join('')}</div>
   <p class="small muted" id="rn"></p><ol class="ref-lista" id="rl"></ol>`;
  const lista=()=>{ const q=norm(REF_ST.q).trim().split(/\s+/).filter(Boolean);
    let r=L.filter(e=>(!REF_ST.tipo||e.tipo===REF_ST.tipo)&&(!REF_ST.orig||e.orig.has(REF_ST.orig))&&q.every(w=>e.txt.includes(w)));
    r=r.slice().sort(REF_ST.ord==='aut'?(a,b)=>a.aut.localeCompare(b.aut):REF_ST.ord==='cit'?(a,b)=>b.cit.length-a.cit.length||(b.ano||0)-(a.ano||0):(a,b)=>(b.ano||0)-(a.ano||0)||a.aut.localeCompare(b.aut));
    document.getElementById('rn').textContent=`${r.length} de ${L.length} referências`;
    const cit=e=>{ const c=e.cit.slice(0,6).map(x=>`<a href="${x.h}">${esc(x.n)}</a>`).join(', '); return `<span class="ref-cit">Citada em: ${c}${e.cit.length>6?` e mais ${e.cit.length-6}`:''}</span>`; };
    document.getElementById('rl').innerHTML=r.map(e=>`<li id="${esc(e.gid)}">${refBadge(e.tipo)}${e.ano?`<span class="ref-ano mono">${e.ano}</span>`:''}<p class="ref-x">${esc(e.ref)}</p><div class="ref-pe">${cit(e)}${refLinks(e)}<button type="button" class="ref-cp noprint" data-cp="${esc(e.gid)}">Copiar</button></div></li>`).join('')||'<li class="vazio">Nenhuma referência com esses filtros.</li>'; };
  lista();
  const q=document.getElementById('rq'); let tm;
  q.addEventListener('input',()=>{ clearTimeout(tm); tm=setTimeout(()=>{ REF_ST.q=q.value; lista(); },120); });
  document.getElementById('rord').addEventListener('change',e=>{ REF_ST.ord=e.target.value; lista(); });
  M.onclick=e=>{ const ro=e.target.closest('[data-ro]'), rt=e.target.closest('[data-rt]'), cp=e.target.closest('[data-cp]');
    if(ro){ REF_ST.orig=ro.dataset.ro; M.querySelectorAll('[data-ro]').forEach(b=>b.setAttribute('aria-pressed',b===ro)); lista(); }
    if(rt){ REF_ST.tipo=rt.dataset.rt; M.querySelectorAll('[data-rt]').forEach(b=>b.setAttribute('aria-pressed',b===rt)); lista(); }
    if(cp){ const en=L.find(x=>x.gid===cp.dataset.cp); if(!en) return;
      const ok=()=>toast('Referência copiada.');
      try{ navigator.clipboard.writeText(en.ref).then(ok,()=>toast('Não foi possível copiar neste navegador.')); }catch(err){ toast('Não foi possível copiar neste navegador.'); } } };
  if(arg&&!/^q=/.test(arg)){ const el=document.getElementById(arg); if(el){ setTimeout(()=>{ el.scrollIntoView({block:'center'}); el.classList.add('busca-alvo'); },60); } }
}
/* menu "Mais" do celular: Referências antes de Sobre (no computador, pelo rodapé da navegação em tema.js) */
(()=>{ try{ if(!SHEETS.mais.l.some(x=>x[0]==='referencias')) SHEETS.mais.l.splice(SHEETS.mais.l.findIndex(x=>x[0]==='sobre'),0,['referencias','Referências',IC.refs,'Fontes de todas as fichas, com busca']); }catch(e){} })();

shell();
window.addEventListener('hashchange',()=>{ window.onscroll=null; vtRender(); });
window.guiaMotor={interacoesPar,byAny,pkOf,cargaCombinada,mapaMetabolico};
render();
})();

/* ---------- USOS CLÍNICOS E CONDIÇÕES ---------- */
const PAPEL_T={'1':'Primeira linha','2':'Segunda linha','P':'Potencialização ou associação','A':'Alternativa','S':'Adjuvante ou sintomático','U':'Casos refratários','X':'Não recomendado'};
const PAPEL_ORD=['1','2','P','A','S','U','X'];
const EVID_T={A:'Evidência alta',B:'Evidência moderada',C:'Evidência baixa',D:'Relatos e opinião'};
const EVID_D={A:'metanálises ou vários ensaios controlados consistentes',B:'ensaios controlados limitados ou resultados mistos',C:'estudos pequenos, abertos ou séries de casos',D:'relatos de casos ou opinião de especialistas'};
const slugCond=g=>norm(g).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const COND={}; F.forEach(f=>arr(f.indicacoes).forEach(u=>{ [u.grupo].concat(arr(u.tambem)).filter(Boolean).forEach(g=>{ (COND[g]=COND[g]||[]).push({f,u}); }); }));
const COND_SLUG=Object.fromEntries(Object.keys(COND).map(g=>[slugCond(g),g]));
const uOrd=(a,b)=>(PAPEL_ORD.indexOf(a.papel||'A')-PAPEL_ORD.indexOf(b.papel||'A'))||((a.evidencia||'D').localeCompare(b.evidencia||'D'));
function usoBadges(u,comGrupo){
  return `<span class="ub st ${u.status==='anvisa'?'anv':'off'}">${u.status==='anvisa'?'Anvisa':'Fora de bula'}</span>${u.papel?`<span class="ub pp p${u.papel}">${esc(PAPEL_T[u.papel])}</span>`:''}${u.evidencia?`<span class="ub ev e${u.evidencia}" title="${esc(EVID_D[u.evidencia])}">${esc(EVID_T[u.evidencia])}</span>`:''}${comGrupo&&u.grupo&&COND[u.grupo]&&COND[u.grupo].length>1?`<a class="ub cg" href="#condicao-${slugCond(u.grupo)}">${esc(u.grupo)} · ${COND[u.grupo].length} fármacos</a>`:''}`;
}
function usosFicha(f){
  const us=arr(f.indicacoes); if(!us.length) return '';
  const bloco=(t,l)=>l.length?`<h3>${t} <span class="muted small">${l.length}</span></h3><div class="usos">${l.slice().sort(uOrd).map(u=>`<div class="uso ${u.papel==='X'?'neg':''}"><div class="uso-h"><b>${esc(u.condicao)}</b>${u.dose?`<span class="uso-d">${esc(u.dose)}</span>`:''}</div><div class="uso-b">${usoBadges(u,true)}</div>${u.discussao||u.nota?`<p>${md(u.discussao||u.nota)}</p>`:''}</div>`).join('')}</div>`:'';
  const pos=us.filter(u=>u.papel!=='X');
  return `<p class="small muted" style="margin:0 0 6px">Papel na conduta e grau de evidência de cada uso. Toque na condição para comparar todos os fármacos usados nela.</p>`+bloco('Aprovados pela Anvisa',pos.filter(u=>u.status==='anvisa'))+bloco('Fora de bula',pos.filter(u=>u.status!=='anvisa'))+bloco('Usos não recomendados ou com evidência negativa',us.filter(u=>u.papel==='X'));
}
function condSugestao(q){ const nq=norm(q).trim(); if(nq.length<3) return ''; const gs=Object.keys(COND).filter(g=>norm(g).includes(nq)||norm(g+' '+((D.condicoes||{})[g]||{}).resumo).split(/\s+/).some(w=>w===nq)); const gs2=Object.keys(COND).filter(g=>norm(g).includes(nq)); if(!gs2.length) return ''; return `<div class="panel cond-sug"><span class="small muted">Condições:</span> ${gs2.map(g=>`<a class="fchip" href="#condicao-${slugCond(g)}">${esc(g)} · ${COND[g].length}</a>`).join(' ')}</div>`; }
function renderCondicoes(){
  const M=document.getElementById('main'); const DC=D.condicoes||{};
  const area=g=>(DC[g]||{}).area||(g==='Outros'?'Outros usos':'Outras condições');
  const AO=['Humor','Ansiedade','Sono','Psicose','Emergência','Personalidade','Comportamento','Neurodesenvolvimento','Neurocognitivo','Substâncias','Alimentar','Dor','Efeitos adversos','Outras condições','Outros usos'];
  const grupos={}; Object.keys(COND).forEach(g=>{ (grupos[area(g)]=grupos[area(g)]||[]).push(g); });
  const tot=Object.values(COND).reduce((s,l)=>s+l.length,0);
  M.innerHTML=`<div class="page-h">${pgArte('condicoes')}<h1>Condições e usos clínicos</h1><p>${tot} usos clínicos de ${F.length} fármacos em ${Object.keys(COND).length} condições, com o papel na conduta, o grau de evidência e os usos fora de bula.</p></div>
   <div class="cfiltro"><input id="cq" type="search" placeholder="Filtrar condições (ex.: TOC, borderline, agressividade)" aria-label="Filtrar condições"></div>
   <div class="carea-wrap">${AO.filter(a=>grupos[a]).map(a=>`<section class="carea"><h2 class="eyebrow">${esc(a)}</h2><div class="clist">${grupos[a].sort((x,y)=>x.localeCompare(y,'pt')).map(g=>{ const l=COND[g]; const off=l.filter(x=>x.u.status!=='anvisa').length; return `<a class="citem" href="#condicao-${slugCond(g)}" data-n="${esc(norm(g))}"><b>${esc(g)}</b><span class="small muted">${l.length} ${l.length===1?'fármaco':'fármacos'}${off?` · ${off} fora de bula`:''}</span></a>`; }).join('')}</div></section>`).join('')}</div>`;
  const cq=document.getElementById('cq'); cq.addEventListener('input',()=>{ const v=norm(cq.value); M.querySelectorAll('.citem').forEach(a=>{ a.hidden=!!v&&!a.dataset.n.includes(v); }); M.querySelectorAll('.carea').forEach(sec=>{ sec.hidden=![...sec.querySelectorAll('.citem')].some(a=>!a.hidden); }); });
}
function renderCondicaoBase(slug){
  const M=document.getElementById('main'); const g=COND_SLUG[slug]; if(!g){ renderCondicoes(); return; }
  const l=COND[g].slice().sort((a,b)=>uOrd(a.u,b.u)||a.f.nome.localeCompare(b.f.nome,'pt'));
  const info=(D.condicoes||{})[g]||{};
  const porPapel=PAPEL_ORD.map(p=>[p,l.filter(x=>(x.u.papel||'A')===p)]).filter(([,x])=>x.length);
  const lead=t=>String(t==null?'':t).replace(/^([^:*\[\]()]{3,48}):\s(?=\S)/,'**$1:** ');
    const L=x=>arr(x).length?`<ul class="cl">${arr(x).map(t=>`<li>${md(lead(t))}</li>`).join('')}</ul>`:'';
  const blocos=[];
  { const fg=figCond(g); if(fg) blocos.push(['imagem','Em uma imagem',fg]); }
  const C=info.criterios;
  if(C&&arr(C.itens).length) blocos.push(['criterios','Critérios diagnósticos',`<div class="crit"><p class="crit-f"><b>${esc(C.fonte||'')}</b>${C.cid?`<span class="muted"> · ${esc(C.cid)}</span>`:''}</p>
    <ol class="crit-l">${C.itens.map(it=>{ const lg=String(it.r||'').length>3; return `<li class="${lg?'lg':''}">${lg?`<h4 class="crit-rl">${esc(it.r)}</h4>`:`<span class="crit-r">${esc(it.r||'')}</span>`}<div><p>${md(it.t||'')}</p>${arr(it.sub).length?`<ol class="crit-s${it.sub.some(x=>/^([A-Z]\d?|\d+|[a-z])[.)]\s/.test(x))?' nonum':''}">${it.sub.map(x=>`<li>${md(x)}</li>`).join('')}</ol>`:''}</div></li>`; }).join('')}</ol>
    ${arr(C.especificadores).length?`<h3 class="cp-h">Especificadores</h3>${L(C.especificadores)}`:''}
    ${arr(C.notas).length?`<h3 class="cp-h">Notas</h3>${L(C.notas)}`:''}
    <p class="small muted">Texto parafraseado e condensado para consulta; confira o manual original para uso formal.</p></div>`]);
  const RS=info.rastreio;
  if(RS&&(arr(RS.perguntas).length||arr(RS.sinais).length)) blocos.push(['rastreio','Quando suspeitar e o que perguntar',`<div class="cols2 rast"><div class="rc-b"><h3>Perguntas úteis</h3><ul class="cl perg">${arr(RS.perguntas).map(t=>`<li>${md(t)}</li>`).join('')}</ul></div><div class="rc-b"><h3>Sinais que levantam a suspeita</h3>${L(RS.sinais)}</div></div>${arr(RS.instrumentos).length?`<h3 class="cp-h">Instrumentos</h3>${L(RS.instrumentos)}`:''}`]);
  if(arr(info.diferencial).length) blocos.push(['diferencial','Diagnóstico diferencial',L(info.diferencial)]);
  if(arr(info.discussao).length) blocos.push(['discussao','Discussão clínica',`<div class="cdisc">${info.discussao.map(d=>`<article><h3>${esc(d.titulo||'')}</h3>${String(d.texto||'').split(/\n\n+/).map(t=>`<p>${md(t)}</p>`).join('')}</article>`).join('')}</div>`]);
  if(arr(info.fases).length) blocos.push(['fases','Fases do tratamento',fasesSVG(info.fases)+`<ol class="cfases" style="--n:${info.fases.length}">${info.fases.map((f,i)=>`<li style="--i:${i}"><span class="cf-n">${esc(f.fase||'')}</span><span class="cf-d">${esc(f.duracao||'')}</span><p>${md(f.objetivo||'')}</p></li>`).join('')}</ol>`]);
  if(arr(info.algoritmo).length) blocos.push(['algoritmo','Algoritmo de tratamento',`<ol class="calg">${info.algoritmo.map((a,i)=>`<li><div class="ca-box"><span class="ca-n">${i+1}</span><div><b>${esc(a.passo||'')}</b><p>${md(a.acao||'')}</p></div></div>${a.se_falha&&i<info.algoritmo.length-1?`<div class="ca-seta"><span>${md(a.se_falha)}</span></div>`:a.se_falha?`<div class="ca-fim">${md(a.se_falha)}</div>`:''}</li>`).join('')}</ol>`]);
  if(arr(info.avaliacao).length) blocos.push(['avaliacao','Antes de prescrever',L(info.avaliacao)]);
  if(arr(info.nao_farmacologico).length) blocos.push(['naofarm','Abordagem não farmacológica',L(info.nao_farmacologico)]);
  if(psiTemCond(g)) blocos.push(['psicoterapias','Psicoterapias',psiCondSecao(g)]);
  if(ivTemCond(g)) blocos.push(['intervencoes','Psiquiatria intervencionista',ivCondSecao(g)]);
  if(arr(info.etapas).length) blocos.push(['etapas','Sequência de tratamento',`<ol class="etapas">${info.etapas.map(e=>`<li><b>${esc(e.titulo)}</b><p>${md(e.texto)}</p></li>`).join('')}</ol>`]);
  if(arr(info.manejo_diretrizes).length) blocos.push(['manejo','Manejo segundo as diretrizes',`<div class="mdir">${info.manejo_diretrizes.map(g=>`<div class="mdir-c"><h3>${esc(g.fonte||'')}</h3>${arr(g.linhas).length?`<div class="scroll-x"><table class="itable mlin"><tbody>${g.linhas.map(x=>`<tr><th>${esc(x.linha||'')}</th><td>${md(x.texto||'')}</td></tr>`).join('')}</tbody></table></div>`:''}${L(g.pontos)}</div>`).join('')}</div>`]);
  if(arr(info.escolha).length) blocos.push(['escolha','Como escolher entre os fármacos',escolhaHTML(info.escolha)]);
  if(arr(info.populacoes).length) blocos.push(['populacoes','Populações especiais',`<div class="pop">${info.populacoes.map(p=>`<div class="popc"><h4>${esc(p.grupo)}</h4><p>${md(p.texto)}</p></div>`).join('')}</div>`]);
  if(info.duracao) blocos.push(['duracao','Duração e retirada',`<p class="cond-p">${md(info.duracao)}</p>`]);
  if(arr(info.armadilhas).length) blocos.push(['armadilhas','Armadilhas comuns',`<div class="callout">${L(info.armadilhas)}</div>`]);
  if(arr(info.monitorar).length) blocos.push(['monitorar','Monitorização',L(info.monitorar)]);
  if(escSecao(g)) blocos.push(['escalas','Escalas',escSecao(g)]);
  if(arr(PE[g]).length) blocos.push(['psico','Psicoeducação ('+PE[g].length+')',peSecao(g)]);
  const toc=blocos.map(([id,t])=>[id,t]).concat([['farmacos','Fármacos ('+l.length+')']]).concat(info.diretrizes?[['diretrizes','Diretrizes']]:[]);
  M.innerHTML=`<div class="page-h"><p class="ph-cam"><a href="#condicoes">Condições</a>${info.area?' · '+esc(info.area):''}</p><h1>${esc(g)}</h1>${info.resumo?`<p class="cond-res">${md(info.resumo)}</p>`:''}</div>
   ${entregaCondicao(g)}
   <div class="ctoc noprint"><button type="button" class="ctoc-btn" id="ctoc-btn" aria-expanded="false" aria-controls="ctoc-lista"><span class="ctoc-l">Nesta condição</span><b id="ctoc-atual">${esc(toc[0][1])}</b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
     <nav class="ctoc-lista" id="ctoc-lista" aria-label="Seções desta condição" hidden>${toc.map(([id,t])=>`<a href="#condicao-${slug}" data-ir="c-${id}">${esc(t)}</a>`).join('')}</nav></div>
   ${blocos.map(([id,t,h],i)=>`<details class="cbloco fsec cdet" id="c-${id}" ${(window.innerWidth>700||i<1)?'open':''}><summary><h2>${esc(t)}</h2></summary><div class="fbody">${h}</div></details>`).join('')}
   <details class="cbloco fsec cdet" id="c-farmacos" ${window.innerWidth>700?'open':''}><summary><h2>Fármacos usados nesta condição</h2></summary><div class="fbody">
   ${condMapa(porPapel,slug)}<div class="sel">${porPapel.map(([p,x])=>`<a class="fchip" href="#condicao-${slug}" data-ir="p-${p}">${esc(PAPEL_T[p])} · ${x.length}</a>`).join('')}</div>
   ${porPapel.map(([p,x])=>`<section class="cpapel" id="p-${p}"><h3 class="cp-h">${esc(PAPEL_T[p])}</h3><div class="usos">${x.map(({f,u})=>`<div class="uso ${p==='X'?'neg':''}"><div class="uso-h"><a href="#ficha-${f.id}"><b>${esc(f.nome)}</b></a><span class="small muted">${esc(u.condicao)}</span>${u.dose?`<span class="uso-d">${esc(u.dose)}</span>`:''}</div><div class="uso-b">${clsChip(f)}${usoBadges(u,false)}</div>${u.discussao||u.nota?`<p>${md(u.discussao||u.nota)}</p>`:''}</div>`).join('')}</div></section>`).join('')}</div></details>
   ${info.diretrizes?`<details class="cbloco fsec cdet" id="c-diretrizes" ${window.innerWidth>700?'open':''}><summary><h2>Diretrizes e referências</h2></summary><div class="fbody"><p class="cond-p">${md(info.diretrizes)}</p></div></details>`:''}
   <p class="small muted" style="margin-top:14px">Graus de evidência: ${Object.entries(EVID_T).map(([k,v])=>`<b>${v.replace('Evidência ','')}</b> (${EVID_D[k]})`).join('; ')}.</p>`;
  M.querySelectorAll('[data-ir]').forEach(a=>a.onclick=e=>{ e.preventDefault(); irPara(document.getElementById(a.dataset.ir), M.querySelector('.ctoc')); const l=document.getElementById('ctoc-lista'); if(l&&l.contains(a)) fechaToc(); });
  { const btn=document.getElementById('ctoc-btn'), lista=document.getElementById('ctoc-lista'), atual=document.getElementById('ctoc-atual');
    window.fechaToc=()=>{ lista.hidden=true; btn.setAttribute('aria-expanded','false'); };
    btn.onclick=e=>{ e.stopPropagation(); const abre=lista.hidden; lista.hidden=!abre; btn.setAttribute('aria-expanded',String(abre)); if(abre){ const on=lista.querySelector('a.on')||lista.querySelector('a'); if(on) on.scrollIntoView({block:'nearest'}); } };
    document.addEventListener('click',function fora(e){ if(!document.getElementById('ctoc-btn')){ document.removeEventListener('click',fora); return; } if(!e.target.closest('.ctoc')) fechaToc(); });
    document.addEventListener('keydown',function esc_(e){ if(!document.getElementById('ctoc-btn')){ document.removeEventListener('keydown',esc_); return; } if(e.key==='Escape'&&!lista.hidden){ fechaToc(); btn.focus(); } });
    const ids=toc.map(([id])=>id);
    const spy=()=>{ let cur=ids[0]; ids.forEach(id=>{ const el=document.getElementById('c-'+id); if(el&&el.getBoundingClientRect().top<180) cur=id; }); const t=toc.find(x=>x[0]===cur); if(t) atual.textContent=t[1]; lista.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.dataset.ir==='c-'+cur)); };
    window.onscroll=spy; spy(); }
  document.title=g+' · Guia de Psicofármacos';
}


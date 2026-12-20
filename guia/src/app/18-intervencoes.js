/* ===================================================================
   PSIQUIATRIA INTERVENCIONISTA: seção do Guia. Os dados vêm de dados/intervencoes.json
   e as figuras de figuras/svg/*.svg (embutidos no build).
   Este arquivo é inserido pelo build dentro da aplicação (mesmo escopo de app.js).
   =================================================================== */
const ivJSON = id => { try{ return JSON.parse(document.getElementById(id).textContent); }catch(e){ return {}; } };
const IVD = ivJSON('dados-intervencoes');
const IVFIG = ivJSON('figuras-intervencoes');
const IVX = IVD.indice || {};
const IVM = (()=>{ const todas=arr(IVD.fichas), ord=arr(IVX.ordem); const l=ord.map(id=>todas.find(f=>f.id===id)).filter(Boolean); return l.concat(todas.filter(f=>!ord.includes(f.id))); })();
const IVid = Object.fromEntries(IVM.map(m=>[m.id,m]));
IVM.forEach(m=>{ m._iv=true; PSMid[m.id]=m; });
const IV_GRP = Object.fromEntries(arr(IVX.grupos).map(g=>[g.id,g]));
const IV_SIT = IVX.situacoes || {};
const IV_FILTROS = arr(IVX.filtros_transtorno);
const IV_COMUM = Object.fromEntries(arr(IVD.compartilhados).map(c=>[c.id,c]));
const IV_DEC = arr(IVD.decisao);
const IV_ST = {q:'',grp:'',tr:'',sit:'',fav:false};
const IV_STATUS = {aprovada:'Indicação reconhecida no Brasil',diretriz:'Recomendada em diretrizes','off-label':'Off-label',investigacional:'Investigacional'};
const IV_ACAO = {manter:'Manter',reduzir:'Reduzir',suspender:'Suspender',ajustar:'Ajustar',evitar:'Evitar',monitorar:'Monitorar'};
const IV_ACAO_G = {manter:'leve',monitorar:'leve',ajustar:'moderada',reduzir:'moderada',suspender:'grave',evitar:'grave'};
S.icmp = store.get('icmp',[]).filter(id=>IVid[id]);
IC.iv = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M13 2 5 13.5h6L10 22l9-12.5h-6z"/></svg>';
SHEETS.ter = {t:'Terapias e intervenções',l:[['psicoterapias','Psicoterapias',IC.psi,'Abordagens, técnicas e materiais'],['intervencoes','Psiquiatria intervencionista',IC.iv,'ECT, EMT, cetamina, neuromodulação e outras']]};
SHEETS.mais.l.splice(1,0,['intervencoes','Psiquiatria intervencionista',IC.iv,'Procedimentos, técnica e monitorização']);

const ivIsFav = id => S.fav.has('int:'+id);
function ivToggleFav(id){ const k='int:'+id; if(S.fav.has(k)) S.fav.delete(k); else S.fav.add(k); saveSets(); toast(S.fav.has(k)?'Intervenção adicionada aos favoritos':'Removida dos favoritos'); }
function ivToggleCmp(id){
  if(S.icmp.includes(id)){ S.icmp=S.icmp.filter(x=>x!==id); toast('Removida do comparador'); }
  else { if(S.icmp.length>=4){ S.icmp.shift(); toast('Comparador com até 4 intervenções: a mais antiga saiu'); } else toast('Adicionada ao comparador'); S.icmp.push(id); }
  store.set('icmp',S.icmp);
}
const ivSit = (m,longo) => { const s=IV_SIT[m.situacao]||{}; return `<span class="badge iv-sit s${esc(m.situacao)}" title="${esc(s.descricao||'')}">${esc(longo?(s.nome||m.situacao):(s.curto||s.nome||m.situacao))}</span>`; };
const ivGrp = m => (IV_GRP[m.grupo]||{}).nome||'';
const ivNome = m => m.nome_curto||arr(m.siglas)[0]||m.nome;
const ivInds = m => arr(m.indicacoes).filter(i=>i.papel!=='X');
const ivBest = m => m.evidencia_global || (ivInds(m).map(i=>i.evidencia).sort()[0]||'D');
const ivMats = m => arr(m.materiais).filter(x=>x.modelo==='folha');
const ivP = s => String(s||'').split(/\n\n+/).filter(Boolean).map(t=>`<p>${md(t)}</p>`).join('');
const ivL = (l,cls) => arr(l).length?`<ul${cls?` class="${cls}"`:''}>${arr(l).map(x=>`<li>${md(x)}</li>`).join('')}</ul>`:'';
const ivRefs = (m,ids) => arr(ids).map(id=>{ const k=arr(m.referencias).findIndex(r=>r.id===id); return k<0?'':`<a class="ps-rf" href="#intervencao-${m.id}--r-${id}" data-ref="${id}" title="${esc(String(m.referencias[k].ref).slice(0,150))}">[${k+1}]</a>`; }).join('');
const ivStatus = s => s?`<span class="ub iv-st st-${esc(s)}">${esc(IV_STATUS[s]||s)}</span>`:'';

/* figuras: SVG embutido, com as cores do tema */
function ivFig(id,leg,fonte){
  const svg=IVFIG[id]; if(!svg) return '';
  const w=+((svg.match(/viewBox="0 0 (\d+)/)||[])[1]||680);
  return `<figure class="iv-fig" id="fig-${esc(id)}"><div class="iv-fig-s"><div class="iv-fig-i${w<=460?' estreita':''}">${svg}</div></div><figcaption>${md(leg||'')}${fonte?` <span class="iv-fonte">Fonte dos parâmetros: ${md(fonte)}</span>`:''}</figcaption></figure>`;
}
const ivFigs = (m,sec) => arr(m.figuras).filter(f=>f.secao===sec&&!f.inline).map(f=>ivFig(f.id,f.legenda,f.fonte)).join('');
const ivFigId = (m,id) => { const f=arr(m.figuras).find(x=>x.id===id); return f?ivFig(f.id,f.legenda,f.fonte):''; };
/* blocos compartilhados entre fichas */
function ivComum(ids){
  return arr(ids).map(id=>{ const c=IV_COMUM[id]; if(!c) return '';
    return `<details class="iv-comum iv-d"><summary><span class="badge">Bloco comum</span> <b>${esc(c.titulo)}</b>${c.resumo?`<small>${esc(c.resumo)}</small>`:''}</summary><div class="iv-comum-b">${arr(c.blocos).map(b=>`${b.titulo?`<h4>${esc(b.titulo)}</h4>`:''}${ivP(b.texto)}${ivL(b.itens)}`).join('')}${c.figura?ivFig(c.figura,c.figura_legenda,c.figura_fonte):''}</div></details>`; }).join('');
}
const ivTools = (m,sec) => arr(m.ferramentas).filter(t=>t.secao===sec).map(t=>`<div class="iv-tool noprint" data-tool="${esc(t.id)}"></div>`).join('');

/* alvo de uma orientação de interação: ids, classe:, sub:, marcador: */
function ivAlvoMatch(f,it){
  const base=f.ficha_ligada||f.id;
  return arr(it.alvo).some(a=> a===f.id || a===base || (a.startsWith('classe:')&&f.classe===a.slice(7)) || (a.startsWith('sub:')&&norm(f.subclasse||'').includes(norm(a.slice(4)))) || (a.startsWith('marcador:')&&arr(f.marcadores).includes(a.slice(9))));
}
const ivAlvoChips = it => arr(it.alvo).filter(a=>byId[a]).map(a=>`<a class="chip" href="#ficha-${a}">${esc(byId[a].nome)}</a>`).join('');

/* ---------- busca ---------- */
IVM.forEach(m=>{
  m._busca = norm([m.nome,arr(m.siglas).join(' '),arr(m.sinonimos).join(' '),ivGrp(m),arr(m.indicacoes).map(i=>i.condicao).join(' '),Object.values(m.resumo||{}).join(' '),arr(m.efeitos_adversos).map(e=>e.nome).join(' '),arr(m.materiais).map(x=>x.titulo).join(' ')].join(' '));
});
function ivBuscar(q){
  const nq=norm(q).trim(); if(nq.length<2||!IVM.length) return {mods:[],mats:[]};
  const terms=nq.split(/\s+/); const all=t=>terms.every(w=>t.includes(w));
  const mods=[],mats=[];
  IVM.forEach(m=>{
    const nome=norm(m.nome+' '+arr(m.siglas).join(' ')+' '+arr(m.sinonimos).join(' '));
    const cond=norm(arr(m.indicacoes).map(i=>i.condicao).join(' '));
    if(all(nome)) mods.push({m,s:100+(nome.startsWith(nq)?20:0)}); else if(all(cond)) mods.push({m,s:50}); else if(all(m._busca)) mods.push({m,s:20});
    arr(m.materiais).forEach(x=>{ if(all(norm((x.titulo||'')+' '+(x.subtitulo||'')))) mats.push({m,x}); });
  });
  mods.sort((a,b)=>b.s-a.s);
  return {mods,mats};
}
function ivSugestao(q){
  const r=ivBuscar(q); const n=r.mods.length+r.mats.length; if(!n) return '';
  const lk=(h,t,s)=>`<a class="ps-hit" href="${h}"><b>${esc(t)}</b>${s?`<span class="small muted">${esc(s)}</span>`:''}</a>`;
  return `<section class="panel ps-sug" aria-label="Resultados em Psiquiatria intervencionista"><div class="ps-sug-h"><b>${IC.iv} Psiquiatria intervencionista</b><span class="small muted">${n} ${n===1?'resultado':'resultados'}</span><a class="small" href="#intervencoes" data-ivq="${esc(q)}">Abrir a seção</a></div>
    ${r.mods.length?`<div class="ps-sug-g"><span class="eyebrow">Intervenções</span><div class="ps-hits">${r.mods.slice(0,8).map(({m})=>lk('#intervencao-'+m.id,m.nome,(IV_SIT[m.situacao]||{}).curto||'')).join('')}</div></div>`:''}
    ${r.mats.length?`<div class="ps-sug-g"><span class="eyebrow">Materiais para imprimir</span><div class="ps-hits">${r.mats.slice(0,8).map(({m,x})=>lk('#material-'+m.id+'--'+x.id,x.titulo,ivNome(m))).join('')}</div></div>`:''}
  </section>`;
}
document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('[data-ivq]'); if(a){ IV_ST.q=a.dataset.ivq; IV_ST.grp=IV_ST.tr=IV_ST.sit=''; IV_ST.fav=false; } });

/* ---------- navegação interna ---------- */
function ivNav(a){
  const t=[['','Intervenções'],['decisao','Quando indicar?'],['comparar','Comparar'+(S.icmp.length?` (${S.icmp.length})`:'')],['preparo','Preparo de medicação'],['materiais','Materiais para imprimir']];
  return `<nav class="ps-sub noprint" aria-label="Seções de Psiquiatria intervencionista">${t.map(([k,l])=>`<a href="#intervencoes${k?'-'+k:''}" ${(a||'')===k?'aria-current="page"':''}>${l}</a>`).join('')}</nav>`;
}
function ivFiltrar(){
  const terms=norm(IV_ST.q).trim().split(/\s+/).filter(Boolean);
  const conds=IV_ST.tr?new Set((IV_FILTROS.find(x=>x.id===IV_ST.tr)||{condicoes:[]}).condicoes):null;
  let rs=IVM.filter(m=>{
    if(IV_ST.grp&&m.grupo!==IV_ST.grp) return false;
    if(IV_ST.sit&&m.situacao!==IV_ST.sit) return false;
    if(IV_ST.fav&&!ivIsFav(m.id)) return false;
    if(conds&&!ivInds(m).some(i=>conds.has(i.condicao))) return false;
    if(terms.length&&!terms.every(w=>m._busca.includes(w))) return false;
    return true;
  });
  if(conds){ const sc=m=>Math.min(...ivInds(m).filter(i=>conds.has(i.condicao)).map(i=>EV_ORD.indexOf(i.evidencia)*10+PAPEL_ORD.indexOf(i.papel))); rs=rs.slice().sort((a,b)=>sc(a)-sc(b)); }
  return rs;
}
function ivCard(m){
  const conds=IV_ST.tr?new Set((IV_FILTROS.find(x=>x.id===IV_ST.tr)||{condicoes:[]}).condicoes):null;
  let ind=ivInds(m); if(conds) ind=ind.filter(i=>conds.has(i.condicao)).concat(ind.filter(i=>!conds.has(i.condicao)));
  const vistos=new Set(); const top=ind.filter(i=>{ if(vistos.has(i.condicao)) return false; vistos.add(i.condicao); return true; }).slice(0,4);
  const fav=ivIsFav(m.id), cmp=S.icmp.includes(m.id);
  return `<article class="ps-card iv-card s${esc(m.situacao)}"><a class="ps-card-a" href="#intervencao-${m.id}">
    <span class="ps-fam">${esc(ivGrp(m))}</span>
    <h3>${esc(m.nome)}</h3>
    <p>${esc((m.resumo||{}).uma_frase||'')}</p>
    <ul class="ps-ind">${top.map(i=>`<li><span>${esc(i.condicao)}</span>${psEv(i.evidencia)}</li>`).join('')}</ul>
    <div class="ps-meta">${ivSit(m)}</div>
    <div class="ps-cnt small muted">${arr(m.figuras).length} ${arr(m.figuras).length===1?'figura':'figuras'} · ${ivMats(m).length} materiais para imprimir</div></a>
    <div class="ps-card-act noprint"><button type="button" class="iconbtn ps-fav ${fav?'on':''}" data-fav="${m.id}" aria-pressed="${fav}" aria-label="${fav?'Remover dos favoritos':'Favoritar'} ${esc(m.nome)}" title="${fav?'Remover dos favoritos':'Favoritar'}">${fav?I.star:I.staro}</button><button type="button" class="iconbtn ps-cmpb ${cmp?'on':''}" data-cmp="${m.id}" aria-pressed="${cmp}" aria-label="${cmp?'Remover da comparação':'Comparar'} ${esc(m.nome)}" title="${cmp?'Remover da comparação':'Adicionar ao comparador (até 4)'}">${I.cols}</button></div></article>`;
}
function renderIntervencoes(arg){
  const [sub,extra]=String(arg||'').split('--');
  if(sub==='decisao') return ivRenderDecisao(extra);
  if(sub==='comparar') return ivRenderComparar();
  if(sub==='materiais') return ivRenderMateriais();
  if(sub==='preparo') return ivRenderPreparo(extra);
  if(sub==='figuras') return ivRenderFiguras();
  const M=document.getElementById('main');
  const nfig=IVM.reduce((s,m)=>s+arr(m.figuras).length,0), nmat=IVM.reduce((s,m)=>s+ivMats(m).length,0);
  const cnt=id=>{ const f=IV_FILTROS.find(x=>x.id===id); const s=new Set(f.condicoes); return IVM.filter(m=>ivInds(m).some(i=>s.has(i.condicao))).length; };
  const chip=(k,v,l,on)=>`<button type="button" class="fchip ${on?'on':''}" data-f="${k}" data-v="${esc(v)}" aria-pressed="${!!on}">${l}</button>`;
  const nat=(IV_ST.grp?1:0)+(IV_ST.tr?1:0)+(IV_ST.sit?1:0)+(IV_ST.fav?1:0);
  M.innerHTML=`<div class="page-h"><h1>Psiquiatria intervencionista</h1><p>${IVM.length} intervenções, ${nfig} figuras e ${nmat} materiais para imprimir. Cada ficha responde: como funciona, quando indicar, como é feita, o que monitorar e como conversar com o paciente, com a situação regulatória no Brasil.</p></div>
   ${ivNav('')}
   <div class="ps-filtros noprint">
    <div class="cfiltro"><input id="iv-q" type="search" placeholder="Buscar intervenção, transtorno, efeito adverso ou material (ex.: catatonia, theta burst, dissociação)" autocomplete="off" aria-label="Buscar em Psiquiatria intervencionista" value="${esc(IV_ST.q)}"></div>
    <details class="ps-fdet" ${window.innerWidth>700||nat?'open':''}><summary>Filtros${nat?` (${nat} ativos)`:''}</summary>
    <div class="fbar" role="group" aria-label="Grupo de técnicas"><span class="small muted">Técnica:</span>${chip('grp','','Todas',!IV_ST.grp)}${arr(IVX.grupos).filter(g=>IVM.some(m=>m.grupo===g.id)).map(g=>chip('grp',g.id,esc(g.curto||g.nome),IV_ST.grp===g.id)).join('')}</div>
    <div class="fbar" role="group" aria-label="Transtorno"><span class="small muted">Transtorno:</span>${chip('tr','','Todos',!IV_ST.tr)}${IV_FILTROS.filter(f=>cnt(f.id)>0).map(f=>chip('tr',f.id,`${esc(f.nome)} <span class="muted">${cnt(f.id)}</span>`,IV_ST.tr===f.id)).join('')}</div>
    <div class="fbar" role="group" aria-label="Situação no Brasil"><span class="small muted">No Brasil:</span>${chip('sit','','Qualquer',!IV_ST.sit)}${Object.entries(IV_SIT).map(([k,s])=>chip('sit',k,esc(s.curto||s.nome),IV_ST.sit===k)).join('')}${chip('fav','1','Só favoritos',IV_ST.fav)}<button type="button" class="fchip limpa" id="iv-limpa">Limpar filtros</button><span class="small muted" id="iv-n" aria-live="polite"></span></div>
    </details>
    <details class="como"><summary>Como ler a situação no Brasil e os níveis de evidência</summary><p>${Object.values(IV_SIT).map(s=>`<b>${esc(s.nome)}</b>: ${esc(s.descricao||'')}`).join(' ')}</p><p>${Object.entries(EVID_T).map(([k,v])=>`<b>${k}</b>: ${esc(v)} (${esc(EVID_D[k])})`).join('. ')}. O nível vale para cada indicação, e não para a técnica inteira.</p></details>
   </div>
   <div id="iv-out"></div>`;
  const out=document.getElementById('iv-out');
  const pintar=()=>{ const rs=ivFiltrar();
    if(!rs.length){ out.innerHTML='<div class="panel empty">Nenhuma intervenção encontrada com esses filtros. Remova um filtro ou tente outro termo.</div>'; }
    else if(IV_ST.q||IV_ST.tr||IV_ST.sit||IV_ST.fav||IV_ST.grp){ out.innerHTML=`<div class="ps-cards">${rs.map(ivCard).join('')}</div>`; }
    else { out.innerHTML=arr(IVX.grupos).map(g=>{ const l=rs.filter(m=>m.grupo===g.id); return l.length?`<section class="iv-grupo"><h2 class="sec">${esc(g.nome)}</h2>${g.resumo?`<p class="small muted iv-grupo-r">${esc(g.resumo)}</p>`:''}<div class="ps-cards">${l.map(ivCard).join('')}</div></section>`:''; }).join(''); }
    document.getElementById('iv-n').textContent=`${rs.length} ${rs.length===1?'intervenção':'intervenções'}`; };
  pintar();
  document.getElementById('iv-q').addEventListener('input',e=>{ IV_ST.q=e.target.value; pintar(); });
  M.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{ const k=b.dataset.f,v=b.dataset.v; if(k==='fav') IV_ST.fav=!IV_ST.fav; else IV_ST[k]=v; M.querySelectorAll(`[data-f="${k}"]`).forEach(x=>{ const on=k==='fav'?IV_ST.fav:(x.dataset.v===IV_ST[k]); x.classList.toggle('on',on); x.setAttribute('aria-pressed',String(on)); }); pintar(); });
  document.getElementById('iv-limpa').onclick=()=>{ IV_ST.q='';IV_ST.grp=IV_ST.tr=IV_ST.sit='';IV_ST.fav=false; renderIntervencoes(''); };
  out.addEventListener('click',e=>{
    const f=e.target.closest('[data-fav]'); if(f){ e.preventDefault(); ivToggleFav(f.dataset.fav); pintar(); return; }
    const c=e.target.closest('[data-cmp]'); if(c){ e.preventDefault(); ivToggleCmp(c.dataset.cmp); pintar(); }
  });
  document.title='Psiquiatria intervencionista · Guia de Psicofármacos';
}

/* ---------- FICHA DE UMA INTERVENÇÃO ---------- */
const IV_SEC=[['visao','Visão geral e história'],['mecanismo','Mecanismo de ação'],['indicacoes','Indicações'],['regulatorio','Situação regulatória e acesso no Brasil'],['evidencia','Evidência'],['contra','Contraindicações'],['pre','Avaliação pré-procedimento'],['tecnica','Técnica passo a passo'],['protocolo','Protocolo de tratamento'],['anestesia','Anestesia, sedação e monitorização'],['adversos','Efeitos adversos'],['interacoes','Interações com psicofármacos'],['manutencao','Manutenção e prevenção de recaída'],['populacoes','Populações especiais'],['psicoeducacao','Psicoeducação'],['materiais','Material para imprimir'],['escalas','Escalas de acompanhamento'],['pontos','Pontos-chave'],['referencias','Referências']];
const IV_ORDEM_CONSULTA=['pontos','indicacoes','contra','pre','tecnica','protocolo','anestesia','adversos','interacoes','manutencao','populacoes','psicoeducacao','materiais','escalas','evidencia','regulatorio','mecanismo','visao','referencias'];
const ivOrdem=()=>{ if(store.get('fmodo','consulta')==='estudo') return IV_SEC; const o=Object.fromEntries(IV_SEC); return IV_ORDEM_CONSULTA.map(id=>[id,o[id]]); };
const IV_NV={preferencial:'preferencial',aceitavel:'aceitável',cautela:'cautela',evitar:'evitar',contraindicado:'contraindicado'};
const IV_B = {
  visao:m=>{ const v=m.visao_geral||{}; return `${ivP(v.texto)}${ivFigs(m,'visao')}${v.historia?`<h3>Breve história</h3>${ivP(v.historia)}`:''}`; },
  mecanismo:m=>{ const v=m.mecanismo||{}; return `${ivP(v.texto)}${ivFigs(m,'mecanismo')}${arr(v.pontos).length?`<h3>Em síntese</h3>${ivL(v.pontos)}`:''}`; },
  indicacoes:m=>`${ivFigs(m,'indicacoes')}<div class="ps-indl">${arr(m.indicacoes).map(i=>`<div class="ps-ir ${i.papel==='X'?'x':''}"><div class="ps-ir-h"><b>${psCondA(i.condicao)}</b>${i.populacao?`<span class="small muted">${esc(i.populacao)}</span>`:''}<span class="ps-ir-b">${psEv(i.evidencia)}${psPapel(i.papel)}${ivStatus(i.status)}</span></div><p>${md(i.texto)} ${ivRefs(m,i.fontes)}</p></div>`).join('')}</div>
    <details class="como"><summary>Como ler evidência, papel e situação</summary><p>${Object.entries(EVID_T).map(([k,v])=>`<b>${k}</b>: ${esc(v)} (${esc(EVID_D[k])})`).join('. ')}. O papel diz onde a intervenção entra na conduta. “Indicação reconhecida no Brasil” significa que consta de resolução ou parecer do CFM, de bula ou de registro na Anvisa; “recomendada em diretrizes” vale para intervenções que não dependem de registro nem de norma específica; “off-label” tem respaldo em diretrizes ou em evidência controlada, fora desses documentos; “investigacional” só deve ocorrer em pesquisa aprovada.</p></details>${ivTools(m,'indicacoes')}`,
  regulatorio:m=>{ const r=m.regulatorio||{};
    return `${m.situacao_nota?`<div class="perola"><b>${esc((IV_SIT[m.situacao]||{}).nome||'')}.</b> ${md(m.situacao_nota)}</div>`:''}${kv([['Anvisa',r.anvisa],['CFM e sociedades',r.cfm],['Serviço e equipe',r.servico_equipe],['SUS',r.sus],['Saúde suplementar e privado',r.privado],['Consentimento',r.consentimento]])}${ivFigs(m,'regulatorio')}${ivComum(r.ref_compartilhado)}`; },
  evidencia:m=>{ const l=arr(m.evidencia);
    return `${ivP(m.evidencia_texto)}${ivFigs(m,'evidencia')}${l.length?`<div class="scroll-x"><table class="itable iv-ev"><thead><tr><th>Desfecho</th><th>Comparação</th><th>Resultado</th><th>NNT</th><th>Durabilidade</th></tr></thead><tbody>${l.map(e=>`<tr><td><b>${md(e.desfecho)}</b></td><td>${md(e.comparador||'·')}</td><td>${md(e.resultado)} ${ivRefs(m,e.fontes)}</td><td>${md(e.nnt||'·')}</td><td>${md(e.durabilidade||'·')}</td></tr>`).join('')}</tbody></table></div>`:''}`; },
  contra:m=>{ const c=m.contraindicacoes||{}; const bl=(t,l,cls)=>arr(l).length?`<h3>${t}</h3><div class="kv ps-kv ${cls}">${arr(l).map(x=>`<div>${md(x.item)}</div><div>${md(x.conduta)}</div>`).join('')}</div>`:'';
    return `${c.texto?ivP(c.texto):''}${bl('Absolutas','absolutas' in c?c.absolutas:[],'iv-abs')}${bl('Relativas: situações de maior risco e conduta',c.relativas,'iv-rel')}${ivFigs(m,'contra')}`; },
  pre:m=>{ const p=m.pre_procedimento||{}; const h=(t,l)=>arr(l).length?`<h3>${t}</h3>${ivL(l)}`:'';
    return `${ivP(p.texto)}${h('Anamnese dirigida',p.anamnese)}${h('Exames',p.exames)}${h('Avaliação clínica e anestésica',p.avaliacao)}${h('Escalas basais',p.escalas_basais)}${p.ajuste_farmacos?`<h3>Ajuste de psicofármacos antes de começar</h3>${ivP(p.ajuste_farmacos)}<p class="small"><a href="#intervencao-${m.id}--s-interacoes">Ver a tabela completa de interações com psicofármacos</a></p>`:''}${ivFigs(m,'pre')}${ivTools(m,'pre')}${ivComum(p.ref_compartilhado)}`; },
  tecnica:m=>{ const t=m.tecnica||{};
    return `${t.equipamento?`<h3>Equipamento e ambiente</h3>${ivP(t.equipamento)}`:''}${ivFigs(m,'tecnica')}${arr(t.passos).length?`<h3>Passo a passo</h3><ol class="iv-passos">${arr(t.passos).map(p=>`<li><b>${esc(p.titulo)}</b>${ivP(p.texto)}${p.figura?ivFigId(m,p.figura):''}</li>`).join('')}</ol>`:''}
      ${arr(t.parametros).length?`<h3>Parâmetros</h3><div class="scroll-x"><table class="itable iv-par"><thead><tr><th>Parâmetro</th><th>Valor habitual</th><th>Observação</th></tr></thead><tbody>${arr(t.parametros).map(p=>`<tr><td><b>${md(p.nome)}</b></td><td>${md(p.valor)}</td><td>${md(p.nota||'·')}</td></tr>`).join('')}</tbody></table></div>`:''}
      ${t.individualizacao?`<h3>Como individualizar</h3>${ivP(t.individualizacao)}`:''}${ivTools(m,'tecnica')}${ivComum(t.ref_compartilhado)}`; },
  protocolo:m=>{ const p=m.protocolo||{};
    return `${ivP(p.texto)}${ivFigs(m,'protocolo')}${arr(p.fases).length?`<ol class="ps-fases">${arr(p.fases).map(x=>`<li><div class="ps-fh"><b>${esc(x.nome)}</b>${x.sessoes?`<span class="chip">${esc(x.sessoes)}</span>`:''}${x.frequencia?`<span class="chip">${esc(x.frequencia)}</span>`:''}</div><p>${md(x.objetivo)}</p></li>`).join('')}</ol>`:''}
      ${p.criterios_resposta?`<h3>Critérios de resposta</h3>${ivP(p.criterios_resposta)}`:''}${p.quando_trocar?`<h3>Quando trocar de estratégia ou interromper</h3>${ivP(p.quando_trocar)}`:''}${ivTools(m,'protocolo')}`; },
  anestesia:m=>{ const a=m.anestesia_monitorizacao||{};
    return `${ivP(a.texto)}${ivFigs(m,'anestesia')}${arr(a.farmacos).length?`<h3>Fármacos</h3><div class="scroll-x"><table class="itable"><thead><tr><th>Fármaco</th><th>Dose</th><th>Observação</th></tr></thead><tbody>${arr(a.farmacos).map(p=>`<tr><td><b>${md(p.nome)}</b></td><td>${md(p.dose)}</td><td>${md(p.nota||'·')}</td></tr>`).join('')}</tbody></table></div>`:''}
      ${arr(a.monitorar).length?`<h3>O que monitorar</h3>${ivL(a.monitorar)}`:''}${arr(a.criterios_alta).length?`<h3>Critérios de alta</h3>${ivL(a.criterios_alta)}`:''}${ivTools(m,'anestesia')}`; },
  adversos:m=>`${ivP(m.efeitos_adversos_texto)}${ivFigs(m,'adversos')}<div class="noprint ps-tbar"><span class="small muted">${arr(m.efeitos_adversos).length} efeitos descritos: como se apresentam, por que ocorrem, como prevenir e como manejar.</span><button type="button" class="fchip limpa" data-ivab="1">Expandir todos</button><button type="button" class="fchip limpa" data-ivab="0">Recolher todos</button></div>
    <div class="iv-eas">${arr(m.efeitos_adversos).map((e,k)=>`<details class="iv-ea iv-d" ${k<2?'open':''}><summary><b>${esc(e.nome)}</b>${e.frequencia?`<span class="chip">${esc(e.frequencia)}</span>`:''}${e.gravidade?`<span class="sev ${esc(e.gravidade)}">${esc(e.gravidade)}</span>`:''}</summary><div class="iv-ea-b"><h4>Como se apresenta</h4>${ivP(e.descricao)}${e.mecanismo?`<h4>Por que ocorre</h4>${ivP(e.mecanismo)}`:''}${e.prevencao?`<h4>Prevenção</h4>${ivP(e.prevencao)}`:''}${e.manejo?`<h4>Manejo</h4>${ivP(e.manejo)}`:''}</div></details>`).join('')}</div>`,
  interacoes:m=>`${ivP(m.interacoes_texto)}${ivFigs(m,'interacoes')}<div class="scroll-x"><table class="itable iv-itx"><thead><tr><th>Fármaco ou classe</th><th>Conduta</th><th>Por quê e como</th></tr></thead><tbody>${arr(m.interacoes).map(it=>`<tr><td><b>${esc(it.rotulo)}</b>${ivAlvoChips(it)?`<div class="ps-meta">${ivAlvoChips(it)}</div>`:''}</td><td><span class="iv-acao a-${esc(it.acao)}">${esc(IV_ACAO[it.acao]||it.acao)}</span></td><td>${md(it.texto)}${it.conduta?`<br><b>Conduta:</b> ${md(it.conduta)}`:''}</td></tr>`).join('')}</tbody></table></div>
    <p class="small noprint">Para cruzar com a prescrição de um paciente, adicione “${esc(ivNome(m))} (procedimento)” no <a href="#interacoes" data-ivitx="proc-${m.id}">verificador de interações</a>, ou veja o <a href="#intervencoes-preparo--${m.id}">preparo de medicação</a>.</p>`,
  manutencao:m=>{ const x=m.manutencao||{};
    return `${ivP(x.texto)}${ivFigs(m,'manutencao')}${arr(x.esquemas).length?`<h3>Esquemas de manutenção</h3>${ivL(x.esquemas)}`:''}${x.farmacoterapia?`<h3>Farmacoterapia após o procedimento</h3>${ivP(x.farmacoterapia)}`:''}`; },
  populacoes:m=>`<div class="pop">${arr(m.populacoes).map(p=>`<div class="popc"><h4>${esc(p.grupo)} ${p.nivel?`<span class="nv ${esc(p.nivel)}">${esc(IV_NV[p.nivel]||p.nivel)}</span>`:''}</h4>${ivP(p.texto)}</div>`).join('')}</div>${ivFigs(m,'populacoes')}`,
  psicoeducacao:m=>{ const p=m.psicoeducacao||{};
    return `${arr(p.roteiro).length?`<h3>Roteiro de conversa com o paciente e a família</h3><ol class="ps-passos">${arr(p.roteiro).map(x=>`<li>${md(x)}</li>`).join('')}</ol>`:''}${ivFigs(m,'psicoeducacao')}
      ${arr(p.mitos).length?`<h3>Mitos comuns</h3><div class="kv ps-kv iv-mitos">${arr(p.mitos).map(x=>`<div>“${md(x.mito)}”</div><div>${md(x.fato)}</div>`).join('')}</div>`:''}
      ${arr(p.perguntas).length?`<h3>Perguntas frequentes</h3><div class="iv-faq">${arr(p.perguntas).map(x=>`<details class="iv-d"><summary>${md(x.p)}</summary><div>${ivP(x.r)}</div></details>`).join('')}</div>`:''}
      ${arr(p.fichas_pe).length?`<p class="small">Fichas de psicoeducação relacionadas: ${arr(p.fichas_pe).map(x=>`<a href="#psico-${esc(x.rota)}">${esc(x.titulo)}</a>`).join(' · ')}</p>`:''}`; },
  materiais:m=>PS_B.materiais(m),
  escalas:m=>PS_B.medidas({medidas:m.escalas})+ivComum(m.escalas_compartilhado),
  pontos:m=>`<ul class="iv-pontos">${arr(m.pontos_chave).map(x=>`<li>${md(x)}</li>`).join('')}</ul>`,
  referencias:m=>PS_B.referencias(m)
};
const ivTemSec = (m,id) => ({visao:m.visao_geral,mecanismo:m.mecanismo,indicacoes:arr(m.indicacoes).length,regulatorio:m.regulatorio,evidencia:arr(m.evidencia).length||m.evidencia_texto,contra:m.contraindicacoes,pre:m.pre_procedimento,tecnica:m.tecnica,protocolo:m.protocolo,anestesia:m.anestesia_monitorizacao,adversos:arr(m.efeitos_adversos).length,interacoes:arr(m.interacoes).length,manutencao:m.manutencao,populacoes:arr(m.populacoes).length,psicoeducacao:m.psicoeducacao,materiais:arr(m.materiais).length,escalas:arr(m.escalas).length,pontos:arr(m.pontos_chave).length,referencias:arr(m.referencias).length})[id];

function ivCartaoHTML(m){
  const L=(t,l,n,max)=>arr(l).length?`<div class="ct-b"><h3>${t}</h3><ul>${arr(l).slice(0,n||6).map(x=>`<li>${md(max?psCurto(x,max):x)}</li>`).join('')}</ul></div>`:'';
  const r=m.resumo||{}, c=m.comparador||{};
  const vis=new Set(); const ind=[]; ivInds(m).forEach(i=>{ if(vis.has(i.condicao)) return; vis.add(i.condicao); ind.push(`**${i.condicao}**: ${EVID_T[i.evidencia].toLowerCase()}, ${PAPEL_T[i.papel].toLowerCase()}`); });
  const dl=[['Sessões',c.sessoes],['Duração',c.duracao],['Anestesia ou sedação',c.anestesia],['Início do efeito',c.inicio_efeito],['Resposta',c.resposta],['Remissão',c.remissao],['Durabilidade',c.durabilidade],['Acesso',c.acesso]].filter(x=>x[1]);
  const par=arr((m.tecnica||{}).parametros).slice(0,6).map(p=>`**${p.nome}:** ${psCurto(p.valor,120)}`);
  const ci=arr((m.contraindicacoes||{}).absolutas).map(x=>x.item).concat(arr((m.contraindicacoes||{}).relativas).map(x=>x.item));
  const itx=arr(m.interacoes).filter(i=>i.acao!=='manter').slice(0,6).map(i=>`**${IV_ACAO[i.acao]||i.acao}:** ${i.rotulo}`);
  return `<div class="cartao"><div class="ct-h"><h1>${esc(m.nome)}</h1><p>${esc(ivGrp(m))} · ${esc((IV_SIT[m.situacao]||{}).nome||'')}</p></div>
   <div class="ct-b"><h3>Em resumo</h3><dl class="ct-dl ct-um"><div><dt>O que é</dt><dd>${md(r.uma_frase)}</dd></div><div><dt>Para quem</dt><dd>${md(r.para_quem)}</dd></div><div><dt>Como é feito</dt><dd>${md(r.como_e_feito)}</dd></div></dl></div>
   <div class="ct-b"><h3>Em números</h3><dl class="ct-dl ct-f3">${dl.map(([k,v])=>`<div><dt>${k}</dt><dd>${md(psCurto(v,110))}</dd></div>`).join('')}</dl></div>
   <div class="ct-2">${L('Indicações e evidência',ind,6)}${L('Contraindicações e situações de risco',ci,6,120)}</div>
   <div class="ct-2">${L('Parâmetros',par,6)}${L('Ajuste de psicofármacos',itx,6)}</div>
   ${L('Pontos-chave',m.pontos_chave,7,220)}
   <p class="ct-f">Guia de Psicofármacos · Psiquiatria intervencionista · ${esc(m.nome)} · Cartão resumido de consulta. ${AVISO_TXT} Revisão dos dados: ${esc(D.meta.revisao||'')}.</p></div>`;
}

function renderIntervencao(arg){
  const [id,sub]=String(arg||'').split('--'); const m=IVid[id];
  if(!m){ toast('Intervenção não encontrada.'); location.replace('#intervencoes'); return; }
  const M=document.getElementById('main'); const c=m.comparador||{}, r=m.resumo||{};
  const fav=ivIsFav(m.id), inC=S.icmp.includes(m.id), modo=store.get('fmodo','consulta');
  const ord=ivOrdem().filter(([k])=>ivTemSec(m,k)); const mob=window.innerWidth<=700;
  const mats=ivMats(m);
  const rel=arr(m.relacionadas).map(x=>IVid[x]).filter(Boolean).concat(IVM.filter(x=>x.grupo===m.grupo&&x.id!==m.id&&!arr(m.relacionadas).includes(x.id)));
  const secHTML=ord.map(([k,t],i)=>`<details class="fsec" id="s-${k}" ${(!mob||i<2)?'open':''}><summary><h2><span class="num">${String(i+1).padStart(2,'0')}</span>${t}</h2></summary><div class="fbody">${IV_B[k](m)}</div></details>`).join('');
  M.innerHTML=`<div class="ficha ps-ficha iv-ficha">
   <nav class="toc" id="toc" aria-label="Seções da intervenção">${[['resumo','Em resumo']].concat(ord).map(([k,t])=>`<a href="#intervencao-${m.id}" data-s="${k}">${t}</a>`).join('')}</nav>
   <article>
    <header class="fhead">
      <div class="fh-id"><div class="tags fh-cls"><a class="chip cls" style="--cc:var(--accent)" href="#intervencoes"><span class="dot"></span>${esc(ivGrp(m)||'Psiquiatria intervencionista')}</a></div>
        <h1>${esc(m.nome)}</h1>
        ${arr(m.siglas).length||arr(m.sinonimos).length?`<div class="brands">${esc(arr(m.siglas).concat(arr(m.sinonimos)).join(' · '))}</div>`:''}
        <div class="tags">${ivSit(m,true)}${psEv(ivBest(m))}<span class="badge">${arr(m.figuras).length} figuras</span><span class="badge">${mats.length} materiais para imprimir</span></div>
      </div>
      <div class="factions noprint">
        <div class="fa-g"><button class="btn ${fav?'on':''}" id="b-fav">${fav?I.star:I.staro}${fav?'Favorita':'Favoritar'}</button>
        <button class="btn ${inC?'on':''}" id="b-cmp">${I.cols}${inC?'No comparador':'Comparar'}</button>
        <a class="btn" href="#intervencoes-comparar">${I.scale}Abrir comparador${S.icmp.length?` (${S.icmp.length})`:''}</a></div>
        <div class="fa-g fa-x"><button class="btn" id="b-card" title="Resumo, indicações, parâmetros e pontos-chave em uma página">${I.pdf}Cartão (1 pág.)</button>
        <button class="btn" id="b-pdf" title="Ficha inteira em PDF, com as figuras">${I.pdf}PDF completo</button>${mats.length?`<button class="btn" id="b-mats" title="Todos os materiais para imprimir em um PDF">${I.dl}Materiais (PDF)</button>`:''}</div>
      </div>
    </header>
    ${m.situacao==='X'?`<div class="warnbox iv-exp"><b>${esc((IV_SIT.X||{}).nome||'Emergente ou experimental')}.</b> ${md(m.situacao_nota||'')}</div>`:''}
    <section class="resumo-cl ps-resumo" id="s-resumo"><h2><span class="num">··</span>Em resumo</h2>
      <p class="iv-frase">${md(r.uma_frase)}</p>${ivP(r.paragrafo)}
      <div class="rc-grid" style="margin-top:12px">${r.para_quem?`<div class="rc-b"><h3>Para quem</h3><p>${md(r.para_quem)}</p></div>`:''}${r.como_e_feito?`<div class="rc-b"><h3>Como é feito</h3><p>${md(r.como_e_feito)}</p></div>`:''}</div>
      <dl class="ps-dl">${[['Sessões',c.sessoes],['Duração da sessão',c.duracao],['Anestesia ou sedação',c.anestesia],['Início do efeito',c.inicio_efeito],['Resposta',c.resposta],['Remissão',c.remissao],['Durabilidade',c.durabilidade],['Custo',c.custo],['Acesso no Brasil',c.acesso]].filter(x=>x[1]).map(([k,v])=>`<div><dt>${k}</dt><dd>${md(v)}</dd></div>`).join('')}</dl>
      ${ivFigs(m,'resumo')}
    </section>
    <div class="fmodo noprint" role="group" aria-label="Ordem das seções"><span class="small muted">Ordem das seções:</span><button type="button" class="fchip ${modo==='consulta'?'on':''}" data-modo="consulta">Consulta</button><button type="button" class="fchip ${modo==='estudo'?'on':''}" data-modo="estudo">Estudo</button></div>
    ${secHTML}
    ${rel.length?`<div class="noprint ps-rel"><h2 class="itx-h">Intervenções relacionadas</h2><div class="ps-hits">${rel.map(x=>`<a class="ps-hit" href="#intervencao-${x.id}"><b>${esc(x.nome)}</b><span class="small muted">${esc((IV_SIT[x.situacao]||{}).curto||'')}</span></a>`).join('')}</div></div>`:''}
    <div class="print-aviso">Guia de Psicofármacos · Psiquiatria intervencionista · ${esc(m.nome)} · Ferramenta de apoio à decisão clínica; não substitui o treinamento na técnica, as normas do serviço, o julgamento clínico nem as diretrizes vigentes. Revisão dos dados: ${esc(D.meta.revisao||'')}.</div>
   </article>${ivCartaoHTML(m)}</div>`;
  M.querySelectorAll('[data-modo]').forEach(b=>b.onclick=()=>{ store.set('fmodo',b.dataset.modo); renderIntervencao(m.id); });
  document.getElementById('b-fav').onclick=()=>{ ivToggleFav(m.id); renderIntervencao(m.id); };
  document.getElementById('b-cmp').onclick=()=>{ ivToggleCmp(m.id); renderIntervencao(m.id); };
  document.getElementById('b-pdf').onclick=()=>exportarPDF(m);
  document.getElementById('b-card').onclick=()=>psExportarCartao(m);
  const bm=document.getElementById('b-mats'); if(bm) bm.onclick=()=>psMatAllPDF(m.id);
  M.querySelectorAll('[data-tool]').forEach(el=>{ const t=IV_TOOLS[el.dataset.tool]; if(t){ try{ t(el,m); }catch(e){ el.innerHTML=''; } } });
  M.onclick=e=>{
    const t=e.target.closest('[data-ivab]'); if(t){ M.querySelectorAll('details.iv-ea').forEach(d=>d.open=t.dataset.ivab==='1'); return; }
    const mt=e.target.closest('[data-mt]'); if(mt){ e.preventDefault(); psMatAcao(mt.dataset.mt,mt.dataset.m,mt.dataset.x); return; }
    const ix=e.target.closest('[data-ivitx]'); if(ix){ if(!S.itx.includes(ix.dataset.ivitx)){ S.itx.push(ix.dataset.ivitx); saveSets(); } return; }
    const rf=e.target.closest('[data-ref]'); if(rf){ e.preventDefault(); const d=document.getElementById('s-referencias'); if(d) d.open=true; const el=document.getElementById('ref-'+rf.dataset.ref); if(el){ irPara(el); el.classList.add('ps-flash'); setTimeout(()=>el.classList.remove('ps-flash'),2200); } }
  };
  const toc=document.getElementById('toc');
  toc.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); const d=document.getElementById('s-'+a.dataset.s); if(d&&d.tagName==='DETAILS') d.open=true; irPara(d, toc); }));
  const secs=[...document.querySelectorAll('.iv-ficha .fsec')];
  const onScroll=()=>{ if(!secs.length) return; let cur=secs[0].id; secs.forEach(s=>{ if(s.getBoundingClientRect().top<160) cur=s.id; }); toc.querySelectorAll('a').forEach(a=>{ const on='s-'+a.dataset.s===cur; a.classList.toggle('on',on); if(on&&window.innerWidth<900&&Date.now()-rolando>1000) centraChip(toc,a); }); };
  window.onscroll=onScroll; onScroll();
  document.title=m.nome+' · Psiquiatria intervencionista · Guia de Psicofármacos';
  if(sub){
    setTimeout(()=>{
      if(sub.startsWith('r-')){ const sc=document.getElementById('s-referencias'); if(sc) sc.open=true; const el=document.getElementById('ref-'+sub.slice(2)); if(el){ irPara(el); el.classList.add('ps-flash'); } }
      else if(sub.startsWith('s-')){ const d=document.getElementById(sub); if(d){ d.open=true; irPara(d); } }
      else if(sub.startsWith('fig-')){ const d=document.getElementById(sub); if(d){ const p=d.closest('details.fsec'); if(p) p.open=true; irPara(d); } }
    },60);
  }
}
window.addEventListener('beforeprint',()=>{ document.querySelectorAll('details.iv-d').forEach(d=>{ d.dataset.era=d.open?'1':'0'; d.open=true; }); });
window.addEventListener('afterprint',()=>{ document.querySelectorAll('details.iv-d').forEach(d=>{ if(d.dataset.era!==undefined) d.open=d.dataset.era==='1'; }); });

/* ---------- QUANDO INDICAR (fluxogramas por condição) ---------- */
function ivDecHTML(d,opt){
  opt=opt||{};
  const lk=id=>IVid[id]?`<a class="chip ps-lk" href="#intervencao-${id}">${esc(ivNome(IVid[id]))}</a>`:'';
  return `<section class="panel iv-dec" id="d-${slugCond(d.condicao)}">${opt.semTitulo?'':`<h2>${esc(d.titulo||d.condicao)}</h2>`}${ivP(d.texto)}
    ${d.figura?ivFig(d.figura,d.figura_legenda,d.figura_fonte):''}
    <ol class="calg">${arr(d.passos).map((a,i)=>`<li><div class="ca-box"><span class="ca-n">${i+1}</span><div><b>${esc(a.passo||'')}</b><p>${md(a.acao||'')}</p>${arr(a.intervencoes).length?`<div class="ps-links">${arr(a.intervencoes).map(lk).join('')}</div>`:''}</div></div>${a.se_falha&&i<d.passos.length-1?`<div class="ca-seta"><span>${md(a.se_falha)}</span></div>`:a.se_falha?`<div class="ca-fim">${md(a.se_falha)}</div>`:''}</li>`).join('')}</ol>
    ${COND[d.condicao]&&!opt.semTitulo?`<p class="small"><a href="#condicao-${slugCond(d.condicao)}">Abrir a página da condição: ${esc(d.condicao)}</a></p>`:''}</section>`;
}
function ivRenderDecisao(extra){
  const M=document.getElementById('main');
  M.innerHTML=`<div class="page-h"><h1>Quando indicar uma intervenção?</h1><p>Fluxogramas por condição clínica: em que ponto da conduta cada procedimento entra, o que precisa ter sido tentado antes e o que muda a ordem (gravidade, risco de suicídio, catatonia, psicose, gestação, idade).</p></div>${ivNav('decisao')}
   <div class="sel noprint">${IV_DEC.map(d=>`<a class="fchip" href="#intervencoes-decisao--${slugCond(d.condicao)}">${esc(d.titulo||d.condicao)}</a>`).join('')}</div>
   <div class="iv-decs">${IV_DEC.map(d=>ivDecHTML(d)).join('')}</div>`;
  document.title='Quando indicar · Psiquiatria intervencionista · Guia de Psicofármacos';
  if(extra){ setTimeout(()=>{ const el=document.getElementById('d-'+extra); if(el) irPara(el); },60); }
}

/* ---------- COMPARADOR (até 4) ---------- */
function ivRenderComparar(){
  const M=document.getElementById('main'); const ms=S.icmp.map(id=>IVid[id]).filter(Boolean);
  const linhas=[['Grupo',m=>esc(ivGrp(m))],['Situação no Brasil',m=>ivSit(m,true)],['O que é',m=>md((m.resumo||{}).uma_frase)],['Para quem',m=>md((m.resumo||{}).para_quem)],['Principais indicações',m=>{ const v=new Set(); return ivInds(m).filter(i=>{ if(v.has(i.condicao)) return false; v.add(i.condicao); return true; }).slice(0,5).map(i=>`${esc(i.condicao)} ${psEv(i.evidencia)}`).join('<br>'); }],['Sessões',m=>md((m.comparador||{}).sessoes)],['Duração da sessão',m=>md((m.comparador||{}).duracao)],['Anestesia ou sedação',m=>md((m.comparador||{}).anestesia)],['Início do efeito',m=>md((m.comparador||{}).inicio_efeito)],['Resposta',m=>md((m.comparador||{}).resposta)],['Remissão',m=>md((m.comparador||{}).remissao)],['Durabilidade',m=>md((m.comparador||{}).durabilidade)],['Principais efeitos adversos',m=>arr(m.efeitos_adversos).slice(0,5).map(e=>esc(e.nome)).join('; ')],['Contraindicações absolutas',m=>arr((m.contraindicacoes||{}).absolutas).map(x=>md(x.item)).join('; ')||'Nenhuma absoluta'],['Custo',m=>md((m.comparador||{}).custo)],['Acesso no Brasil',m=>md((m.comparador||{}).acesso)]];
  M.innerHTML=`<div class="page-h"><h1>Comparar intervenções</h1><p>Até quatro intervenções lado a lado: indicações, logística, resposta esperada, riscos e acesso.</p></div>${ivNav('comparar')}
   <div class="fbar noprint"><span class="small muted">Adicionar:</span><select id="iv-add" aria-label="Adicionar intervenção ao comparador"><option value="">Escolha uma intervenção</option>${IVM.filter(m=>!S.icmp.includes(m.id)).map(m=>`<option value="${m.id}">${esc(m.nome)}</option>`).join('')}</select>${[['Depressão resistente',['ect','emtr-depressao','cetamina','escetamina-intranasal']],['Neuromodulação não invasiva',['emtr-depressao','theta-burst','tdcs']],['TOC refratário',['emt-toc','dbs','neurocirurgia-ablativa']]].filter(([,l])=>l.every(id=>IVid[id])).map(([t,l])=>`<button type="button" class="fchip" data-ex="${l.join(',')}">${esc(t)}</button>`).join('')}${ms.length?'<button type="button" class="fchip limpa" id="iv-clr">Limpar</button>':''}</div>
   ${ms.length<2?'<div class="panel empty">Adicione pelo menos duas intervenções para comparar. Use o seletor acima, um dos exemplos, ou o botão “Comparar” de cada ficha.</div>':''}
   ${ms.length?`<p class="small muted cmp-dica noprint">Deslize a tabela para os lados para ver todas as colunas.</p><div class="scroll-x"><table class="cmp iv-cmp"><thead><tr><th></th>${ms.map(m=>`<th scope="col"><a href="#intervencao-${m.id}">${esc(m.nome)}</a> <button type="button" class="iconbtn noprint" data-rmc="${m.id}" aria-label="Remover ${esc(m.nome)}">×</button></th>`).join('')}</tr></thead><tbody>${linhas.map(([t,fn])=>`<tr><th scope="row">${t}</th>${ms.map(m=>`<td>${fn(m)||'·'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}`;
  document.getElementById('iv-add').onchange=e=>{ if(e.target.value){ ivToggleCmp(e.target.value); ivRenderComparar(); } };
  M.querySelectorAll('[data-rmc]').forEach(b=>b.onclick=()=>{ ivToggleCmp(b.dataset.rmc); ivRenderComparar(); });
  M.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{ S.icmp=b.dataset.ex.split(','); store.set('icmp',S.icmp); ivRenderComparar(); });
  const cl=document.getElementById('iv-clr'); if(cl) cl.onclick=()=>{ S.icmp=[]; store.set('icmp',S.icmp); ivRenderComparar(); };
  document.title='Comparar intervenções · Guia de Psicofármacos';
}

/* ---------- MATERIAIS ---------- */
function ivRenderMateriais(){
  const M=document.getElementById('main');
  const comuns=arr(IVD.materiais_comuns);
  M.innerHTML=`<div class="page-h"><h1>Materiais para imprimir</h1><p>Checklists pré-procedimento, folhas de orientação ao paciente, roteiros de consentimento informado e fichas de acompanhamento de sessões, em A4 e em preto e branco. Os roteiros de consentimento são modelos: adapte ao termo e às normas do seu serviço.</p></div>${ivNav('materiais')}
   ${IVM.filter(m=>ivMats(m).length).map(m=>`<section class="iv-grupo"><h2 class="sec"><a href="#intervencao-${m.id}">${esc(m.nome)}</a></h2><div class="ps-mat-bar noprint"><button type="button" class="btn" data-mt="pdfall" data-m="${m.id}">${I.dl}Baixar PDF com todos (${ivMats(m).length})</button></div><div class="ps-mats">${arr(m.materiais).map(x=>psMatCard(m,x)).join('')}</div></section>`).join('')}`;
  M.onclick=e=>{ const b=e.target.closest('[data-mt]'); if(b){ e.preventDefault(); psMatAcao(b.dataset.mt,b.dataset.m,b.dataset.x); } };
  document.title='Materiais para imprimir · Psiquiatria intervencionista · Guia de Psicofármacos';
}

/* ---------- PREPARO DE MEDICAÇÃO PARA PROCEDIMENTO ---------- */
const IV_PREP = () => IVM.filter(m=>arr(m.interacoes).length);
function ivPreparoHTML(m){
  const ord=['suspender','evitar','reduzir','ajustar','monitorar','manter'];
  const l=arr(m.interacoes).slice().sort((a,b)=>ord.indexOf(a.acao)-ord.indexOf(b.acao));
  return `<div class="panel"><div class="eyebrow">Preparo de medicação</div><h2 style="font-family:var(--f-display);font-size:1.35rem;margin:4px 0 10px">${esc(m.nome)}</h2>
    ${ivP((m.pre_procedimento||{}).ajuste_farmacos)}
    <div class="scroll-x"><table class="itable iv-itx"><thead><tr><th>Fármaco ou classe</th><th>Conduta</th><th>Por quê e como</th></tr></thead><tbody>${l.map(it=>`<tr><td><b>${esc(it.rotulo)}</b>${ivAlvoChips(it)?`<div class="ps-meta">${ivAlvoChips(it)}</div>`:''}</td><td><span class="iv-acao a-${esc(it.acao)}">${esc(IV_ACAO[it.acao]||it.acao)}</span></td><td>${md(it.texto)}${it.conduta?`<br><b>Conduta:</b> ${md(it.conduta)}`:''}</td></tr>`).join('')}</tbody></table></div>
    <p class="small"><a href="#intervencao-${m.id}--s-interacoes">Abrir a ficha de ${esc(ivNome(m))}</a> · <a href="#interacoes" data-ivitx="proc-${m.id}">Cruzar com uma prescrição no verificador de interações</a></p></div>`;
}
function ivPreparoCorpo(sel){
  const l=IV_PREP(); const k=IVid[sel]&&l.includes(IVid[sel])?sel:store.get('iv_prep',(l[0]||{}).id); const m=IVid[k];
  return {m,html:`<div class="swap"><label>Procedimento<select id="iv-prep">${l.map(x=>`<option value="${x.id}" ${x.id===k?'selected':''}>${esc(x.nome)}</option>`).join('')}</select></label></div><div id="iv-prep-out">${m?ivPreparoHTML(m):''}</div>`};
}
function ivPreparoLiga(root){
  const s=root.querySelector('#iv-prep'); if(!s) return;
  s.onchange=()=>{ store.set('iv_prep',s.value); root.querySelector('#iv-prep-out').innerHTML=ivPreparoHTML(IVid[s.value]); };
  root.addEventListener('click',e=>{ const ix=e.target.closest('[data-ivitx]'); if(ix&&!S.itx.includes(ix.dataset.ivitx)){ S.itx.push(ix.dataset.ivitx); saveSets(); } });
}
function ivRenderPreparo(extra){
  const M=document.getElementById('main'); const c=ivPreparoCorpo(extra);
  M.innerHTML=`<div class="page-h"><h1>Preparo de medicação para procedimento</h1><p>O que manter, reduzir ou suspender antes e durante cada intervenção. A tabela é gerada a partir da seção de interações de cada ficha.</p></div>${ivNav('preparo')}${c.html}`;
  ivPreparoLiga(M);
  document.title='Preparo de medicação · Psiquiatria intervencionista · Guia de Psicofármacos';
}
/* aba “Preparo para procedimento” dentro do Guia de trocas */
function ivTrocasTab(M,tabs){
  const c=ivPreparoCorpo();
  M.innerHTML=`<div class="page-h"><h1>Guia de trocas</h1><p>Ajuste de psicofármacos antes e durante procedimentos: o que manter, reduzir ou suspender em cada intervenção.</p></div>
    <div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" aria-selected="${k==='procedimento'}" data-t="${k}">${l}</button>`).join('')}</div>${c.html}`;
  M.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ trTab=b.dataset.t; store.set('trtab',trTab); renderTrocas(); });
  ivPreparoLiga(M);
}

/* ---------- GALERIA DE FIGURAS (revisão visual) ---------- */
function ivRenderFiguras(){
  const M=document.getElementById('main');
  const usadas=new Set();
  const blocos=IVM.map(m=>{ const fs=arr(m.figuras); fs.forEach(f=>usadas.add(f.id)); return fs.length?`<section class="iv-grupo"><h2 class="sec"><a href="#intervencao-${m.id}">${esc(m.nome)}</a></h2>${fs.map(f=>`<div class="iv-gal"><code>${esc(f.id)}</code>${ivFig(f.id,f.legenda,f.fonte)}</div>`).join('')}</section>`:''; }).join('');
  const dec=IV_DEC.filter(d=>d.figura).map(d=>{ usadas.add(d.figura); return `<div class="iv-gal"><code>${esc(d.figura)}</code>${ivFig(d.figura,d.figura_legenda,d.figura_fonte)}</div>`; }).join('');
  const com=arr(IVD.compartilhados).filter(c=>c.figura).map(c=>{ usadas.add(c.figura); return `<div class="iv-gal"><code>${esc(c.figura)}</code>${ivFig(c.figura,c.figura_legenda,c.figura_fonte)}</div>`; }).join('');
  const soltas=Object.keys(IVFIG).filter(id=>!usadas.has(id));
  M.innerHTML=`<div class="page-h"><h1>Biblioteca de figuras</h1><p>${Object.keys(IVFIG).length} figuras vetoriais da seção de Psiquiatria intervencionista.</p></div>${ivNav('')}${blocos}${dec||com?`<section class="iv-grupo"><h2 class="sec">Fluxogramas e blocos comuns</h2>${dec}${com}</section>`:''}${soltas.length?`<section class="iv-grupo"><h2 class="sec">Sem uso em fichas</h2>${soltas.map(id=>`<div class="iv-gal"><code>${esc(id)}</code>${ivFig(id,id)}</div>`).join('')}</section>`:''}`;
  document.title='Figuras · Psiquiatria intervencionista';
}

/* ---------- PONTOS DE INTEGRAÇÃO COM O RESTO DO GUIA ---------- */
/* página de uma condição */
const ivTemCond = g => IVM.some(m=>arr(m.indicacoes).some(i=>i.condicao===g)) || IV_DEC.some(d=>d.condicao===g);
function ivCondSecao(g){
  const ms=IVM.map(m=>({m,ind:arr(m.indicacoes).filter(i=>i.condicao===g)})).filter(x=>x.ind.length);
  const best=x=>x.ind.slice().sort((a,b)=>(PAPEL_ORD.indexOf(a.papel)-PAPEL_ORD.indexOf(b.papel))||(EV_ORD.indexOf(a.evidencia)-EV_ORD.indexOf(b.evidencia)))[0];
  ms.sort((a,b)=>{ const x=best(a),y=best(b); return (PAPEL_ORD.indexOf(x.papel)-PAPEL_ORD.indexOf(y.papel))||(EV_ORD.indexOf(x.evidencia)-EV_ORD.indexOf(y.evidencia)); });
  const d=IV_DEC.find(x=>x.condicao===g);
  return `${ms.length?`<div class="ps-hits ps-condl">${ms.map(x=>{ const i=best(x); return `<a class="ps-hit" href="#intervencao-${x.m.id}"><b>${esc(x.m.nome)}</b><span class="small muted">${esc(PAPEL_T[i.papel])}${i.populacao?' · '+esc(i.populacao):''} · ${esc((IV_SIT[x.m.situacao]||{}).curto||'')}</span>${psEv(i.evidencia)}</a>`; }).join('')}</div>`:''}
   ${d?`<h3>Quando considerar uma intervenção</h3>${ivDecHTML(d,{semTitulo:true})}`:''}
   <p class="small"><a href="#intervencoes">Ver todas as intervenções</a></p>`;
}
/* ficha de um fármaco: o que fazer com ele em cada procedimento */
function ivFichaSecao(f){
  if(f.clinico) return '';
  const hits=[]; IVM.forEach(m=>arr(m.interacoes).forEach(it=>{ if(ivAlvoMatch(f,it)) hits.push({m,it}); }));
  const propria=IVM.filter(m=>arr(m.farmacos_ficha).includes(f.id)||arr(m.farmacos_ficha).includes(f.ficha_ligada));
  if(!hits.length&&!propria.length) return '';
  return `<h3>Em procedimentos (psiquiatria intervencionista)</h3>${propria.length?`<p class="small">Este fármaco é usado como intervenção: ${propria.map(m=>`<a href="#intervencao-${m.id}">${esc(m.nome)}</a>`).join(' · ')}.</p>`:''}
   ${hits.length?`<div class="scroll-x"><table class="itable iv-itx"><thead><tr><th>Procedimento</th><th>Conduta</th><th>Por quê e como</th></tr></thead><tbody>${hits.map(({m,it})=>`<tr><td><a href="#intervencao-${m.id}--s-interacoes"><b>${esc(ivNome(m))}</b></a></td><td><span class="iv-acao a-${esc(it.acao)}">${esc(IV_ACAO[it.acao]||it.acao)}</span></td><td>${md(it.texto)}${it.conduta?`<br><b>Conduta:</b> ${md(it.conduta)}`:''}</td></tr>`).join('')}</tbody></table></div>`:''}`;
}
function ivFavoritos(){
  const l=IVM.filter(m=>ivIsFav(m.id)); if(!l.length) return '';
  return `<h2 class="sec">Intervenções favoritas</h2><div class="ps-hits">${l.map(m=>`<a class="ps-hit" href="#intervencao-${m.id}"><b>${esc(m.nome)}</b><span class="small muted">${esc(ivGrp(m))}</span></a>`).join('')}</div>`;
}
/* verificador de interações: procedimentos como itens selecionáveis */
IV_PREP().forEach(m=>{ const p={id:'proc-'+m.id,nome:ivNome(m)+' (procedimento)',grupo:'Procedimento',clinico:true,procedimento:true,classe:'_clinico',perfil:{},marcadores:[],sinonimos:[m.nome].concat(arr(m.siglas),arr(m.sinonimos)),farmacocinetica:{cyp:{}},cyp:{},_m:m}; CLIN.push(p); byAny[p.id]=p; });
function ivInterPar(a,b){
  if(a.procedimento&&b.procedimento) return [];
  const p=a.procedimento?a:b, f=a.procedimento?b:a, m=p._m;
  return arr(m.interacoes).filter(it=>ivAlvoMatch(f,it)).map(it=>({g:it.gravidade||IV_ACAO_G[it.acao]||'leve',t:(IV_ACAO[it.acao]||it.acao)+' na '+ivNome(m)+': '+it.rotulo,m:it.texto,c:it.conduta||it.texto,orig:'Procedimento',canal:'Procedimento'}));
}



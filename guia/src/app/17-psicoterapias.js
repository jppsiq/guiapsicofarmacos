/* ===================================================================
   PSICOTERAPIAS: aba nova do Guia. Os dados vêm de dados/psicoterapias/*.json.
   Este arquivo é inserido pelo build dentro da aplicação (mesmo escopo de app.js).
   =================================================================== */
const PSI = D.psicoterapias || {indice:{},modulos:[],decisao:null};
const PSX = PSI.indice || {};
const PSM = arr(PSI.modulos);
const PSMid = Object.fromEntries(PSM.map(m=>[m.id,m]));
const PS_FAM = Object.fromEntries(arr(PSX.familias).map(f=>[f.id,f]));
const PS_FMT = Object.fromEntries(arr(PSX.formatos).map(f=>[f.id,f.nome]));
const PS_SUS = PSX.sus || {};
const PS_TIPO = PSX.tipos_combinacao || {};
const PS_FILTROS = arr(PSX.filtros_indicacao);
const PS_PUB = {paciente:'Para o paciente',familia:'Para a família',clinico:'Para o profissional'};
const PS_ORIGEM = {original:'Material original do Guia','adaptacao':'Adaptação','dominio-publico':'Domínio público','uso-livre':'Uso livre'};
const EV_ORD = ['A','B','C','D'];
const PS_REFT = {diretriz:'Diretriz',metanalise:'Meta-análise',revisao:'Revisão',ensaio:'Ensaio clínico',manual:'Manual',artigo:'Artigo',normativa:'Norma',livro:'Livro'};
const PS_ST = {q:'',ind:'',fmt:'',ev:'',fam:'',fav:false};
S.pcmp = store.get('pcmp',[]).filter(id=>PSMid[id]);
const psSaveCmp = () => store.set('pcmp',S.pcmp);
const psIsFav = id => S.fav.has('psi:'+id);
function psToggleFav(id){ const k='psi:'+id; if(S.fav.has(k)) S.fav.delete(k); else S.fav.add(k); saveSets(); toast(S.fav.has(k)?'Abordagem adicionada aos favoritos':'Removida dos favoritos'); }
const psBest = m => { const l=arr(m.indicacoes).filter(i=>i.papel!=='X').map(i=>i.evidencia).sort(); return l[0]||'D'; };
const psMats = m => arr(m.materiais).filter(x=>x.modelo==='folha');
const psEv = e => `<span class="ub ev e${e}" title="${esc(EVID_D[e])}">${esc(EVID_T[e])}</span>`;
const psPapel = p => `<span class="ub pp p${p}">${esc(PAPEL_T[p])}</span>`;
const psFmtChips = l => arr(l).map(f=>`<span class="chip">${esc(PS_FMT[f]||f)}</span>`).join('');
const psSusBadge = m => { const k=(m.comparador||{}).sus; return k?`<span class="badge ${k==='amplo'?'ok':k==='parcial'?'':'warn'}" title="${esc(PS_SUS[k]||'')}">SUS: ${esc({amplo:'amplo',parcial:'parcial',raro:'pouco disponível'}[k]||k)}</span>`:''; };
const psSlug = s => norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
IC.psi = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5.5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>';
I.print = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/></svg>';
I.dl = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12M7 11l5 5 5-5M5 20h14"/></svg>';
I.book = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/></svg>';
/* índice de busca (texto normalizado) */
PSM.forEach(m=>{
  m._busca = norm([m.nome,arr(m.siglas).join(' '),arr(m.sinonimos).join(' '),arr(m.indicacoes).map(i=>i.condicao+' '+i.populacao).join(' '),arr(m.tecnicas).map(t=>t.nome+' '+arr(t.tambem_chamada).join(' ')).join(' '),arr(m.materiais).map(x=>(x.titulo||x.nome)+' '+arr(x.sinonimos).join(' ')).join(' '),(PS_FAM[m.familia]||{}).nome,Object.values(m.resumo||{}).join(' ')].join(' '));
});
const PS_NTEC = PSM.reduce((s,m)=>s+arr(m.tecnicas).length,0);
const PS_NMAT = PSM.reduce((s,m)=>s+psMats(m).length,0);
const psCondLink = c => (typeof COND!=='undefined'&&COND[c]) ? `#condicao-${slugCond(c)}` : '';
const psCondA = c => psCondLink(c) ? `<a href="${psCondLink(c)}">${esc(c)}</a>` : `<b>${esc(c)}</b>`;

/* busca global: abordagens, técnicas e materiais */
function psBuscar(q){
  const nq=norm(q).trim(); if(nq.length<2||!PSM.length) return {mods:[],tecs:[],mats:[]};
  const terms=nq.split(/\s+/); const all=(t)=>terms.every(w=>t.includes(w));
  const mods=[],tecs=[],mats=[];
  PSM.forEach(m=>{
    const nome=norm(m.nome+' '+arr(m.siglas).join(' ')+' '+arr(m.sinonimos).join(' '));
    const cond=norm(arr(m.indicacoes).map(i=>i.condicao).join(' '));
    if(all(nome)) mods.push({m,s:100+(nome.startsWith(nq)?20:0)}); else if(all(cond)) mods.push({m,s:50}); else if(all(m._busca)) mods.push({m,s:20});
    arr(m.tecnicas).forEach(t=>{ if(all(norm(t.nome+' '+arr(t.tambem_chamada).join(' ')))) tecs.push({m,t}); });
    psMats(m).concat(arr(m.materiais).filter(x=>x.modelo!=='folha')).forEach(x=>{ if(all(norm((x.titulo||x.nome)+' '+arr(x.sinonimos).join(' ')+' '+(x.subtitulo||'')))) mats.push({m,x}); });
  });
  mods.sort((a,b)=>b.s-a.s);
  return {mods,tecs,mats};
}
function psSugestao(q){
  const r=psBuscar(q); const n=r.mods.length+r.tecs.length+r.mats.length; if(!n) return '';
  const lk=(h,t,s)=>`<a class="ps-hit" href="${h}"><b>${esc(t)}</b>${s?`<span class="small muted">${esc(s)}</span>`:''}</a>`;
  return `<section class="panel ps-sug" aria-label="Resultados em Psicoterapias"><div class="ps-sug-h"><b>${IC.psi} Psicoterapias</b><span class="small muted">${n} ${n===1?'resultado':'resultados'}</span><a class="small" href="#psicoterapias" data-psq="${esc(q)}">Abrir a aba</a></div>
    ${r.mods.length?`<div class="ps-sug-g"><span class="eyebrow">Abordagens</span><div class="ps-hits">${r.mods.slice(0,8).map(({m})=>lk('#psicoterapia-'+m.id,m.nome,'Evidência '+psBest(m))).join('')}</div></div>`:''}
    ${r.tecs.length?`<div class="ps-sug-g"><span class="eyebrow">Técnicas</span><div class="ps-hits">${r.tecs.slice(0,8).map(({m,t})=>lk('#psicoterapia-'+m.id+'--t-'+t.id,t.nome,m.siglas[0]||m.nome)).join('')}</div></div>`:''}
    ${r.mats.length?`<div class="ps-sug-g"><span class="eyebrow">Materiais para imprimir</span><div class="ps-hits">${r.mats.slice(0,8).map(({m,x})=>lk('#material-'+m.id+'--'+x.id,x.titulo||x.nome,m.siglas[0]||m.nome)).join('')}</div></div>`:''}
  </section>`;
}
document.addEventListener('click',e=>{ const a=e.target.closest&&e.target.closest('[data-psq]'); if(a){ PS_ST.q=a.dataset.psq; PS_ST.ind=PS_ST.fmt=PS_ST.ev=PS_ST.fam=''; PS_ST.fav=false; } });

/* navegação interna da aba */
function psNav(a){
  const t=[['','Abordagens'],['decisao','Qual indicar?'],['comparar','Comparar'+(S.pcmp.length?` (${S.pcmp.length})`:'')],['farmacos','Com psicofármacos'],['materiais','Materiais para imprimir']];
  return `<nav class="ps-sub noprint" aria-label="Seções de Psicoterapias">${t.map(([k,l])=>`<a href="#psicoterapias${k?'-'+k:''}" ${(a||'')===k?'aria-current="page"':''}>${l}</a>`).join('')}</nav>`;
}

/* ---------- PÁGINA INICIAL DA ABA ---------- */
function psFiltrar(){
  const terms=norm(PS_ST.q).trim().split(/\s+/).filter(Boolean);
  const conds=PS_ST.ind?new Set((PS_FILTROS.find(x=>x.id===PS_ST.ind)||{condicoes:[]}).condicoes):null;
  const emax=PS_ST.ev?EV_ORD.indexOf(PS_ST.ev):3;
  let rs=PSM.filter(m=>{
    if(PS_ST.fam&&m.familia!==PS_ST.fam) return false;
    if(PS_ST.fmt&&!(arr((m.comparador||{}).formatos).includes(PS_ST.fmt)||arr(m.indicacoes).some(i=>arr(i.formatos).includes(PS_ST.fmt)))) return false;
    if(PS_ST.fav&&!psIsFav(m.id)) return false;
    const ind=arr(m.indicacoes).filter(i=>i.papel!=='X'&&(!conds||conds.has(i.condicao)));
    if(conds&&!ind.length) return false;
    if(PS_ST.ev&&!ind.some(i=>EV_ORD.indexOf(i.evidencia)<=emax)) return false;
    if(terms.length&&!terms.every(w=>m._busca.includes(w))) return false;
    return true;
  });
  if(conds){ const sc=m=>Math.min(...arr(m.indicacoes).filter(i=>conds.has(i.condicao)&&i.papel!=='X').map(i=>EV_ORD.indexOf(i.evidencia)*10+PAPEL_ORD.indexOf(i.papel))); rs=rs.slice().sort((a,b)=>sc(a)-sc(b)); }
  return rs;
}
function psCard(m){
  const conds=PS_ST.ind?new Set((PS_FILTROS.find(x=>x.id===PS_ST.ind)||{condicoes:[]}).condicoes):null;
  let ind=arr(m.indicacoes).filter(i=>i.papel!=='X'); if(conds) ind=ind.filter(i=>conds.has(i.condicao)).concat(ind.filter(i=>!conds.has(i.condicao)));
  const vistos=new Set(); const top=ind.filter(i=>{ if(vistos.has(i.condicao)) return false; vistos.add(i.condicao); return true; }).slice(0,4);
  const fav=psIsFav(m.id), cmp=S.pcmp.includes(m.id);
  return `<article class="ps-card"><a class="ps-card-a" href="#psicoterapia-${m.id}">
    <span class="ps-fam">${esc((PS_FAM[m.familia]||{}).nome||'')}</span>
    <h3>${esc(m.nome)}</h3>
    <p>${esc((m.resumo||{}).o_que_e||'')}</p>
    <ul class="ps-ind">${top.map(i=>`<li><span>${esc(i.condicao)}</span>${psEv(i.evidencia)}</li>`).join('')}</ul>
    <div class="ps-meta">${psFmtChips((m.comparador||{}).formatos)}</div>
    <div class="ps-cnt small muted">${arr(m.tecnicas).length} técnicas · ${psMats(m).length} materiais para imprimir</div></a>
    <div class="ps-card-act noprint"><button type="button" class="iconbtn ps-fav ${fav?'on':''}" data-fav="${m.id}" aria-pressed="${fav}" aria-label="${fav?'Remover dos favoritos':'Favoritar'} ${esc(m.nome)}" title="${fav?'Remover dos favoritos':'Favoritar'}">${fav?I.star:I.staro}</button><button type="button" class="iconbtn ps-cmpb ${cmp?'on':''}" data-cmp="${m.id}" aria-pressed="${cmp}" aria-label="${cmp?'Remover da comparação':'Comparar'} ${esc(m.nome)}" title="${cmp?'Remover da comparação':'Adicionar ao comparador (até 3)'}">${I.cols}</button></div></article>`;
}
function renderPsicoterapias(arg){
  const [sub,extra]=String(arg||'').split('--');
  if(sub==='decisao') return psRenderDecisao(extra);
  if(sub==='comparar') return psRenderComparar();
  if(sub==='farmacos') return psRenderFarmacos(extra);
  if(sub==='materiais') return psRenderMateriais();
  const M=document.getElementById('main');
  const cnt=id=>{ const f=PS_FILTROS.find(x=>x.id===id); const s=new Set(f.condicoes); return PSM.filter(m=>arr(m.indicacoes).some(i=>i.papel!=='X'&&s.has(i.condicao))).length; };
  const inds=PS_FILTROS.filter(f=>cnt(f.id)>0);
  const chip=(k,v,l,on)=>`<button type="button" class="fchip ${on?'on':''}" data-f="${k}" data-v="${esc(v)}" aria-pressed="${!!on}">${l}</button>`;
  M.innerHTML=`<div class="page-h"><h1>Psicoterapias</h1><p>${PSM.length} ${PSM.length===1?'abordagem':'abordagens'}, ${PS_NTEC} técnicas descritas passo a passo e ${PS_NMAT} materiais para imprimir. Cada módulo responde: o que é, para quem serve, como se aplica e o que entregar ao paciente.</p></div>
   ${psNav('')}
   <div class="ps-filtros noprint">
    <div class="cfiltro"><input id="ps-q" type="search" placeholder="Buscar abordagem, técnica, material ou condição (ex.: exposição, DBT, diário do sono)" autocomplete="off" aria-label="Buscar em Psicoterapias" value="${esc(PS_ST.q)}"></div>
    <details class="ps-fdet" ${window.innerWidth>700||PS_ST.ind||PS_ST.fmt||PS_ST.ev||PS_ST.fam||PS_ST.fav?'open':''}><summary>Filtros${(PS_ST.ind?1:0)+(PS_ST.fmt?1:0)+(PS_ST.ev?1:0)+(PS_ST.fam?1:0)+(PS_ST.fav?1:0)?` (${(PS_ST.ind?1:0)+(PS_ST.fmt?1:0)+(PS_ST.ev?1:0)+(PS_ST.fam?1:0)+(PS_ST.fav?1:0)} ativos)`:''}</summary>
    <div class="fbar" role="group" aria-label="Indicação clínica"><span class="small muted">Indicação:</span>${chip('ind','','Todas',!PS_ST.ind)}${inds.map(f=>chip('ind',f.id,`${esc(f.nome)} <span class="muted">${cnt(f.id)}</span>`,PS_ST.ind===f.id)).join('')}</div>
    <div class="fbar" role="group" aria-label="Formato"><span class="small muted">Formato:</span>${chip('fmt','','Todos',!PS_ST.fmt)}${arr(PSX.formatos).map(f=>chip('fmt',f.id,esc(f.nome),PS_ST.fmt===f.id)).join('')}</div>
    <div class="fbar" role="group" aria-label="Nível de evidência"><span class="small muted">Evidência:</span>${chip('ev','','Qualquer',!PS_ST.ev)}${chip('ev','A','Alta (A)',PS_ST.ev==='A')}${chip('ev','B','Moderada ou melhor (A, B)',PS_ST.ev==='B')}${chip('ev','C','Baixa ou melhor (A a C)',PS_ST.ev==='C')}</div>
    <div class="fbar"><span class="small muted">Família:</span><select id="ps-fam" aria-label="Família de abordagens"><option value="">Todas</option>${arr(PSX.familias).map(f=>`<option value="${f.id}" ${PS_ST.fam===f.id?'selected':''}>${esc(f.nome)}</option>`).join('')}</select>${chip('fav','1','Só favoritos',PS_ST.fav)}<button type="button" class="fchip limpa" id="ps-limpa">Limpar filtros</button><span class="small muted" id="ps-n" aria-live="polite"></span></div>
    </details>
    <details class="como"><summary>Como ler os níveis de evidência</summary><p>${Object.entries(EVID_T).map(([k,v])=>`<b>${k}</b>: ${esc(v)} (${esc(EVID_D[k])})`).join('. ')}. O nível vale para cada indicação e população, e não para a abordagem inteira. O filtro considera a indicação escolhida.</p></details>
   </div>
   <div id="ps-out"></div>`;
  const out=document.getElementById('ps-out');
  const pintar=()=>{ const rs=psFiltrar(); out.innerHTML=rs.length?`<div class="ps-cards">${rs.map(psCard).join('')}</div>`:'<div class="panel empty">Nenhuma abordagem encontrada com esses filtros. Remova um filtro ou tente outro termo.</div>'; document.getElementById('ps-n').textContent=`${rs.length} ${rs.length===1?'abordagem':'abordagens'}`; };
  pintar();
  document.getElementById('ps-q').addEventListener('input',e=>{ PS_ST.q=e.target.value; pintar(); });
  document.getElementById('ps-fam').onchange=e=>{ PS_ST.fam=e.target.value; pintar(); };
  M.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{ const k=b.dataset.f,v=b.dataset.v; if(k==='fav') PS_ST.fav=!PS_ST.fav; else PS_ST[k]=v; M.querySelectorAll(`[data-f="${k}"]`).forEach(x=>{ const on=k==='fav'?PS_ST.fav:(x.dataset.v===PS_ST[k]); x.classList.toggle('on',on); x.setAttribute('aria-pressed',String(on)); }); pintar(); });
  document.getElementById('ps-limpa').onclick=()=>{ PS_ST.q='';PS_ST.ind=PS_ST.fmt=PS_ST.ev=PS_ST.fam='';PS_ST.fav=false; renderPsicoterapias(''); };
  out.addEventListener('click',e=>{
    const f=e.target.closest('[data-fav]'); if(f){ e.preventDefault(); psToggleFav(f.dataset.fav); pintar(); return; }
    const c=e.target.closest('[data-cmp]'); if(c){ e.preventDefault(); psToggleCmp(c.dataset.cmp); pintar(); }
  });
  document.title='Psicoterapias · Guia de Psicofármacos';
}
function psToggleCmp(id){
  if(S.pcmp.includes(id)){ S.pcmp=S.pcmp.filter(x=>x!==id); toast('Removida do comparador'); }
  else { if(S.pcmp.length>=3){ S.pcmp.shift(); toast('Comparador com até 3 abordagens: a mais antiga saiu'); } else toast('Adicionada ao comparador'); S.pcmp.push(id); }
  psSaveCmp();
}

/* ---------- PÁGINA DE UMA ABORDAGEM ---------- */
const PS_SEC=[['visao','Visão geral e fundamentos'],['indicacoes','Indicações, contraindicações e evidência'],['formato','Formato e estrutura'],['roteiro','Roteiro sessão a sessão'],['tecnicas','Técnicas principais'],['frases','Perguntas e frases-chave'],['consulta','Como aplicar na consulta de 15 a 30 minutos'],['medidas','Escalas e medidas'],['dificuldades','Dificuldades, resistência e erros comuns'],['farmaco','Interação com o tratamento farmacológico'],['formacao','Formação e onde encontrar terapeutas'],['materiais','Materiais para imprimir'],['referencias','Referências']];
const PS_ORDEM_CONSULTA=['consulta','tecnicas','frases','materiais','indicacoes','farmaco','medidas','roteiro','formato','dificuldades','visao','formacao','referencias'];
const psOrdem=()=>{ if(store.get('fmodo','consulta')==='estudo') return PS_SEC; const o=Object.fromEntries(PS_SEC); return PS_ORDEM_CONSULTA.map(id=>[id,o[id]]); };
const psP = s => String(s||'').split(/\n\n+/).filter(Boolean).map(t=>`<p>${md(t)}</p>`).join('');
const psRefs = (m,ids) => arr(ids).map(id=>{ const k=arr(m.referencias).findIndex(r=>r.id===id); return k<0?'':`<a class="ps-rf" href="#psicoterapia-${m.id}--r-${id}" data-ref="${id}" title="${esc(String(m.referencias[k].ref).slice(0,150))}">[${k+1}]</a>`; }).join('');
const psSigla = m => (arr(m.siglas)[0]||m.nome);
function psComboHTML(c,m,opt){
  opt=opt||{};
  const fl=arr(c.farmacos).filter(id=>byId[id]).map(id=>`<a class="chip" href="#ficha-${id}">${esc(byId[id].nome)}</a>`).join('');
  const cl=arr(c.classes).filter(id=>CL[id]).map(id=>`<a class="chip cls" style="--cc:${clsColor(id)}" href="#classe-${id}"><span class="dot"></span>${esc(clsName(id))}</a>`).join('');
  return `<div class="ps-combo t-${esc(c.tipo)}"><div class="ps-combo-h"><span class="ps-tipo">${esc(PS_TIPO[c.tipo]||c.tipo)}</span>${opt.semMod?'':`<a class="ps-combo-m" href="#psicoterapia-${m.id}">${esc(psSigla(m))}</a>`}${opt.semCond?'':`<span class="small">${psCondA(c.condicao)}</span>`}</div><h4>${esc(c.titulo)}</h4><p>${md(c.texto)}</p>${(fl||cl)?`<div class="ps-meta">${fl}${cl}</div>`:''}</div>`;
}
function psMatCard(m,x){
  const ext=x.modelo==='indicacao-externa';
  if(ext){
    return `<div class="ps-mat ext"><div class="ps-mat-h"><a class="ps-mat-t" href="#material-${m.id}--${x.id}">${esc(x.nome||x.titulo)}</a><span class="badge">Instrumento com direitos autorais</span></div>
      <p class="small">${md(x.onde_obter)}</p><p class="small muted"><b>Referência:</b> ${esc(x.referencia)}</p>
      <div class="ps-mat-a noprint">${x.escala_id&&(window.ESCALAS_HTML||window.ESCALAS_URL)?`<a class="btn" href="#escalas-${x.escala_id}">${I.lista}Abrir na aba Escalas</a>`:''}<a class="btn" href="#material-${m.id}--${x.id}">Ver indicação</a></div></div>`;
  }
  return `<div class="ps-mat"><div class="ps-mat-h"><a class="ps-mat-t" href="#material-${m.id}--${x.id}">${esc(x.titulo)}</a><span class="badge ${x.origem==='original'?'ok':''}">${esc(PS_ORIGEM[x.origem]||x.origem)}</span><span class="badge">${esc(PS_PUB[x.publico]||x.publico)}</span></div>
    ${x.subtitulo?`<p class="small muted">${esc(x.subtitulo)}</p>`:''}
    <p class="small"><b>Quando entregar:</b> ${md(x.quando_entregar)}</p>
    <div class="ps-mat-a noprint"><button type="button" class="btn" data-mt="print" data-m="${m.id}" data-x="${x.id}">${I.print}Imprimir</button><button type="button" class="btn" data-mt="pdf" data-m="${m.id}" data-x="${x.id}">${I.dl}Baixar PDF</button></div></div>`;
}
const PS_B = {
  visao:m=>{ const v=m.visao_geral;
    return `<h3>De onde vem</h3>${psP(v.origem)}<h3>Como funciona o modelo</h3>${psP(v.modelo)}<h3>Conceitos-chave</h3><dl class="ps-conc">${arr(v.conceitos).map(c=>`<div><dt>${esc(c.termo)}</dt><dd>${md(c.texto)}</dd></div>`).join('')}</dl>`; },
  indicacoes:m=>`<h3>Indicações e nível de evidência por transtorno</h3>
    <div class="ps-indl">${arr(m.indicacoes).map(i=>`<div class="ps-ir ${i.papel==='X'?'x':''}"><div class="ps-ir-h"><b>${psCondA(i.condicao)}</b>${i.populacao?`<span class="small muted">${esc(i.populacao)}</span>`:''}<span class="ps-ir-b">${psEv(i.evidencia)}${psPapel(i.papel)}</span></div><p>${md(i.evidencia_texto)} ${psRefs(m,i.fontes)}</p>${arr(i.formatos).length?`<div class="ps-meta">${psFmtChips(i.formatos)}</div>`:''}</div>`).join('')}</div>
    <details class="como"><summary>Como ler evidência e papel</summary><p>${Object.entries(EVID_T).map(([k,v])=>`<b>${k}</b>: ${esc(v)} (${esc(EVID_D[k])})`).join('. ')}. O nível vale para cada transtorno e população. O papel diz onde a abordagem entra na conduta: ${Object.entries(PAPEL_T).map(([k,v])=>esc(v.toLowerCase())).join(', ')}.</p></details>
    ${arr(m.contraindicacoes).length?`<div class="callout"><h3>Contraindicações e precauções</h3>${lista(m.contraindicacoes)}</div>`:''}
    ${arr(m.encaminhar).length?`<h3>Quando encaminhar ou investigar antes</h3>${lista(m.encaminhar)}`:''}`,
  formato:m=>{ const f=m.formato||{};
    return kv([['Número de sessões',f.sessoes],['Duração da sessão',f.duracao],['Frequência',f.frequencia]])+(arr(f.modalidades).length?`<h3>Modalidades</h3>${lista(f.modalidades)}`:'')+
    `<h3>Fases do tratamento</h3><ol class="ps-fases">${arr(f.fases).map(x=>`<li><div class="ps-fh"><b>${esc(x.nome)}</b>${x.sessoes?`<span class="chip">${esc(x.sessoes)}</span>`:''}</div><p>${md(x.objetivo)}</p></li>`).join('')}</ol>`; },
  roteiro:m=>`<p class="small muted">Esqueleto de um tratamento típico. Cada etapa traz o objetivo, o que fazer, a tarefa de casa e os links para as técnicas e os materiais.</p>
    <div class="ps-etapas">${arr(m.roteiro).map((r,k)=>`<details class="ps-etapa" ${k===0?'open':''}><summary><span class="ps-en">${k+1}</span><span><b>${esc(r.etapa)}</b><small>${esc(r.objetivo)}</small></span></summary><div class="ps-eb">${arr(r.conteudo).length?`<h4>O que fazer</h4>${lista(r.conteudo)}`:''}${r.tarefa?`<p class="ps-tarefa"><b>Tarefa de casa:</b> ${md(r.tarefa)}</p>`:''}
      ${arr(r.tecnicas).length||arr(r.materiais).length?`<div class="ps-links">${arr(r.tecnicas).map(id=>{ const t=arr(m.tecnicas).find(x=>x.id===id); return t?`<a class="chip ps-lk" href="#psicoterapia-${m.id}--t-${id}">Técnica: ${esc(t.nome)}</a>`:''; }).join('')}${arr(r.materiais).map(id=>{ const x=arr(m.materiais).find(y=>y.id===id); return x?`<a class="chip ps-lk" href="#material-${m.id}--${id}">${I.book}${esc(x.titulo||x.nome)}</a>`:''; }).join('')}</div>`:''}</div></details>`).join('')}</div>`,
  tecnicas:m=>`<div class="ps-tbar noprint"><span class="small muted">${arr(m.tecnicas).length} técnicas, cada uma com o que é, quando usar, passo a passo e exemplo de fala.</span><button type="button" class="fchip limpa" data-tabre="1">Expandir todas</button><button type="button" class="fchip limpa" data-tabre="0">Recolher todas</button></div>
    <div class="ps-tecs">${arr(m.tecnicas).map((t,k)=>`<details class="ps-tec" id="t-${t.id}"><summary><span class="ps-en">${k+1}</span><span><b>${esc(t.nome)}</b>${arr(t.tambem_chamada).length?`<small>Também chamada: ${esc(arr(t.tambem_chamada).join('; '))}</small>`:''}</span></summary>
      <div class="ps-tb"><h4>O que é</h4>${psP(t.o_que_e)}<h4>Quando usar</h4>${psP(t.quando_usar)}<h4>Passo a passo</h4><ol class="ps-passos">${arr(t.passos).map(p=>`<li>${md(p)}</li>`).join('')}</ol>
      <h4>Exemplo de fala</h4><div class="ps-fala">${arr(t.exemplo_fala).map(f=>`<div class="ps-f ${/pacien|famil|cuidador|filh|casal|mae|mãe|pai/i.test(f.quem)?'p':'t'}"><span>${esc(String(f.quem||'').charAt(0).toUpperCase()+String(f.quem||'').slice(1))}</span><p>${md(f.texto)}</p></div>`).join('')}</div>
      ${arr(t.cuidados).length?`<h4>Cuidados</h4>${lista(t.cuidados)}`:''}
      ${t.versao_curta?`<div class="perola"><b>Na consulta de 15 a 30 minutos:</b> ${md(t.versao_curta)}</div>`:''}
      ${arr(t.materiais).length?`<div class="ps-links">${arr(t.materiais).map(id=>{ const x=arr(m.materiais).find(y=>y.id===id); return x?`<a class="chip ps-lk" href="#material-${m.id}--${id}">${I.book}${esc(x.titulo||x.nome)}</a>`:''; }).join('')}</div>`:''}</div></details>`).join('')}</div>`,
  frases:m=>`<div class="ps-frases">${arr(m.frases_chave).map(g=>`<div class="ps-fg"><h3>${esc(g.momento)}</h3><ul>${arr(g.frases).map(f=>`<li>${md(f)}</li>`).join('')}</ul></div>`).join('')}</div>`,
  consulta:m=>{ const c=m.na_consulta||{};
    return `<div class="perola">${md(c.principio)}</div><h3>Roteiro de uma consulta</h3><ol class="ps-cons">${arr(c.roteiro).map(r=>`<li><span class="ps-tempo">${esc(r.tempo)}</span><div><b>${md(r.acao)}</b>${r.fala?`<p class="ps-fala1">${md(r.fala)}</p>`:''}</div></li>`).join('')}</ol>${arr(c.limites).length?`<h3>Limites do que se faz na consulta breve</h3>${lista(c.limites)}`:''}`; },
  medidas:m=>`<div class="ps-medidas">${arr(m.medidas).map(x=>`<div class="ps-medida"><div class="ps-mat-h"><b>${esc(x.nome)}</b>${x.escala_id&&ESC_NOMES[x.escala_id]&&(window.ESCALAS_HTML||window.ESCALAS_URL)?`<a class="fchip noprint" href="#escalas-${x.escala_id}">Aplicar na aba Escalas</a>`:''}</div><p>${md(x.uso)}</p>${x.referencia?`<p class="small muted"><b>Referência:</b> ${esc(x.referencia)}</p>`:''}${x.onde_obter?`<p class="small muted"><b>Onde obter:</b> ${md(x.onde_obter)}</p>`:''}</div>`).join('')}</div>`,
  dificuldades:m=>{ const d=m.dificuldades||{};
    return (arr(d.resistencias).length?`<h3>Resistências e dificuldades frequentes</h3><div class="kv ps-kv">${arr(d.resistencias).map(r=>`<div>${esc(r.situacao)}</div><div>${md(r.manejo)}</div>`).join('')}</div>`:'')+(arr(d.erros).length?`<h3>Erros comuns</h3>${lista(d.erros)}`:''); },
  farmaco:m=>{ const f=m.farmaco||{}; const cs=arr(f.combinacoes);
    return `${psP(f.interacao)}${cs.length?`<h3>Psicoterapia e psicofármaco: como combinar</h3><div class="ps-combos">${cs.map(c=>psComboHTML(c,m,{semMod:true})).join('')}</div>`:''}<p class="small"><a href="#psicoterapias-farmacos">Ver todas as combinações de psicoterapia com psicofármaco</a></p>`; },
  formacao:m=>{ const f=m.formacao||{};
    return kv([['Como se formar',f.caminho],['Supervisão',f.supervisao],['Regulamentação no Brasil',f.regulamentacao],['Onde encontrar terapeutas',f.onde_encontrar],['Disponibilidade no SUS',f.sus]]); },
  materiais:m=>{ const fl=psMats(m);
    return `<p class="small muted">Folhas para o paciente, em A4, otimizadas para impressão em preto e branco, com espaço real para escrever. Instrumentos com direitos autorais não são reproduzidos: aparecem só com a indicação de onde obtê-los.</p>${fl.length?`<div class="ps-mat-bar noprint"><button type="button" class="btn" data-mt="printall" data-m="${m.id}">${I.print}Imprimir todos (${fl.length})</button><button type="button" class="btn" data-mt="pdfall" data-m="${m.id}">${I.dl}Baixar PDF com todos</button></div>`:''}<div class="ps-mats">${arr(m.materiais).map(x=>psMatCard(m,x)).join('')}</div>`; },
  referencias:m=>`<ol class="ps-refs">${arr(m.referencias).map(r=>`<li id="ref-${r.id}"><span class="badge">${esc(PS_REFT[r.tipo]||r.tipo)}</span> ${esc(r.ref)}</li>`).join('')}</ol>`
};
const psTemSec = (m,id) => ({visao:1,indicacoes:1,formato:1,roteiro:arr(m.roteiro).length,tecnicas:arr(m.tecnicas).length,frases:arr(m.frases_chave).length,consulta:m.na_consulta,medidas:arr(m.medidas).length,dificuldades:m.dificuldades,farmaco:m.farmaco,formacao:m.formacao,materiais:arr(m.materiais).length,referencias:arr(m.referencias).length})[id];

const psCurto=(t,n)=>{ t=String(t||''); if(t.length<=n) return t; const c=t.slice(0,n); const k=Math.max(c.lastIndexOf('. '),c.lastIndexOf('; ')); if(k>n*.55) return c.slice(0,k+1); const sp=c.lastIndexOf(' '); return c.slice(0,sp>0?sp:n).replace(/[,;:]$/,'')+'...'; };
function psCartaoHTML(m){
  const L=(t,l,n,max)=>arr(l).length?`<div class="ct-b"><h3>${t}</h3><ul>${arr(l).slice(0,n||6).map(x=>`<li>${md(max?psCurto(x,max):x)}</li>`).join('')}</ul></div>`:'';
  const r=m.resumo||{}, c=m.comparador||{};
  const vis=new Set(); const ind=[]; arr(m.indicacoes).filter(i=>i.papel!=='X').forEach(i=>{ if(vis.has(i.condicao)) return; vis.add(i.condicao); ind.push(`**${i.condicao}**: ${EVID_T[i.evidencia].toLowerCase()}, ${PAPEL_T[i.papel].toLowerCase()}`); });
  const dl=[['Sessões',c.n_sessoes],['Duração',c.duracao_sessao],['Frequência',c.frequencia],['Formatos',arr(c.formatos).map(f=>PS_FMT[f]||f).join(', ')],['Tarefa de casa',c.tarefa_de_casa?'Sim':'Não'],['SUS',PS_SUS[c.sus]]].filter(x=>x[1]);
  const com=arr((m.farmaco||{}).combinacoes).slice(0,4).map(x=>`**${PS_TIPO[x.tipo]||x.tipo}:** ${x.titulo}`);
  const cons=arr((m.na_consulta||{}).roteiro).slice(0,6).map(x=>`**${x.tempo}:** ${psCurto(x.acao,150)}`);
  const mats=psMats(m).map(x=>x.titulo);
  return `<div class="cartao"><div class="ct-h"><h1>${esc(m.nome)}</h1><p>${esc((PS_FAM[m.familia]||{}).nome||'')}${arr(m.siglas).length?' · '+esc(arr(m.siglas).join(', ')):''}</p></div>
   <div class="ct-b"><h3>Em resumo</h3><dl class="ct-dl ct-um"><div><dt>O que é</dt><dd>${md(r.o_que_e)}</dd></div><div><dt>Para quem</dt><dd>${md(r.para_quem)}</dd></div><div><dt>Como se aplica</dt><dd>${md(r.como_se_aplica)}</dd></div><div><dt>O que entregar</dt><dd>${md(r.o_que_entregar)}</dd></div></dl></div>
   <div class="ct-b"><h3>Formato</h3><dl class="ct-dl ct-f3">${dl.map(([k,v])=>`<div><dt>${k}</dt><dd>${md(psCurto(v,110))}</dd></div>`).join('')}</dl></div>
   <div class="ct-2">${L('Indicações e evidência',ind,6)}${L('Principais técnicas',arr(m.tecnicas).map(t=>t.nome),8)}</div>
   ${L('Como aplicar na consulta de 15 a 30 minutos',cons,6)}
   ${com.length?L('Com psicofármaco',com,4):''}
   <div class="ct-2">${L('Contraindicações e precauções',m.contraindicacoes,3,170)}${L('Quando encaminhar',m.encaminhar,3,170)}</div>
   ${mats.length?`<div class="ct-b"><h3>Materiais para imprimir (${mats.length})</h3><p>${mats.map(esc).join(' · ')}</p></div>`:''}
   <p class="ct-f">Guia de Psicofármacos · Psicoterapias · ${esc(m.nome)} · Cartão resumido de consulta. ${AVISO_TXT} Revisão dos dados: ${esc(D.meta.revisao||'')}.</p></div>`;
}
/* cartão de 1 página: mede o conteúdo na largura do papel e reduz um pouco se preciso */
function psExportarCartao(m){
  if(psEmFrame()){ toast('Na versão publicada, a impressão é bloqueada. Abra o arquivo offline para exportar em PDF.'); return; }
  const c=document.querySelector('.ps-ficha .cartao'); if(!c) return;
  c.style.zoom=''; c.classList.add('cartao-m'); const h=c.scrollHeight, max=262/25.4*96; c.classList.remove('cartao-m');
  if(h>max) c.style.zoom=String(Math.max(.7,max/h));
  document.body.classList.add('print-card');
  const fim=()=>{ document.body.classList.remove('print-card'); c.style.zoom=''; window.removeEventListener('afterprint',fim); };
  window.addEventListener('afterprint',fim);
  toast('Na janela de impressão, escolha “Salvar como PDF”.');
  setTimeout(()=>window.print(),300);
}

function renderPsicoterapia(arg){
  const [id,sub]=String(arg||'').split('--'); const m=PSMid[id];
  if(m&&m._iv){ location.replace('#intervencao-'+arg); return; }
  if(!m){ toast('Abordagem não encontrada.'); location.replace('#psicoterapias'); return; }
  const M=document.getElementById('main'); const c=m.comparador||{}, r=m.resumo||{};
  const fav=psIsFav(m.id), inC=S.pcmp.includes(m.id), modo=store.get('fmodo','consulta');
  const ord=psOrdem().filter(([k])=>psTemSec(m,k)); const mob=window.innerWidth<=700;
  const mats=psMats(m);
  const rel=PSM.filter(x=>x.familia===m.familia&&x.id!==m.id);
  const secHTML=ord.map(([k,t],i)=>`<details class="fsec" id="s-${k}" ${(!mob||i<2)?'open':''}><summary><h2><span class="num">${String(i+1).padStart(2,'0')}</span>${t}</h2></summary><div class="fbody">${PS_B[k](m)}</div></details>`).join('');
  M.innerHTML=`<div class="ficha ps-ficha">
   <nav class="toc" id="toc" aria-label="Seções da abordagem">${[['resumo','Em resumo']].concat(ord).map(([k,t])=>`<a href="#psicoterapia-${m.id}" data-s="${k}">${t}</a>`).join('')}</nav>
   <article>
    <header class="fhead">
      <div class="fh-id"><div class="tags fh-cls"><a class="chip cls" style="--cc:var(--accent)" href="#psicoterapias"><span class="dot"></span>${esc((PS_FAM[m.familia]||{}).nome||'Psicoterapias')}</a>${psFmtChips(c.formatos)}</div>
        <h1>${esc(m.nome)}</h1>
        ${arr(m.siglas).length||arr(m.sinonimos).length?`<div class="brands">${esc(arr(m.siglas).concat(arr(m.sinonimos)).join(' · '))}</div>`:''}
        <div class="tags">${psEv(psBest(m))}${psSusBadge(m)}<span class="badge">${arr(m.tecnicas).length} técnicas</span><span class="badge">${mats.length} materiais para imprimir</span></div>
      </div>
      <div class="factions noprint">
        <div class="fa-g"><button class="btn ${fav?'on':''}" id="b-fav">${fav?I.star:I.staro}${fav?'Favorita':'Favoritar'}</button>
        <button class="btn ${inC?'on':''}" id="b-cmp">${I.cols}${inC?'No comparador':'Comparar'}</button>
        <a class="btn" href="#psicoterapias-comparar">${I.scale}Abrir comparador${S.pcmp.length?` (${S.pcmp.length})`:''}</a></div>
        <div class="fa-g fa-x"><button class="btn" id="b-card" title="Resumo, técnicas, consulta breve e combinações em uma página">${I.pdf}Cartão (1 pág.)</button>
        <button class="btn" id="b-pdf" title="Página inteira em PDF">${I.pdf}PDF completo</button>${mats.length?`<button class="btn" id="b-mats" title="Todos os materiais para imprimir em um PDF">${I.dl}Materiais (PDF)</button>`:''}</div>
      </div>
    </header>
    <section class="resumo-cl ps-resumo" id="s-resumo"><h2><span class="num">··</span>Em resumo</h2>
      ${psResumo(r)}
      <dl class="ps-dl">${[['Sessões',c.n_sessoes],['Duração',c.duracao_sessao],['Frequência',c.frequencia],['Foco',c.foco],['Tarefa de casa',c.tarefa_de_casa?'Sim':'Não'],['Treino exigido',c.treino_exigido]].filter(x=>x[1]).map(([k,v])=>`<div><dt>${k}</dt><dd>${md(v)}</dd></div>`).join('')}</dl>
      ${arr(c.melhor_para).length||arr(c.limites).length?`<div class="rc-grid" style="margin-top:12px">${arr(c.melhor_para).length?`<div class="rc-b sim"><h3>Melhor para</h3>${lista(c.melhor_para)}</div>`:''}${arr(c.limites).length?`<div class="rc-b nao"><h3>Limites</h3>${lista(c.limites)}</div>`:''}</div>`:''}
    </section>
    <div class="fmodo noprint" role="group" aria-label="Ordem das seções"><span class="small muted">Ordem das seções:</span><button type="button" class="fchip ${modo==='consulta'?'on':''}" data-modo="consulta">Consulta</button><button type="button" class="fchip ${modo==='estudo'?'on':''}" data-modo="estudo">Estudo</button></div>
    ${secHTML}
    ${rel.length?`<div class="noprint ps-rel"><h2 class="itx-h">Outras abordagens da mesma família</h2><div class="ps-hits">${rel.map(x=>`<a class="ps-hit" href="#psicoterapia-${x.id}"><b>${esc(x.nome)}</b><span class="small muted">Evidência ${psBest(x)}</span></a>`).join('')}</div></div>`:''}
    <div class="print-aviso">Guia de Psicofármacos · Psicoterapias · ${esc(m.nome)} · Ferramenta de apoio à decisão clínica; não substitui a formação em psicoterapia, a supervisão, o julgamento clínico nem as diretrizes vigentes. Revisão dos dados: ${esc(D.meta.revisao||'')}.</div>
   </article>${psCartaoHTML(m)}</div>`;
  // ações
  M.querySelectorAll('[data-modo]').forEach(b=>b.onclick=()=>{ store.set('fmodo',b.dataset.modo); renderPsicoterapia(m.id); });
  document.getElementById('b-fav').onclick=()=>{ psToggleFav(m.id); renderPsicoterapia(m.id); };
  document.getElementById('b-cmp').onclick=()=>{ psToggleCmp(m.id); renderPsicoterapia(m.id); };
  document.getElementById('b-pdf').onclick=()=>exportarPDF(m);
  document.getElementById('b-card').onclick=()=>psExportarCartao(m);
  const bm=document.getElementById('b-mats'); if(bm) bm.onclick=()=>psMatAllPDF(m.id);
  M.onclick=e=>{
    const t=e.target.closest('[data-tabre]'); if(t){ M.querySelectorAll('details.ps-tec').forEach(d=>d.open=t.dataset.tabre==='1'); return; }
    const mt=e.target.closest('[data-mt]'); if(mt){ e.preventDefault(); psMatAcao(mt.dataset.mt,mt.dataset.m,mt.dataset.x); return; }
    const rf=e.target.closest('[data-ref]'); if(rf){ e.preventDefault(); const d=document.getElementById('s-referencias'); if(d) d.open=true; const el=document.getElementById('ref-'+rf.dataset.ref); if(el){ irPara(el); el.classList.add('ps-flash'); setTimeout(()=>el.classList.remove('ps-flash'),2200); } }
  };
  // sumário e rolagem
  const toc=document.getElementById('toc');
  toc.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); irPara(document.getElementById('s-'+a.dataset.s), toc); }));
  const secs=[...document.querySelectorAll('.ps-ficha .fsec')];
  const onScroll=()=>{ let cur=secs[0].id; secs.forEach(s=>{ if(s.getBoundingClientRect().top<160) cur=s.id; }); toc.querySelectorAll('a').forEach(a=>{ const on='s-'+a.dataset.s===cur; a.classList.toggle('on',on); if(on&&window.innerWidth<900&&Date.now()-rolando>1000) centraChip(toc,a); }); };
  window.onscroll=onScroll; onScroll();
  document.title=m.nome+' · Psicoterapias · Guia de Psicofármacos';
  // âncoras vindas da rota (técnica, referência, seção)
  if(sub){
    setTimeout(()=>{
      if(sub.startsWith('t-')){ const sc=document.getElementById('s-tecnicas'); if(sc) sc.open=true; const d=document.getElementById(sub); if(d){ d.open=true; irPara(d); } }
      else if(sub.startsWith('r-')){ const sc=document.getElementById('s-referencias'); if(sc) sc.open=true; const el=document.getElementById('ref-'+sub.slice(2)); if(el){ irPara(el); el.classList.add('ps-flash'); } }
      else if(sub.startsWith('s-')){ const d=document.getElementById(sub); if(d) irPara(d); }
    },60);
  }
}
/* impressão: abre técnicas e etapas recolhidas */
window.addEventListener('beforeprint',()=>{ document.querySelectorAll('details.ps-tec,details.ps-etapa,details.ps-g').forEach(d=>{ d.dataset.era=d.open?'1':'0'; d.open=true; }); });
window.addEventListener('afterprint',()=>{ document.querySelectorAll('details.ps-tec,details.ps-etapa,details.ps-g').forEach(d=>{ if(d.dataset.era!==undefined) d.open=d.dataset.era==='1'; }); });

/* ---------- MATERIAIS: telas, impressão e PDF ---------- */
const MT_CACHE=new Map();
const mtLay=(m,x)=>{ const k=m.id+'/'+x.id; if(!MT_CACHE.has(k)) MT_CACHE.set(k,mtLayout(m,x)); return MT_CACHE.get(k); };
const psMat1=(mid,xid)=>{ const m=PSMid[mid]; return {m,x:m?arr(m.materiais).find(y=>y.id===xid):null}; };
const psEmFrame=()=>{ try{ return window.self!==window.top; }catch(e){ return true; } };
function psPrintLay(ls){
  if(psEmFrame()){ toast('A impressão é bloqueada neste modo de exibição. Use Baixar PDF e imprima o arquivo.'); return; }
  let host=document.getElementById('mt-print'); if(!host){ host=document.createElement('div'); host.id='mt-print'; document.body.appendChild(host); }
  host.innerHTML=ls.map(L=>L.pages.map(pg=>`<div class="mt-pp">${mtSVG(pg,{crop:true})}</div>`).join('')).join('');
  document.body.classList.add('print-mat');
  const fim=()=>{ document.body.classList.remove('print-mat'); host.innerHTML=''; window.removeEventListener('afterprint',fim); };
  window.addEventListener('afterprint',fim);
  toast('Na janela de impressão, escolha A4 e escala 100%.');
  setTimeout(()=>window.print(),350);
}
function psBaixarLay(ls,nome,titulo){
  let bytes; try{ bytes=mtPDF(ls,titulo); }catch(e){ toast('Não foi possível gerar o PDF neste navegador.'); return; }
  const blob=new Blob([bytes],{type:'application/pdf'}), url=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=url; a.download=nome+'.pdf'; document.body.appendChild(a); a.click();
  setTimeout(()=>{ a.remove(); URL.revokeObjectURL(url); },4000);
  toast('PDF gerado: '+nome+'.pdf');
}
function psMatAcao(acao,mid,xid){
  const m=PSMid[mid]; if(!m) return;
  if(acao==='print'||acao==='pdf'){
    const x=arr(m.materiais).find(y=>y.id===xid); if(!x||x.modelo!=='folha') return; const L=mtLay(m,x);
    return acao==='print'?psPrintLay([L]):psBaixarLay([L],'guia-'+m.id+'-'+x.id,x.titulo);
  }
  const fl=psMats(m); if(!fl.length) return; const ls=fl.map(x=>mtLay(m,x));
  if(acao==='printall') psPrintLay(ls); else psBaixarLay(ls,'guia-'+m.id+'-materiais','Materiais: '+m.nome);
}
const psMatAllPDF=mid=>psMatAcao('pdfall',mid);

/* conteúdo do material em texto (leitura em tela pequena e leitores de tela) */
function mtTexto(x){
  const L=(l,t)=>`<${t||'ul'}>${arr(l).map(i=>`<li>${md(i)}</li>`).join('')}</${t||'ul'}>`;
  return `${x.subtitulo?`<p>${esc(x.subtitulo)}</p>`:''}${arr(x.campos_cabecalho).length?`<p><b>Campos para preencher:</b> ${esc(arr(x.campos_cabecalho).join(', '))}.</p>`:''}${arr(x.instrucoes).length?`<h4>Como usar</h4>${L(x.instrucoes)}`:''}`+arr(x.blocos).map(b=>{
    const t=b.titulo?`<h4>${esc(b.titulo)}</h4>`:''; const p=b.texto?String(b.texto).split(/\n\n+/).map(s=>`<p>${md(s)}</p>`).join(''):'';
    switch(b.tipo){
      case 'texto': return t+p;
      case 'lista': return t+L(b.itens,b.estilo==='numero'?'ol':'ul');
      case 'passos': return t+p+L(b.itens,'ol');
      case 'tabela': return t+p+`<div class="scroll-x"><table class="itable"><thead><tr>${arr(b.colunas).map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${arr(b.linhas).map(r=>`<tr>${r.map(c=>`<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${b.linhas_vazias?`<p class="small muted">Mais ${b.linhas_vazias} linhas em branco para preencher.</p>`:''}`;
      case 'anotar': return t+p+`<p class="small muted">Espaço para escrever (${b.linhas_vazias||4} linhas).</p>`;
      case 'campos': return t+L(arr(b.itens).map(i=>i.rotulo));
      case 'escala': return t+p+`<p>Escala de ${b.de} a ${b.ate}${b.rotulo_de?` (${esc(b.rotulo_de)}`:''}${b.rotulo_ate?` até ${esc(b.rotulo_ate)})`:b.rotulo_de?')':''}.</p>${arr(b.itens).length?L(b.itens):''}`;
      case 'matriz': return t+p+L(arr(b.quadrantes).map(q=>q.titulo+(q.dica?': '+q.dica:'')));
      case 'colunas': return t+p+L(arr(b.colunas).map(q=>q.titulo+(q.dica?': '+q.dica:'')));
      case 'etapas': return t+p+`<p>Escada com ${b.n||arr(b.itens).length} degraus, do mais difícil ao mais fácil, cada um com espaço para a situação e a nota.</p>`;
      case 'quadro': return `<h4>${esc(b.titulo||'')}</h4>${p}${arr(b.itens).length?L(b.itens):''}`;
      case 'assinaturas': return t+p+`<p>Assinaturas: ${esc(arr(b.itens).join(', ')||'Paciente, Profissional')}.</p>`;
      default: return '';
    }
  }).join('');
}

function renderMaterial(arg){
  const [mid,xid]=String(arg||'').split('--'); const {m,x}=psMat1(mid,xid);
  if(!x){ toast('Material não encontrado.'); location.replace(m?(m._iv?'#intervencao-':'#psicoterapia-')+m.id:'#psicoterapias-materiais'); return; }
  const M=document.getElementById('main'); const ext=x.modelo==='indicacao-externa';
  const outros=arr(m.materiais).filter(y=>y.id!==x.id);
  const outrosHTML=outros.length?`<div class="noprint ps-rel"><h2 class="itx-h">Outros materiais de ${esc(psSigla(m))}</h2><div class="ps-mats">${outros.map(y=>psMatCard(m,y)).join('')}</div></div>`:'';
  const barra=`<div class="ps-mt-barra noprint"><a href="#${m._iv?'intervencao':'psicoterapia'}-${m.id}">← ${esc(m.nome)}</a><a href="#${m._iv?'intervencoes':'psicoterapias'}-materiais">Todos os materiais</a></div>`;
  if(ext){
    M.innerHTML=`${barra}<article class="panel ps-ext"><span class="badge">Instrumento com direitos autorais</span><h1>${esc(x.nome||x.titulo)}</h1>
      <p>O Guia não reproduz este instrumento. Veja onde obtê-lo e como usá-lo.</p>
      ${kv([['Onde obter',x.onde_obter],['Referência',x.referencia],['Por que não está aqui',x.motivo==='direitos autorais'?'O instrumento tem direitos autorais e só pode ser usado conforme as condições de quem os detém.':x.motivo]])}
      ${x.escala_id&&(window.ESCALAS_HTML||window.ESCALAS_URL)?`<p><a class="btn pri" href="#escalas-${x.escala_id}">${I.lista}Abrir na aba Escalas</a></p>`:''}</article>${outrosHTML}`;
    document.title=(x.nome||x.titulo)+' · Psicoterapias';
  } else {
    const L=mtLay(m,x);
    M.innerHTML=`${barra}
     <header class="ps-mt-h noprint"><div class="tags"><span class="badge ${x.origem==='original'?'ok':''}">${esc(PS_ORIGEM[x.origem]||x.origem)}</span><span class="badge">${esc(PS_PUB[x.publico]||x.publico)}</span><span class="badge">${L.total} ${L.total===1?'página':'páginas'} A4</span></div>
      <h1>${esc(x.titulo)}</h1>${x.subtitulo?`<p class="muted">${esc(x.subtitulo)}</p>`:''}
      <p class="small"><b>Quando entregar:</b> ${md(x.quando_entregar)}</p>${x.creditos?`<p class="small muted">${esc(x.creditos)}</p>`:''}
      <div class="ps-mt-acoes"><button type="button" class="btn pri" data-mt="print" data-m="${m.id}" data-x="${x.id}">${I.print}Imprimir</button><button type="button" class="btn" data-mt="pdf" data-m="${m.id}" data-x="${x.id}">${I.dl}Baixar PDF</button>${psMats(m).length>1?`<button type="button" class="btn" data-mt="pdfall" data-m="${m.id}">${I.dl}PDF com todos os materiais</button>`:''}</div></header>
     <p class="small muted cmp-dica noprint">Deslize a folha para os lados para ver a página inteira. Para ler com conforto no celular, abra o conteúdo em texto abaixo.</p>
     <div class="mt-papel" role="group" aria-label="Pré-visualização em A4">${L.pages.map((pg,i)=>`<div class="mt-folha">${mtSVG(pg,{label:`${x.titulo}, página ${i+1} de ${L.total}`})}</div>`).join('')}</div>
     <details class="como noprint mt-texto"><summary>Ver o conteúdo em texto</summary><div class="ps-mt-txt">${mtTexto(x)}</div></details>${outrosHTML}`;
    document.title=x.titulo+' · Material para imprimir · Guia de Psicofármacos';
  }
  M.onclick=e=>{ const b=e.target.closest('[data-mt]'); if(b){ e.preventDefault(); psMatAcao(b.dataset.mt,b.dataset.m,b.dataset.x); } };
}

/* ---------- COMPARADOR (até 3 abordagens) ---------- */
function psPicker(host,onPick){
  host.innerHTML=`<div class="picker"><input type="search" placeholder="Digite o nome da abordagem (ex.: DBT, exposição, família)" autocomplete="off" aria-label="Adicionar abordagem"><ul hidden></ul></div>`;
  const inp=host.querySelector('input'), ul=host.querySelector('ul'); let hl=0, items=[];
  const draw=()=>{ const nq=norm(inp.value).trim(); const terms=nq.split(/\s+/).filter(Boolean); items=terms.length?PSM.filter(m=>!S.pcmp.includes(m.id)&&terms.every(w=>m._busca.includes(w))).slice(0,10):[]; if(!items.length){ ul.hidden=true; return; } hl=Math.min(hl,items.length-1); ul.innerHTML=items.map((m,i)=>`<li data-i="${i}" class="${i===hl?'hl':''}">${esc(m.nome)} <small>${esc((PS_FAM[m.familia]||{}).nome||'')}</small></li>`).join(''); ul.hidden=false; };
  inp.addEventListener('input',()=>{ hl=0; draw(); });
  inp.addEventListener('keydown',e=>{ if(e.key==='ArrowDown'){ hl=Math.min(hl+1,items.length-1); draw(); e.preventDefault(); } else if(e.key==='ArrowUp'){ hl=Math.max(hl-1,0); draw(); e.preventDefault(); } else if(e.key==='Enter'&&items[hl]){ onPick(items[hl]); inp.value=''; ul.hidden=true; } else if(e.key==='Escape') ul.hidden=true; });
  ul.addEventListener('mousedown',e=>{ const li=e.target.closest('li'); if(li){ e.preventDefault(); onPick(items[+li.dataset.i]); inp.value=''; ul.hidden=true; } });
}
const PS_SUGCMP=[['tcc','act','mindfulness'],['dbt','mbt','esquema'],['pe-cpt','emdr'],['tcc-ansiedade','tcc-toc','act'],['ativacao-comportamental','tcc','psicodinamica-breve'],['bipolar-psicoeducacao','esquizofrenia-familia','terapia-familiar']];
function psRenderComparar(){
  const M=document.getElementById('main'); const ms=S.pcmp.map(id=>PSMid[id]).filter(Boolean);
  const Lu=l=>arr(l).length?`<ul class="ps-cu">${arr(l).map(x=>`<li>${md(x)}</li>`).join('')}</ul>`:'';
  const topInd=m=>{ const v=new Set(); return arr(m.indicacoes).filter(i=>i.papel!=='X').filter(i=>{ if(v.has(i.condicao)) return false; v.add(i.condicao); return true; }).slice(0,6).map(i=>`<div class="ps-ci"><span>${esc(i.condicao)}</span>${psEv(i.evidencia)}</div>`).join(''); };
  const linhas=[
    ['O que é',m=>md((m.resumo||{}).o_que_e)],
    ['Foco',m=>md((m.comparador||{}).foco)],
    ['Evidência (melhor indicação)',m=>psEv(psBest(m))],
    ['Principais indicações',topInd],
    ['Número de sessões',m=>md((m.comparador||{}).n_sessoes)],
    ['Duração da sessão',m=>md((m.comparador||{}).duracao_sessao)],
    ['Frequência',m=>md((m.comparador||{}).frequencia)],
    ['Formatos',m=>psFmtChips((m.comparador||{}).formatos)],
    ['Tarefa de casa',m=>(m.comparador||{}).tarefa_de_casa?'Sim':'Não'],
    ['Treino exigido',m=>md((m.comparador||{}).treino_exigido)],
    ['Disponibilidade no SUS',m=>`${psSusBadge(m)}<div class="small muted">${esc(PS_SUS[(m.comparador||{}).sus]||'')}</div>`],
    ['Melhor para',m=>Lu((m.comparador||{}).melhor_para)],
    ['Limites',m=>Lu((m.comparador||{}).limites)],
    ['Técnicas principais',m=>`<ul class="ps-cu">${arr(m.tecnicas).slice(0,7).map(t=>`<li><a href="#psicoterapia-${m.id}--t-${t.id}">${esc(t.nome)}</a></li>`).join('')}</ul>`],
    ['Materiais para imprimir',m=>`${psMats(m).length} folhas. <a href="#psicoterapia-${m.id}--s-materiais">Ver</a>`],
    ['Com psicofármaco',m=>Lu(arr((m.farmaco||{}).combinacoes).slice(0,3).map(c=>c.titulo))]
  ];
  const sug=PS_SUGCMP.map(g=>g.filter(id=>PSMid[id])).filter(g=>g.length>=2);
  M.innerHTML=`<div class="page-h"><h1>Psicoterapias</h1><p>Compare até três abordagens lado a lado. A comparação fica salva neste navegador.</p></div>${psNav('comparar')}
    <div id="ps-pk"></div>
    <div class="sel">${ms.map(m=>`<span class="chip" style="--cc:var(--accent)"><span class="dot"></span><a href="#psicoterapia-${m.id}" style="color:inherit;text-decoration:none">${esc(m.nome)}</a><button data-rm="${m.id}" aria-label="Remover ${esc(m.nome)}">×</button></span>`).join('')}</div>
    ${ms.length<2?`<div class="panel empty">Adicione pelo menos duas abordagens. Sugestões: ${sug.map(g=>`<a href="#psicoterapias-comparar" data-set="${g.join(',')}">${g.map(id=>esc(psSigla(PSMid[id]))).join(' × ')}</a>`).join(' · ')}<p class="small">Também é possível adicionar pelo botão Comparar em cada abordagem.</p></div>`:
    `<p class="small muted cmp-dica">Deslize a tabela para o lado para ver todas as abordagens. A primeira coluna fica fixa.</p><div class="scroll-x cmp-wrap"><table class="cmp ps-cmp"><thead><tr><th></th>${ms.map(m=>`<th><a href="#psicoterapia-${m.id}" style="color:inherit">${esc(m.nome)}</a></th>`).join('')}</tr></thead><tbody>${linhas.map(([l,fn])=>`<tr><th>${l}</th>${ms.map(m=>`<td>${fn(m)||''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}`;
  psPicker(document.getElementById('ps-pk'),m=>{ if(!S.pcmp.includes(m.id)){ if(S.pcmp.length>=3){ S.pcmp.shift(); toast('Comparador com até 3 abordagens: a mais antiga saiu'); } S.pcmp.push(m.id); psSaveCmp(); psRenderComparar(); } });
  M.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{ S.pcmp=S.pcmp.filter(x=>x!==b.dataset.rm); psSaveCmp(); psRenderComparar(); });
  M.querySelectorAll('[data-set]').forEach(a=>a.onclick=e=>{ e.preventDefault(); S.pcmp=a.dataset.set.split(',').filter(id=>PSMid[id]).slice(0,3); psSaveCmp(); psRenderComparar(); });
  document.title='Comparar psicoterapias · Guia de Psicofármacos';
}

/* ---------- QUAL ABORDAGEM INDICAR? ---------- */
const PS_DEC={aba:'diag',cond:''};
const psEvCond=(m,c)=>{ const l=arr(m.indicacoes).filter(i=>i.condicao===c).sort((a,b)=>EV_ORD.indexOf(a.evidencia)-EV_ORD.indexOf(b.evidencia)); return l[0]; };
function psRenderDecisao(extra){
  const M=document.getElementById('main'); const dec=PSI.decisao||{diagnosticos:[],por_perfil:[]};
  const dg=arr(dec.diagnosticos), pf=arr(dec.por_perfil);
  if(extra){ if(extra==='perfil') PS_DEC.aba='perfil'; else { const d=dg.find(x=>slugCond(x.condicao)===extra); if(d){ PS_DEC.aba='diag'; PS_DEC.cond=d.condicao; } } }
  const item=(x,cond,cls)=>{ const m=PSMid[x.id]; if(!m) return ''; const ic=(cond&&cls!=='c')?psEvCond(m,cond):null; return `<li class="${cls}"><div class="ps-di-h"><a href="#psicoterapia-${m.id}"><b>${esc(m.nome)}</b></a>${ic?psEv(ic.evidencia):''}</div>${x.porque?`<p>${md(x.porque)}</p>`:''}</li>`; };
  const DG_AREA={'Humor':'Humor','Ansiedade':'Ansiedade, TOC e trauma','Sono':'Sono','Personalidade':'Personalidade e autolesão','Alimentar':'Transtornos alimentares','Psicose':'Psicoses','Neurodesenvolvimento':'Neurodesenvolvimento','Substâncias':'Dependências','Dor':'Dor e sintomas somáticos'};
  const DG_FIX={'Autolesão':'Personalidade','Transtornos de personalidade':'Personalidade','Transtorno de sintomas somáticos':'Dor'};
  const dgArea=d=>{ const a=DG_FIX[d.condicao]||((D.condicoes||{})[d.condicao]||{}).area; return DG_AREA[a]||'Outros quadros'; };
  const dgG=[]; dg.forEach(d=>{ const a=dgArea(d); let g=dgG.find(x=>x[0]===a); if(!g){ g=[a,[]]; dgG.push(g); } g[1].push(d); });
  { const i=dgG.findIndex(x=>x[0]==='Outros quadros'); if(i>-1) dgG.push(dgG.splice(i,1)[0]); }
  const col=(t,l,cond,cls)=>arr(l).length?`<div class="ps-dcol ${cls}"><h4>${t}</h4><ul>${arr(l).map(x=>item(x,cond,cls)).join('')}</ul></div>`:'';
  const diagHTML=()=>{
    const d=dg.find(x=>x.condicao===PS_DEC.cond);
    if(!d) return `<p class="muted" style="margin:14px 0 10px">Escolha um diagnóstico para ver, por perfil do paciente, a abordagem de primeira linha, as alternativas e o que evitar.</p><div class="ps-didx">${dgG.map(([a,l])=>`<section><h3>${esc(a)}</h3>${l.map(x=>`<button type="button" data-cond="${esc(x.condicao)}">${esc(x.condicao)}</button>`).join('')}</section>`).join('')}</div>`;
    return `<article class="ps-diag"><div class="ps-diag-h"><h2>${esc(d.condicao)}</h2>${COND[d.condicao]?`<a class="small" href="#condicao-${slugCond(d.condicao)}">Ver psicofármacos para ${esc(d.condicao)}</a>`:''}</div>
      ${d.resumo?`<p>${md(d.resumo)}</p>`:''}${d.alerta?`<div class="callout"><h3>Atenção</h3><p>${md(d.alerta)}</p></div>`:''}
      ${arr(d.perfis).map(p=>`<section class="ps-perfil"><h3>${esc(p.perfil)}</h3>${p.descricao?`<p class="muted">${md(p.descricao)}</p>`:''}<div class="ps-dcols">${col('Primeira linha',p.primeira_linha,d.condicao,'a')}${col('Alternativas',p.alternativas,d.condicao,'b')}${col('Evitar ou não indicado',p.evitar,d.condicao,'c')}</div>${p.farmaco?`<p class="ps-dfar"><b>E o psicofármaco?</b> ${md(p.farmaco)}</p>`:''}</section>`).join('')}</article>`;
  };
  const perfHTML=()=>pf.length?`<div class="ps-perfs">${pf.map(p=>`<article class="ps-pcard"><h3>${esc(p.nome)}</h3><p>${md(p.texto)}</p><ul class="ps-dl1">${arr(p.sugestoes).map(x=>{ const m=PSMid[x.id]; return m?`<li><a href="#psicoterapia-${m.id}"><b>${esc(m.nome)}</b></a>${x.porque?`: ${md(x.porque)}`:''}</li>`:''; }).join('')}</ul>${arr(p.cuidados).length?`<div class="callout"><h3>Cuidados</h3>${lista(p.cuidados)}</div>`:''}</article>`).join('')}</div>`:'<div class="panel empty">Os perfis ainda não foram carregados.</div>';
  M.innerHTML=`<div class="page-h"><h1>Psicoterapias</h1><p>${esc(dec.introducao||'Qual abordagem indicar? Escolha pelo diagnóstico ou pelo perfil do paciente.')}</p></div>${psNav('decisao')}
    <div class="ps-dtabs noprint" role="tablist"><button type="button" class="fchip ${PS_DEC.aba==='diag'?'on':''}" data-aba="diag" role="tab" aria-selected="${PS_DEC.aba==='diag'}">Por diagnóstico</button><button type="button" class="fchip ${PS_DEC.aba==='perfil'?'on':''}" data-aba="perfil" role="tab" aria-selected="${PS_DEC.aba==='perfil'}">Por perfil do paciente</button></div>
    ${PS_DEC.aba==='diag'?`<div class="fbar ps-dsel noprint"><label for="ps-dsel">Diagnóstico</label><select id="ps-dsel"><option value="">Escolher diagnóstico (${dg.length})</option>${dgG.map(([a,l])=>`<optgroup label="${esc(a)}">${l.map(x=>`<option value="${esc(x.condicao)}" ${PS_DEC.cond===x.condicao?'selected':''}>${esc(x.condicao)}</option>`).join('')}</optgroup>`).join('')}</select>${PS_DEC.cond?`<button type="button" class="btn" id="ps-dtodos">Ver todos os diagnósticos</button>`:''}</div><div id="ps-dout">${diagHTML()}</div>`:`<div id="ps-dout">${perfHTML()}</div>`}
    <p class="small muted" style="margin-top:14px">A indicação final depende da avaliação clínica, da preferência do paciente, da gravidade, da comorbidade e do que existe disponível na rede. Este quadro orienta a decisão e não a substitui.</p>`;
  M.querySelectorAll('[data-aba]').forEach(b=>b.onclick=()=>{ PS_DEC.aba=b.dataset.aba; psRenderDecisao(); });
  { const sl=document.getElementById('ps-dsel'); if(sl) sl.onchange=()=>{ PS_DEC.cond=sl.value; psRenderDecisao(); }; const bt=document.getElementById('ps-dtodos'); if(bt) bt.onclick=()=>{ PS_DEC.cond=''; psRenderDecisao(); }; }
  M.querySelectorAll('[data-cond]').forEach(b=>b.onclick=()=>{ PS_DEC.cond=b.dataset.cond; psRenderDecisao(); window.scrollTo({top:M.querySelector('.fbar').getBoundingClientRect().top+window.scrollY-120}); });
  document.title='Qual abordagem indicar? · Psicoterapias · Guia de Psicofármacos';
}

/* ---------- PSICOTERAPIA + PSICOFÁRMACO ---------- */
const PS_CB=[]; PSM.forEach(m=>arr((m.farmaco||{}).combinacoes).forEach(c=>PS_CB.push({m,c})));
const PS_FST={tipo:'',q:''};
function psRenderFarmacos(extra){
  const M=document.getElementById('main'); const drug=extra&&byId[extra]?byId[extra]:null; const base=drug?(drug.ficha_ligada||drug.id):null;
  const casa=({c})=>!drug||arr(c.farmacos).includes(drug.id)||arr(c.farmacos).includes(base)||arr(c.classes).includes(drug.classe);
  const tipos=Object.keys(PS_TIPO);
  M.innerHTML=`<div class="page-h"><h1>Psicoterapias</h1><p>Como combinar psicoterapia e psicofármaco: quando a combinação soma, quando se faz em sequência, quando a psicoterapia ajuda a retirar o fármaco e onde há cuidado. ${PS_CB.length} orientações, reunidas dos módulos.</p></div>${psNav('farmacos')}
   ${drug?`<div class="panel ps-fdrug">Combinações que envolvem <a href="#ficha-${drug.id}"><b>${esc(drug.nome)}</b></a> ou sua classe. <a href="#psicoterapias-farmacos">Ver todas</a></div>`:''}
   <div class="ps-filtros noprint"><div class="cfiltro"><input id="ps-fq" type="search" placeholder="Buscar por condição, fármaco ou abordagem (ex.: sertralina, TOC, retirada)" autocomplete="off" aria-label="Buscar combinações" value="${esc(PS_FST.q)}"></div>
   <div class="fbar" role="group" aria-label="Tipo de combinação"><span class="small muted">Tipo:</span><button type="button" class="fchip ${PS_FST.tipo?'':'on'}" data-t="">Todos</button>${tipos.map(t=>`<button type="button" class="fchip ${PS_FST.tipo===t?'on':''}" data-t="${t}" aria-pressed="${PS_FST.tipo===t}">${esc(PS_TIPO[t])}</button>`).join('')}<span class="small muted" id="ps-fn" aria-live="polite"></span></div></div>
   <div id="ps-fout"></div>`;
  const out=document.getElementById('ps-fout');
  const pintar=()=>{
    const terms=norm(PS_FST.q).trim().split(/\s+/).filter(Boolean);
    const rs=PS_CB.filter(casa).filter(({m,c})=>(!PS_FST.tipo||c.tipo===PS_FST.tipo)&&(!terms.length||terms.every(w=>norm([c.condicao,c.titulo,c.texto,m.nome,arr(m.siglas).join(' '),arr(c.farmacos).map(id=>(byId[id]||{}).nome||id).join(' '),arr(c.classes).map(clsName).join(' ')].join(' ')).includes(w))));
    const g={}; rs.forEach(x=>{ (g[x.c.condicao]=g[x.c.condicao]||[]).push(x); });
    const ordT=Object.keys(PS_TIPO);
    out.innerHTML=Object.keys(g).sort((a,b)=>a.localeCompare(b,'pt')).map(cond=>`<section class="ps-fgrp"><h2 class="itx-h">${psCondA(cond)}</h2><div class="ps-combos">${g[cond].sort((a,b)=>ordT.indexOf(a.c.tipo)-ordT.indexOf(b.c.tipo)).map(({m,c})=>psComboHTML(c,m,{semCond:true})).join('')}</div></section>`).join('')||'<div class="panel empty">Nenhuma combinação encontrada. Remova o filtro ou tente outro termo.</div>';
    document.getElementById('ps-fn').textContent=`${rs.length} ${rs.length===1?'orientação':'orientações'}`;
  };
  pintar();
  document.getElementById('ps-fq').addEventListener('input',e=>{ PS_FST.q=e.target.value; pintar(); });
  M.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ PS_FST.tipo=b.dataset.t; M.querySelectorAll('[data-t]').forEach(x=>{ const on=x.dataset.t===PS_FST.tipo; x.classList.toggle('on',on); x.setAttribute('aria-pressed',String(on)); }); pintar(); });
  document.title='Psicoterapia com psicofármaco · Guia de Psicofármacos';
}

/* ---------- ÍNDICE DE MATERIAIS PARA IMPRIMIR ---------- */
const PS_MST={q:'',pub:''};
function psRenderMateriais(){
  const M=document.getElementById('main');
  const tot=PSM.reduce((s,m)=>s+arr(m.materiais).length,0);
  M.innerHTML=`<div class="page-h"><h1>Psicoterapias</h1><p>${PS_NMAT} materiais para imprimir ou baixar em PDF (A4, preto e branco, com espaço para escrever)${tot>PS_NMAT?` e ${tot-PS_NMAT} indicações de instrumentos com direitos autorais, que não são reproduzidos`:''}.</p></div>${psNav('materiais')}
   <div class="ps-filtros noprint"><div class="cfiltro"><input id="ps-mq" type="search" placeholder="Buscar material (ex.: diário, exposição, plano de crise)" autocomplete="off" aria-label="Buscar materiais" value="${esc(PS_MST.q)}"></div>
   <div class="fbar" role="group" aria-label="Público"><span class="small muted">Público:</span><button type="button" class="fchip ${PS_MST.pub?'':'on'}" data-p="">Todos</button>${Object.entries(PS_PUB).map(([k,v])=>`<button type="button" class="fchip ${PS_MST.pub===k?'on':''}" data-p="${k}" aria-pressed="${PS_MST.pub===k}">${v}</button>`).join('')}<span class="small muted" id="ps-mn" aria-live="polite"></span></div></div><div id="ps-mout"></div>`;
  const out=document.getElementById('ps-mout');
  const pintar=()=>{
    const terms=norm(PS_MST.q).trim().split(/\s+/).filter(Boolean); let n=0;
    out.innerHTML=PSM.map(m=>{ const l=arr(m.materiais).filter(x=>(!PS_MST.pub||x.publico===PS_MST.pub)&&(!terms.length||terms.every(w=>norm((x.titulo||x.nome)+' '+(x.subtitulo||'')+' '+arr(x.sinonimos).join(' ')+' '+m.nome+' '+arr(m.siglas).join(' ')).includes(w)))); if(!l.length) return ''; n+=l.length; const nf=l.filter(x=>x.modelo==='folha').length;
      return `<details class="pe-g ps-g" ${(terms.length||PS_MST.pub)?'open':''}><summary><span class="pe-gn">${esc(m.nome)}</span><span class="small muted">${l.length} ${l.length===1?'material':'materiais'}</span></summary>${nf>1?`<div class="ps-mat-bar noprint"><button type="button" class="btn" data-mt="printall" data-m="${m.id}">${I.print}Imprimir todos</button><button type="button" class="btn" data-mt="pdfall" data-m="${m.id}">${I.dl}Baixar PDF com todos</button></div>`:''}<div class="ps-mats">${l.map(x=>psMatCard(m,x)).join('')}</div></details>`; }).join('')||'<div class="panel empty">Nenhum material encontrado. Remova o filtro ou tente outro termo.</div>';
    document.getElementById('ps-mn').textContent=`${n} ${n===1?'material':'materiais'}`;
  };
  pintar();
  document.getElementById('ps-mq').addEventListener('input',e=>{ PS_MST.q=e.target.value; pintar(); });
  M.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ PS_MST.pub=b.dataset.p; M.querySelectorAll('[data-p]').forEach(x=>{ const on=x.dataset.p===PS_MST.pub; x.classList.toggle('on',on); x.setAttribute('aria-pressed',String(on)); }); pintar(); });
  M.onclick=e=>{ const b=e.target.closest('[data-mt]'); if(b){ e.preventDefault(); psMatAcao(b.dataset.mt,b.dataset.m,b.dataset.x); } };
  document.title='Materiais para imprimir · Psicoterapias · Guia de Psicofármacos';
}

/* ---------- PONTOS DE INTEGRAÇÃO COM O RESTO DO GUIA ---------- */
/* página de uma condição: abordagens indicadas e combinações */
function psiCondSecao(g){
  const ms=PSM.map(m=>({m,ind:arr(m.indicacoes).filter(i=>i.condicao===g)})).filter(x=>x.ind.length);
  if(!ms.length) return '';
  const best=x=>x.ind.slice().sort((a,b)=>(PAPEL_ORD.indexOf(a.papel)-PAPEL_ORD.indexOf(b.papel))||(EV_ORD.indexOf(a.evidencia)-EV_ORD.indexOf(b.evidencia)))[0];
  ms.sort((a,b)=>{ const x=best(a),y=best(b); return (PAPEL_ORD.indexOf(x.papel)-PAPEL_ORD.indexOf(y.papel))||(EV_ORD.indexOf(x.evidencia)-EV_ORD.indexOf(y.evidencia)); });
  const cb=PS_CB.filter(({c})=>c.condicao===g);
  const tem=arr((PSI.decisao||{}).diagnosticos).some(d=>d.condicao===g);
  return `<div class="ps-hits ps-condl">${ms.map(x=>{ const i=best(x); return `<a class="ps-hit" href="#psicoterapia-${x.m.id}"><b>${esc(x.m.nome)}</b><span class="small muted">${esc(PAPEL_T[i.papel])}${i.populacao?' · '+esc(i.populacao):''}</span>${psEv(i.evidencia)}</a>`; }).join('')}</div>
   ${cb.length?`<h3>Como combinar com psicofármaco</h3><div class="ps-combos">${cb.map(({m,c})=>psComboHTML(c,m,{semCond:true})).join('')}</div>`:''}
   <p class="small">${tem?`<a href="#psicoterapias-decisao--${slugCond(g)}">Qual abordagem indicar para cada perfil de paciente</a> · `:''}<a href="#psicoterapias">Ver todas as psicoterapias</a></p>`;
}
const psiTemCond = g => PSM.some(m=>arr(m.indicacoes).some(i=>i.condicao===g));
/* ficha de um fármaco: psicoterapias que combinam */
function psiFichaSecao(f){
  const base=f.ficha_ligada||f.id;
  const hits=PS_CB.filter(({c})=>arr(c.farmacos).includes(f.id)||arr(c.farmacos).includes(base)||arr(c.classes).includes(f.classe));
  if(!hits.length) return '';
  const porMod=new Map(); hits.forEach(h=>{ if(!porMod.has(h.m.id)) porMod.set(h.m.id,[]); porMod.get(h.m.id).push(h.c); });
  return `<h3>Psicoterapias que combinam com este fármaco</h3><div class="ps-fch">${[...porMod.entries()].map(([id,cs])=>`<a class="ps-hit" href="#psicoterapia-${id}"><b>${esc(PSMid[id].nome)}</b><span class="small muted">${esc(cs.slice(0,2).map(c=>c.titulo).join(' · '))}</span></a>`).join('')}</div><p class="small"><a href="#psicoterapias-farmacos--${f.id}">Ver as ${hits.length} ${hits.length===1?'orientação':'orientações'} de combinação</a></p>`;
}
/* favoritos */
function psiFavoritos(){
  const l=PSM.filter(m=>psIsFav(m.id)); if(!l.length) return '';
  return `<h2 class="sec">Psicoterapias favoritas</h2><div class="ps-hits">${l.map(m=>`<a class="ps-hit" href="#psicoterapia-${m.id}"><b>${esc(m.nome)}</b><span class="small muted">${esc((PS_FAM[m.familia]||{}).nome||'')} · Evidência ${psBest(m)}</span></a>`).join('')}</div>`;
}



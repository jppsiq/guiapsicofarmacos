/* ---------- LISTAS COM FILTROS EM MENUS: fármacos, psicoterapias e intervenções ---------- */
const AREA_DA=g=>((D.condicoes||{})[g]||{}).area||'Outras';
const PS_AREA_ORD=['Humor','Ansiedade','Sono','Psicose','Personalidade','Neurodesenvolvimento','Neuro','Substâncias','Alimentar','Dor','Outras'];
const ordArea=(a,b)=>{ const i=PS_AREA_ORD.indexOf(a), j=PS_AREA_ORD.indexOf(b); return (i<0?90:i)-(j<0?90:j)||a.localeCompare(b,'pt'); };
const minus=s=>String(s||'').charAt(0).toLowerCase()+String(s||'').slice(1);

/* ===== Fármacos ===== */
function renderLista(){
  const M=document.getElementById('main'); const fl=S.filtros; if(!Array.isArray(fl.ae)) fl.ae=[];
  if(S._lsHash!==location.hash){ S._lsHash=location.hash; const p=rotaParams(); if([...p.keys()].length){ fl.classe=p.get('classe')||''; fl.indicacao=p.get('ind')||''; fl.pop=p.get('pop')||''; fl.ae=(p.get('perfil')||'').split(',').filter(Boolean); fl.fav=p.get('fav')==='1'; if(p.has('q')) S.q=p.get('q'); } }
  const okPop=f=>{ const p=((f.populacoes||{})[fl.pop]||{}).nivel; return p==='preferencial'||p==='aceitavel'; };
  const filtra=sem=>{ let rs=buscar(S.q);
    if(sem!=='classe'&&fl.classe) rs=rs.filter(({f})=>f.classe===fl.classe||arr(f.classes_secundarias).includes(fl.classe));
    if(sem!=='ind'&&fl.indicacao) rs=rs.filter(({f})=>arr(f.indicacoes).some(i=>norm(i.grupo||i.condicao)===norm(fl.indicacao)));
    if(sem!=='pop'&&fl.pop) rs=rs.filter(({f})=>okPop(f));
    if(sem!=='ae') fl.ae.forEach(k=>{ rs=rs.filter(({f})=>((f.perfil||{})[k]||0)<=1); });
    if(sem!=='fav'&&fl.fav) rs=rs.filter(({f})=>S.fav.has(f.id));
    return rs; };
  const grava=()=>{ const f=S.filtros; rotaGrava({q:S.q,classe:f.classe,ind:f.indicacao,pop:f.pop,perfil:f.ae,fav:f.fav}); };
  const cfg=()=>{ const rs=filtra();
    const rC=filtra('classe'), rI=filtra('ind'), rP=filtra('pop');
    return {id:'lista',q:{v:S.q,ph:'Buscar na lista de fármacos',aria:'Buscar na lista de fármacos'},rotN:['fármaco','fármacos'],n:rs.length,
      menus:[
        {k:'classe',rot:'Classe',todos:'Todas as classes',valor:fl.classe,op:D.classes.map(c=>({v:c.id,l:c.nome,n:rC.filter(({f})=>f.classe===c.id||arr(f.classes_secundarias).includes(c.id)).length}))},
        {k:'ind',rot:'Indicação',todos:'Todas as indicações',busca:true,valor:fl.indicacao,op:indicacoesTodas().map(g=>({v:g,l:g,g:AREA_DA(g),n:rI.filter(({f})=>arr(f.indicacoes).some(i=>norm(i.grupo||i.condicao)===norm(g))).length})).sort((a,b)=>ordArea(a.g,b.g)||a.l.localeCompare(b.l,'pt'))},
        {k:'pop',rot:'População especial',todos:'Nenhuma',valor:fl.pop,op:POPS.map(([k,l])=>({v:k,l:l+': preferencial ou aceitável',n:rP.filter(({f})=>{ const p=((f.populacoes||{})[k]||{}).nivel; return p==='preferencial'||p==='aceitavel'; }).length}))},
        {k:'ae',rot:'Perfil de efeitos',multi:true,valor:fl.ae,op:AE_FILT.map(([k,l])=>({v:k,l,n:rs.filter(({f})=>((f.perfil||{})[k]||0)<=1).length}))},
        {k:'fav',rot:'Favoritos',toggle:true,on:!!fl.fav,icone:I.staro}
      ]}; };
  const titulo=fl.classe?clsName(fl.classe):S.q?`Resultados para “${esc(S.q)}”`:'Fármacos';
  const cdesc=fl.classe&&CL[fl.classe]?CL[fl.classe]:null;
  const c0=cfg();
  M.innerHTML=`<div class="page-h"><h1>${titulo}</h1><p>${S.q?'Fármacos primeiro; abaixo, condições, psicoterapias, intervenções, psicoeducação e ferramentas.':`${F.length} fármacos em ${D.classes.length} classes, com dose, interações, populações especiais e trocas.`}</p></div>
    <div id="ls-fx">${fxHTML(c0)}</div>
    ${cdesc?`<div class="cls-desc"><p>${md(cdesc.descricao||cdesc.resumo||'')}</p>${sinapseSVG(cdesc.diagrama)}</div>`:''}
    <div id="ls-out"></div>
    <p class="legenda-rod small muted">Etiquetas: C1, receita de controle especial em 2 vias; B1, notificação de receita azul; A1 e A3, notificação de receita amarela (listas da Portaria 344/1998). RENAME: consta na Relação Nacional de Medicamentos Essenciais.</p>`;
  const pintar=()=>{ let rs=filtra(); const agrupar=!S.q;
    if(agrupar){ const ord=Object.fromEntries(D.classes.map((c,i)=>[c.id,i])); rs.sort((a,b)=>(ord[a.f.classe]-ord[b.f.classe])||(SUBORD[a.f.classe+'|'+subBase(a.f)]-SUBORD[b.f.classe+'|'+subBase(b.f)])||a.f.nome.localeCompare(b.f.nome,'pt')); }
    const bg=S.q?buscaGrupos(S.q):'';
    document.getElementById('ls-out').innerHTML=`${S.q&&rs.length?'<h2 class="sec">Fármacos</h2>':''}${S.q&&!rs.length&&bg?'':listaHTML(rs,agrupar)}${bg}`;
    const n=document.querySelector('#ls-fx .fx-cnt'); if(n) n.textContent=`${rs.length} ${rs.length===1?'fármaco':'fármacos'}`; };
  pintar();
  const re=()=>{ grava(); renderLista(); };
  fxLiga(M,{...c0,
    mudou:(k,v)=>{ if(k==='classe') fl.classe=v; else if(k==='ind') fl.indicacao=v; else if(k==='pop') fl.pop=v; else if(k==='ae') fl.ae=arr(v); else if(k==='fav') fl.fav=!!v; re(); },
    busca:t=>{ S.q=t; const tq=document.getElementById('q'); if(tq) tq.value=t; grava(); pintar(); },
    limpa:()=>{ S.filtros={classe:'',indicacao:'',pop:'',ae:[],fav:false}; S.q=''; const tq=document.getElementById('q'); if(tq) tq.value=''; grava(); renderLista(); }});
}

/* ===== cartões de psicoterapia e de intervenção ===== */
const melhoresInd=(lst,conds)=>{ const ord=i=>evN(i.evidencia)*-10+PAPEL_ORD.indexOf(i.papel); let l=lst.slice().sort((a,b)=>ord(a)-ord(b)); if(conds) l=l.filter(i=>conds.has(i.condicao)).concat(l.filter(i=>!conds.has(i.condicao)));
  const v=new Set(); return l.filter(i=>{ if(v.has(i.condicao)) return false; v.add(i.condicao); return true; }).slice(0,4); };
const cfInd=top=>`<ul class="cf-i">${top.map(i=>`<li><span>${esc(i.condicao)}</span>${evPontos(i.evidencia)}</li>`).join('')}</ul>`;
const cfFav=(id,on,nome)=>`<button type="button" class="cf-fav ${on?'on':''}" data-fav="${id}" aria-pressed="${on}" aria-label="${on?'Remover dos favoritos':'Favoritar'} ${esc(nome)}" title="${on?'Remover dos favoritos':'Favoritar'}">${on?I.star:I.staro}</button>`;
function psCondSet(){ if(PS_ST.cond) return new Set([PS_ST.cond]); if(PS_ST.ind) return new Set((PS_FILTROS.find(x=>x.id===PS_ST.ind)||{condicoes:[]}).condicoes); return null; }
function psCard(m){
  const top=melhoresInd(arr(m.indicacoes).filter(i=>i.papel!=='X'),psCondSet());
  const fmts=arr((m.comparador||{}).formatos).map(f=>PS_FMT[f]||f); const fmtTx=fmts.map((f,i)=>i?minus(f):f).join(', ');
  return `<article class="cf"><div class="cf-h"><h3><a class="cf-t" href="#psicoterapia-${m.id}">${esc(m.nome)}</a></h3>${cfFav(m.id,psIsFav(m.id),m.nome)}</div>
    <p class="cf-r">${esc(m.resumo_curto||(m.resumo||{}).o_que_e||'')}</p>${cfInd(top)}
    <p class="cf-rod">${fmtTx?`<span>${esc(fmtTx)}</span>`:''}<span>${arr(m.tecnicas).length} técnicas e ${psMats(m).length} materiais para imprimir</span></p></article>`;
}
function ivCard(m){
  const conds=IV_ST.tr?new Set((IV_FILTROS.find(x=>x.id===IV_ST.tr)||{condicoes:[]}).condicoes):(IV_ST.cond?new Set([IV_ST.cond]):null);
  const top=melhoresInd(ivInds(m),conds); const s=IV_SIT[m.situacao]||{}; const nf=arr(m.figuras).length, nm=ivMats(m).length;
  return `<article class="cf"><div class="cf-h"><h3><a class="cf-t" href="#intervencao-${m.id}">${esc(m.nome)}</a></h3>${cfFav(m.id,ivIsFav(m.id),m.nome)}</div>
    <p class="cf-r">${esc(m.resumo_curto||(m.resumo||{}).uma_frase||'')}</p>${cfInd(top)}
    <p class="cf-rod"><span class="sit" title="${esc(s.descricao||'')}"><i class="sit-pt s${esc(m.situacao)}" aria-hidden="true"></i>${esc(s.curto||s.nome||'')}</span><span>${nf} ${nf===1?'figura':'figuras'} e ${nm} ${nm===1?'material':'materiais'}</span></p></article>`;
}
const cfGrupo=(t,l,rot)=>l.length?`<section class="cf-g"><h2 class="cf-gh">${esc(t)}<span>${l.length} ${l.length===1?rot[0]:rot[1]}</span></h2><div class="cfs">${l.join('')}</div></section>`:'';
const evOps=()=>[{v:'A',l:'Alta (A)'},{v:'B',l:'Moderada ou melhor (A, B)'},{v:'C',l:'Baixa ou melhor (A a C)'}];
const condOps=(filtros,mods,indsDe,sem)=>{ const op=[];
  filtros.forEach(g=>{ const nG=mods.filter(m=>indsDe(m).some(i=>g.condicoes.includes(i.condicao))).length; if(!nG) return;
    op.push({v:'g:'+g.id,l:`${g.nome}: todas`,g:g.nome,n:nG,grupo:true});
    g.condicoes.forEach(c=>{ const n=mods.filter(m=>indsDe(m).some(i=>i.condicao===c)).length; if(n) op.push({v:'c:'+c,l:c,g:g.nome,n}); }); });
  return op; };

/* ===== Psicoterapias ===== */
function psFiltrar(sem){
  const terms=norm(PS_ST.q).trim().split(/\s+/).filter(Boolean);
  const conds=sem==='cond'?null:psCondSet(); const emax=PS_ST.ev?EV_ORD.indexOf(PS_ST.ev):3;
  let rs=PSM.filter(m=>{
    if(sem!=='fam'&&PS_ST.fam&&m.familia!==PS_ST.fam) return false;
    if(sem!=='fmt'&&PS_ST.fmt&&!(arr((m.comparador||{}).formatos).includes(PS_ST.fmt)||arr(m.indicacoes).some(i=>arr(i.formatos).includes(PS_ST.fmt)))) return false;
    if(sem!=='fav'&&PS_ST.fav&&!psIsFav(m.id)) return false;
    const ind=arr(m.indicacoes).filter(i=>i.papel!=='X'&&(!conds||conds.has(i.condicao)));
    if(conds&&!ind.length) return false;
    if(sem!=='ev'&&PS_ST.ev&&!ind.some(i=>EV_ORD.indexOf(i.evidencia)<=emax)) return false;
    if(terms.length&&!terms.every(w=>m._busca.includes(w))) return false;
    return true; });
  return rs;
}
function psLeParams(){ if(PS_ST._h===location.hash) return; PS_ST._h=location.hash; const p=rotaParams(); if(![...p.keys()].length) return;
  PS_ST.q=p.get('q')||''; const c=p.get('cond')||''; PS_ST.ind=c.startsWith('g:')?c.slice(2):''; PS_ST.cond=c.startsWith('c:')?c.slice(2):(c&&!c.startsWith('g:')?c:''); PS_ST.fmt=p.get('fmt')||''; PS_ST.ev=p.get('ev')||''; PS_ST.fam=p.get('fam')||''; PS_ST.fav=p.get('fav')==='1'; }
function psRenderLista(){
  const M=document.getElementById('main'); psLeParams();
  const condV=PS_ST.cond?'c:'+PS_ST.cond:PS_ST.ind?'g:'+PS_ST.ind:'';
  const grava=()=>{ rotaGrava({q:PS_ST.q,cond:PS_ST.cond?'c:'+PS_ST.cond:PS_ST.ind?'g:'+PS_ST.ind:'',fmt:PS_ST.fmt,ev:PS_ST.ev,fam:PS_ST.fam,fav:PS_ST.fav}); PS_ST._h=location.hash; };
  const inds=m=>arr(m.indicacoes).filter(i=>i.papel!=='X');
  const cfg={id:'ps',q:{v:PS_ST.q,ph:'Buscar abordagem, técnica ou condição'},rotN:['abordagem','abordagens'],n:psFiltrar().length,legenda:evLegenda(),
    menus:[
      {k:'cond',rot:'Condição',todos:'Todas as condições',busca:true,valor:condV,op:condOps(PS_FILTROS,psFiltrar('cond'),inds)},
      {k:'fmt',rot:'Formato',todos:'Todos os formatos',valor:PS_ST.fmt,op:arr(PSX.formatos).map(f=>({v:f.id,l:f.nome,n:psFiltrar('fmt').filter(m=>arr((m.comparador||{}).formatos).includes(f.id)||arr(m.indicacoes).some(i=>arr(i.formatos).includes(f.id))).length}))},
      {k:'ev',rot:'Evidência',todos:'Qualquer',valor:PS_ST.ev,op:evOps()},
      {k:'fam',rot:'Família',todos:'Todas as famílias',valor:PS_ST.fam,op:arr(PSX.familias).map(f=>({v:f.id,l:f.nome,n:psFiltrar('fam').filter(m=>m.familia===f.id).length}))},
      {k:'fav',rot:'Favoritas',toggle:true,on:!!PS_ST.fav,icone:I.staro}
    ]};
  M.innerHTML=`<div class="page-h"><h1>Psicoterapias</h1><p>${PSM.length} abordagens, ${PS_NTEC} técnicas passo a passo e ${PS_NMAT} materiais para imprimir.</p></div>
   ${psNav('')}<div id="ps-fx">${fxHTML(cfg)}</div><div id="ps-out"></div>`;
  const out=document.getElementById('ps-out');
  const pintar=()=>{ const rs=psFiltrar();
    out.innerHTML=rs.length?arr(PSX.familias).map(f=>cfGrupo(f.nome,rs.filter(m=>m.familia===f.id).map(psCard),['abordagem','abordagens'])).join('')+cfGrupo('Outras',rs.filter(m=>!PS_FAM[m.familia]).map(psCard),['abordagem','abordagens'])
      :'<div class="vazio">Nenhuma abordagem com esses filtros. Remova um filtro ou tente outro termo.</div>';
    const n=document.querySelector('#ps-fx .fx-cnt'); if(n) n.textContent=`${rs.length} ${rs.length===1?'abordagem':'abordagens'}`; };
  pintar();
  fxLiga(M,{...cfg,
    mudou:(k,v)=>{ if(k==='cond'){ PS_ST.cond=String(v).startsWith('c:')?v.slice(2):''; PS_ST.ind=String(v).startsWith('g:')?v.slice(2):''; } else if(k==='fav') PS_ST.fav=!!v; else PS_ST[k]=v; PS_ST._h=null; const c2=PS_ST.cond?'c:'+PS_ST.cond:PS_ST.ind?'g:'+PS_ST.ind:''; rotaGrava({q:PS_ST.q,cond:c2,fmt:PS_ST.fmt,ev:PS_ST.ev,fam:PS_ST.fam,fav:PS_ST.fav}); PS_ST._h=location.hash; psRenderLista(); },
    busca:t=>{ PS_ST.q=t; grava(); PS_ST._h=location.hash; pintar(); },
    limpa:()=>{ Object.assign(PS_ST,{q:'',ind:'',cond:'',fmt:'',ev:'',fam:'',fav:false}); rotaGrava({}); PS_ST._h=location.hash; psRenderLista(); }});
  out.addEventListener('click',e=>{ const f=e.target.closest('[data-fav]'); if(f){ e.preventDefault(); psToggleFav(f.dataset.fav); pintar(); } });
  document.title='Psicoterapias · Guia de Psicofármacos';
}

/* ===== Intervenções ===== */
function ivFiltrar(sem){
  const terms=norm(IV_ST.q).trim().split(/\s+/).filter(Boolean);
  const conds=sem==='cond'?null:(IV_ST.cond?new Set([IV_ST.cond]):IV_ST.tr?new Set((IV_FILTROS.find(x=>x.id===IV_ST.tr)||{condicoes:[]}).condicoes):null);
  const emax=IV_ST.ev?EV_ORD.indexOf(IV_ST.ev):3;
  return IVM.filter(m=>{
    if(sem!=='grp'&&IV_ST.grp&&m.grupo!==IV_ST.grp) return false;
    if(sem!=='sit'&&IV_ST.sit&&m.situacao!==IV_ST.sit) return false;
    if(sem!=='fav'&&IV_ST.fav&&!ivIsFav(m.id)) return false;
    const ind=ivInds(m).filter(i=>!conds||conds.has(i.condicao));
    if(conds&&!ind.length) return false;
    if(sem!=='ev'&&IV_ST.ev&&!ind.some(i=>EV_ORD.indexOf(i.evidencia)<=emax)) return false;
    if(terms.length&&!terms.every(w=>m._busca.includes(w))) return false;
    return true; });
}
function ivRenderLista(){
  const M=document.getElementById('main');
  if(IV_ST._h!==location.hash){ IV_ST._h=location.hash; const p=rotaParams(); if([...p.keys()].length){ IV_ST.q=p.get('q')||''; const c=p.get('cond')||''; IV_ST.tr=c.startsWith('g:')?c.slice(2):''; IV_ST.cond=c.startsWith('c:')?c.slice(2):(c&&!c.startsWith('g:')?c:''); IV_ST.sit=p.get('sit')||''; IV_ST.ev=p.get('ev')||''; IV_ST.grp=p.get('grp')||''; IV_ST.fav=p.get('fav')==='1'; } }
  const condV=IV_ST.cond?'c:'+IV_ST.cond:IV_ST.tr?'g:'+IV_ST.tr:'';
  const grava=()=>{ rotaGrava({q:IV_ST.q,cond:IV_ST.cond?'c:'+IV_ST.cond:IV_ST.tr?'g:'+IV_ST.tr:'',sit:IV_ST.sit,ev:IV_ST.ev,grp:IV_ST.grp,fav:IV_ST.fav}); IV_ST._h=location.hash; };
  const nfig=IVM.reduce((s,m)=>s+arr(m.figuras).length,0), nmat=IVM.reduce((s,m)=>s+ivMats(m).length,0);
  const cfg={id:'iv',q:{v:IV_ST.q,ph:'Buscar intervenção, condição ou efeito adverso'},rotN:['intervenção','intervenções'],n:ivFiltrar().length,legenda:evLegenda(),
    menus:[
      {k:'cond',rot:'Condição',todos:'Todas as condições',busca:true,valor:condV,op:condOps(IV_FILTROS,ivFiltrar('cond'),ivInds)},
      {k:'sit',rot:'Situação no Brasil',todos:'Qualquer',valor:IV_ST.sit,op:Object.entries(IV_SIT).map(([k,s])=>({v:k,l:s.nome,n:ivFiltrar('sit').filter(m=>m.situacao===k).length}))},
      {k:'ev',rot:'Evidência',todos:'Qualquer',valor:IV_ST.ev,op:evOps()},
      {k:'grp',rot:'Grupo',todos:'Todos os grupos',valor:IV_ST.grp,op:arr(IVX.grupos).map(g=>({v:g.id,l:g.nome,n:ivFiltrar('grp').filter(m=>m.grupo===g.id).length})).filter(o=>IVM.some(m=>m.grupo===o.v))},
      {k:'fav',rot:'Favoritas',toggle:true,on:!!IV_ST.fav,icone:I.staro}
    ]};
  M.innerHTML=`<div class="page-h"><h1>Psiquiatria intervencionista</h1><p>${IVM.length} intervenções, ${nfig} figuras e ${nmat} materiais para imprimir, com a situação de cada uma no Brasil.</p></div>
   ${ivNav('')}<div id="iv-fx">${fxHTML(cfg)}</div><div id="iv-out"></div>
   <details class="como iv-como"><summary>Como ler a situação no Brasil</summary><p>${Object.entries(IV_SIT).map(([k,s])=>`<span class="sit"><i class="sit-pt s${k}" aria-hidden="true"></i><b>${esc(s.nome)}</b></span>: ${esc(s.descricao||'')}`).join(' ')}</p></details>`;
  const out=document.getElementById('iv-out');
  const pintar=()=>{ const rs=ivFiltrar();
    out.innerHTML=rs.length?arr(IVX.grupos).map(g=>cfGrupo(g.nome,rs.filter(m=>m.grupo===g.id).map(ivCard),['intervenção','intervenções'])).join(''):'<div class="vazio">Nenhuma intervenção com esses filtros. Remova um filtro ou tente outro termo.</div>';
    const n=document.querySelector('#iv-fx .fx-cnt'); if(n) n.textContent=`${rs.length} ${rs.length===1?'intervenção':'intervenções'}`; };
  pintar();
  fxLiga(M,{...cfg,
    mudou:(k,v)=>{ if(k==='cond'){ IV_ST.cond=String(v).startsWith('c:')?v.slice(2):''; IV_ST.tr=String(v).startsWith('g:')?v.slice(2):''; } else if(k==='fav') IV_ST.fav=!!v; else IV_ST[k]=v; grava(); ivRenderLista(); },
    busca:t=>{ IV_ST.q=t; grava(); pintar(); },
    limpa:()=>{ Object.assign(IV_ST,{q:'',grp:'',tr:'',cond:'',sit:'',ev:'',fav:false}); grava(); ivRenderLista(); }});
  out.addEventListener('click',e=>{ const f=e.target.closest('[data-fav]'); if(f){ e.preventDefault(); ivToggleFav(f.dataset.fav); pintar(); } });
  document.title='Psiquiatria intervencionista · Guia de Psicofármacos';
}

/* ===== "Qual indicar?": condição primeiro, abordagens por evidência ===== */
/* celular: um campo só com a condição atual; ao toque, a lista completa em folha, com busca */
const qiSel=(v,rot)=>`<button type="button" class="qi-sel noprint" data-qisel aria-haspopup="dialog"><span>${rot||'Condição'}</span><b>${esc(v||'Escolher')}</b>${FX_CHEV}</button>`;
function qiFolha(qi){
  const F=document.createElement('div'); F.className='sheet-bg fx-folha-bg';
  F.innerHTML=`<div class="sheet qi-folha" role="dialog" aria-modal="true" aria-label="Escolher a condição"><div class="qi-ft"><div class="sheet-h"><b>Condição</b><button type="button" class="iconbtn" data-x aria-label="Fechar">×</button></div>
    <label class="fx-q">${I.search}<input type="search" placeholder="Buscar condição" aria-label="Buscar condição" autocomplete="off"></label></div>
    <div class="qi-fl">${[...qi.querySelectorAll('.qi-l .qi-g')].sort((a,b)=>a.classList.contains('qi-perf-l')-b.classList.contains('qi-perf-l')).map(g=>`<div class="qi-fg"><h3 class="fx-gh">${esc(g.querySelector('h3').textContent)}</h3>${[...g.querySelectorAll('a')].map(a=>`<a class="fx-o ${a.classList.contains('on')?'on':''}" href="${esc(a.getAttribute('href'))}" ${a.classList.contains('on')?'aria-current="true"':''}><span>${esc(a.textContent)}</span></a>`).join('')}</div>`).join('')}<p class="vazio" hidden>Nenhuma condição com esse nome.</p></div></div>`;
  document.body.appendChild(F); const b0=qi.querySelector('[data-qisel]'), inp=F.querySelector('input');
  const sai=volta=>{ F.remove(); if(volta&&b0.isConnected) b0.focus(); };
  F.addEventListener('click',e=>{ if(e.target===F||e.target.closest('[data-x]')) sai(true); else if(e.target.closest('a')) sai(); });
  F.addEventListener('keydown',e=>{ if(e.key==='Escape') sai(true);
    if(e.key==='Enter'&&e.target===inp){ const a=[...F.querySelectorAll('a')].find(x=>x.offsetParent); if(a&&inp.value.trim()) a.click(); }
    if(e.key==='Tab'){ const l=[...F.querySelectorAll('button,input,a')].filter(x=>x.offsetParent), i=l.indexOf(document.activeElement); if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===l.length-1)){ e.preventDefault(); l[e.shiftKey?l.length-1:0].focus(); } } });
  /* busca pelo nome, pela área e pelos sinônimos do guia (tab encontra transtorno bipolar) */
  inp.addEventListener('input',()=>{ const q=inp.value.trim(), A=q?BQ.analisa(q):null; let n=0;
    F.querySelectorAll('.qi-fg').forEach(g=>{ const area=g.querySelector('h3').textContent; let v=0; g.querySelectorAll('a').forEach(a=>{ const t=BQ.pad(a.textContent+' '+area); const ok=!A||A.grupos.every(x=>BQ.nivelG(t,x)>=0); a.hidden=!ok; if(ok) v++; }); g.hidden=!v; n+=v; });
    F.querySelector('.vazio').hidden=n>0; });
  const on=F.querySelector('a.on'); if(on) on.scrollIntoView({block:'center'}); F.querySelector('[data-x]').focus();
}
window.addEventListener('hashchange',()=>{ const f=document.querySelector('.qi-folha'); if(f) f.parentElement.remove(); });
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-qisel]'); if(b) qiFolha(b.closest('.qi')); });
function qiHTML({conds,sel,base,itens,curado,extra,rot}){
  const grupos=[]; conds.forEach(c=>{ const a=AREA_DA(c); let g=grupos.find(x=>x[0]===a); if(!g){ g=[a,[]]; grupos.push(g); } g[1].push(c); });
  grupos.sort((a,b)=>ordArea(a[0],b[0])); grupos.forEach(g=>g[1].sort((a,b)=>a.localeCompare(b,'pt')));
  const linha=x=>`<li><a href="${x.href}"><b>${esc(x.nome)}</b></a>${evPontos(x.i.evidencia)}<span class="qi-nota">${esc([x.i.papel&&!['1','2'].includes(x.i.papel)?PAPEL_T[x.i.papel]:'',x.i.populacao].filter(Boolean).join(' · '))}</span></li>`;
  const prim=itens.filter(x=>x.i.papel==='1'), alt=itens.filter(x=>x.i.papel!=='1'&&x.i.papel!=='X'), evit=itens.filter(x=>x.i.papel==='X');
  return `<div class="qi">${qiSel(sel)}
    <nav class="qi-l" aria-label="Condições">${grupos.map(([a,l])=>`<div class="qi-g"><h3>${esc(a)}</h3>${l.map(c=>`<a href="${base}--${slugCond(c)}" ${c===sel?'aria-current="true" class="on"':''}>${esc(c)}</a>`).join('')}</div>`).join('')}${extra||''}</nav>
    <section class="qi-d" aria-live="polite">${sel?`<div class="qi-h"><h2>${esc(sel)}</h2>${COND[sel]?`<a href="#condicao-${slugCond(sel)}">Psicofármacos para ${esc(lc(sel))}</a>`:''}</div>
      ${curado||''}
      ${prim.length?`<h3 class="qi-t">Primeira linha</h3><ul class="qi-lista">${prim.map(linha).join('')}</ul>`:''}
      ${alt.length?`<h3 class="qi-t">Alternativas</h3><ul class="qi-lista">${alt.map(linha).join('')}</ul>`:''}
      ${evit.length?`<h3 class="qi-t">Não recomendado</h3><ul class="qi-lista qi-x">${evit.map(linha).join('')}</ul>`:''}
      ${!itens.length?`<p class="muted">Sem ${rot} com indicação cadastrada para esta condição.</p>`:''}`:'<p class="muted">Escolha uma condição.</p>'}</section></div>`;
}
const qiItens=(mods,c,inds,href)=>{ const out=[]; mods.forEach(m=>{ const l=inds(m).filter(i=>i.condicao===c).sort((a,b)=>evN(b.evidencia)-evN(a.evidencia)||PAPEL_ORD.indexOf(a.papel)-PAPEL_ORD.indexOf(b.papel)); if(l.length) out.push({nome:m.nome,href:href(m),i:l[0]}); });
  return out.sort((a,b)=>evN(b.i.evidencia)-evN(a.i.evidencia)||PAPEL_ORD.indexOf(a.i.papel)-PAPEL_ORD.indexOf(b.i.papel)||a.nome.localeCompare(b.nome,'pt')); };
function psRenderDecisao(extra){
  const M=document.getElementById('main'); const dec=PSI.decisao||{diagnosticos:[],por_perfil:[]};
  const dg=arr(dec.diagnosticos), pf=arr(dec.por_perfil);
  const conds=[...new Set([].concat(dg.map(d=>d.condicao),...PSM.map(m=>arr(m.indicacoes).map(i=>i.condicao))))];
  if(extra==='perfil') PS_DEC.aba='perfil'; else { PS_DEC.aba='diag'; if(extra){ const c=conds.find(x=>slugCond(x)===extra); if(c) PS_DEC.cond=c; } }
  if(!PS_DEC.cond||!conds.includes(PS_DEC.cond)) PS_DEC.cond=conds.includes('Depressão')?'Depressão':conds[0];
  const nav=`<div class="qi-g qi-perf-l"><h3>Outra forma de escolher</h3><a href="#psicoterapias-decisao--perfil" ${PS_DEC.aba==='perfil'?'aria-current="true" class="on"':''}>Pelo perfil do paciente</a></div>`;
  let corpo;
  if(PS_DEC.aba==='perfil'){
    corpo=`<div class="qi">${qiSel('Pelo perfil do paciente','Escolha')}<nav class="qi-l" aria-label="Condições"><div class="qi-g"><h3>Por condição</h3><a href="#psicoterapias-decisao--${slugCond(PS_DEC.cond)}">${esc(PS_DEC.cond)}</a></div>${nav}</nav><section class="qi-d"><div class="qi-h"><h2>Pelo perfil do paciente</h2></div>${pf.map(p=>`<article class="qi-pf"><h3>${esc(p.nome)}</h3><p>${md(p.texto)}</p><ul>${arr(p.sugestoes).map(x=>{ const m=PSMid[x.id]; return m?`<li><a href="#psicoterapia-${m.id}"><b>${esc(m.nome)}</b></a>${x.porque?`: ${md(x.porque)}`:''}</li>`:''; }).join('')}</ul>${arr(p.cuidados).length?`<div class="callout"><h3>Cuidados</h3>${lista(p.cuidados)}</div>`:''}</article>`).join('')}</section></div>`;
  } else {
    const d=dg.find(x=>x.condicao===PS_DEC.cond);
    const col=(t,l)=>arr(l).length?`<div><h4>${t}</h4><ul>${arr(l).map(x=>{ const m=PSMid[x.id]; return m?`<li><a href="#psicoterapia-${m.id}">${esc(m.nome)}</a>${x.porque?`: ${md(x.porque)}`:''}</li>`:''; }).join('')}</ul></div>`:'';
    const curado=d?`${d.resumo?`<p class="qi-res">${md(d.resumo)}</p>`:''}${d.alerta?`<div class="callout"><h3>Atenção</h3><p>${md(d.alerta)}</p></div>`:''}`:'';
    const perfis=d&&arr(d.perfis).length?`<details class="qi-perfis"><summary>Escolha por perfil, nesta condição (${d.perfis.length})</summary>${d.perfis.map(p=>`<section class="qi-pf"><h3>${esc(p.perfil)}</h3>${p.descricao?`<p class="muted">${md(p.descricao)}</p>`:''}<div class="qi-cols">${col('Primeira linha',p.primeira_linha)}${col('Alternativas',p.alternativas)}${col('Evitar ou não indicado',p.evitar)}</div>${p.farmaco?`<p><b>E o psicofármaco?</b> ${md(p.farmaco)}</p>`:''}</section>`).join('')}</details>`:'';
    corpo=qiHTML({conds,sel:PS_DEC.cond,base:'#psicoterapias-decisao',itens:qiItens(PSM,PS_DEC.cond,m=>arr(m.indicacoes),m=>'#psicoterapia-'+m.id),curado,extra:nav,rot:'abordagens'}).replace('</section></div>',perfis+'</section></div>');
  }
  M.innerHTML=`<div class="page-h"><h1>Psicoterapias</h1><p>Qual abordagem indicar? Escolha a condição para ver as abordagens em ordem de evidência.</p></div>${psNav('decisao')}${evLegenda()}${corpo}
    <p class="small muted qi-aviso">A indicação depende da avaliação clínica, da preferência do paciente, da gravidade, da comorbidade e do que existe na rede. Este quadro orienta a decisão e não a substitui.</p>`;
  document.title='Qual abordagem indicar? · Psicoterapias · Guia de Psicofármacos';
}
function ivRenderDecisao(extra){
  const M=document.getElementById('main');
  const conds=[...new Set([].concat(IV_DEC.map(d=>d.condicao),...IVM.map(m=>ivInds(m).map(i=>i.condicao))))];
  IV_ST.dec=IV_ST.dec||''; if(extra){ const c=conds.find(x=>slugCond(x)===extra); if(c) IV_ST.dec=c; }
  if(!IV_ST.dec||!conds.includes(IV_ST.dec)) IV_ST.dec=conds.includes('Depressão resistente')?'Depressão resistente':conds[0];
  const d=IV_DEC.find(x=>x.condicao===IV_ST.dec);
  const fluxo=d?`<details class="qi-perfis" open><summary>Fluxograma: quando indicar</summary>${ivDecHTML(d,{semTitulo:true})}</details>`:'';
  const corpo=qiHTML({conds,sel:IV_ST.dec,base:'#intervencoes-decisao',itens:qiItens(IVM,IV_ST.dec,m=>arr(m.indicacoes),m=>'#intervencao-'+m.id),curado:'',rot:'intervenções'}).replace('</section></div>',fluxo+'</section></div>');
  M.innerHTML=`<div class="page-h"><h1>Quando indicar uma intervenção?</h1><p>Escolha a condição para ver as intervenções em ordem de evidência e, quando houver, o fluxograma de conduta.</p></div>${ivNav('decisao')}${evLegenda()}${corpo}`;
  document.title='Quando indicar · Psiquiatria intervencionista · Guia de Psicofármacos';
}

/* ===== comparar: escolha por caixas de seleção dentro da aba ===== */
function cmpCaixas(lista,sel,max,attr,rot){
  return `<details class="cmp-cx noprint" ${sel.length<2?'open':''}><summary>Escolher ${rot} (até ${max}) · ${sel.length} ${sel.length===1?'escolhida':'escolhidas'}</summary><div class="cmp-cx-l">${lista.map(m=>`<label class="${sel.includes(m.id)?'on':''}"><input type="checkbox" ${attr}="${m.id}" ${sel.includes(m.id)?'checked':''}> <span>${esc(m.nome)}</span></label>`).join('')}</div></details>`;
}

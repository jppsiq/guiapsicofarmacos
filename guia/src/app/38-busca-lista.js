/* ---------- BUSCA: lista de sugestões sob o campo ----------
   Abre a partir de 2 letras sem trocar de página; Enter abre o item destacado; Esc fecha.
   Tecla / e Ctrl K (Cmd K no Mac) abrem a busca de qualquer página. No celular, a busca ocupa a tela.
   Campo vazio: abertos recentemente e favoritos. */
const BX_GRUPOS=[
  ['farm','Fármacos','farmacos'],['sec','Ir direto para a seção','farmacos'],['cond','Condições','condicoes'],
  ['ter','Psicoterapias e intervenções','psicoterapias'],['mat','Psicoeducação e materiais','psicoeducacao'],['fer','Ferramentas','interacoes']
];
const BX_ICONE={cond:'condicoes',psi:'psicoterapias',tec:'psicoterapias',iv:'intervencoes',pe:'psicoeducacao',mat:'psicoeducacao',fer:'interacoes',esc:'escalas',cli:'interacoes'};
const BX_SVG={
  cond:'<path d="M4 5h16M4 12h16M4 19h10"/>',
  psi:'<path d="M5 6h14v9H9l-4 4z"/>', tec:'<path d="M5 6h14v9H9l-4 4z"/>',
  iv:'<path d="M13 3 6 13h5l-1 8 7-10h-5z"/>',
  pe:'<path d="M7 3h7l4 4v14H7z"/><path d="M13 3v5h5M9.5 13h6M9.5 17h6"/>', mat:'<path d="M7 3h7l4 4v14H7z"/><path d="M13 3v5h5M9.5 13h6M9.5 17h6"/>',
  fer:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  esc:'<path d="M6 4h12v16H6z"/><path d="M9 9h6M9 13h6M9 17h3"/>', cli:'<path d="M12 4 3 20h18z"/><path d="M12 10v4M12 17v.5"/>',
  sec:'<path d="M5 12h12M13 7l5 5-5 5"/>', rec:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', fav:'<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  itx:'<path d="M12 4 3 20h18z"/><path d="M12 10v4M12 17v.5"/>', farm:'<rect x="2.5" y="8" width="19" height="8" rx="4"/><path d="M12 8v8"/>'
};
const bxIc=(k,area)=>`<span class="bx-ic" style="--ic:var(--ar-${area||BX_ICONE[k]||'farmacos'})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${BX_SVG[k]||BX_SVG.farm}</svg></span>`;
/* grifa as letras encontradas (início de palavra; com 3 letras ou mais, também no meio) */
function bxGrifa(texto,q){
  const t=String(texto||''); const ws=BQ.tok(q).filter(w=>w.length>=2); if(!ws.length) return esc(t);
  let n='', mapa=[]; for(let i=0;i<t.length;i++){ const c=norm(t[i]).replace(/[^a-z0-9]/g,' ')||' '; for(const ch of c.slice(0,1)){ n+=ch; mapa.push(i); } }
  const marca=new Array(t.length).fill(false);
  ws.forEach(w=>{ let achou=false; for(let i=0;i<=n.length-w.length;i++){ if(n.startsWith(w,i)&&(i===0||n[i-1]===' ')){ for(let k=0;k<w.length;k++) marca[mapa[i+k]]=true; achou=true; } }
    if(!achou&&w.length>=3){ const i=n.indexOf(w); if(i>=0) for(let k=0;k<w.length;k++) marca[mapa[i+k]]=true; } });
  let o='', aberto=false; for(let i=0;i<t.length;i++){ if(marca[i]&&!aberto){ o+='<mark class="bx-m">'; aberto=true; } if(!marca[i]&&aberto){ o+='</mark>'; aberto=false; } o+=esc(t[i]); }
  return o+(aberto?'</mark>':'');
}
const bxRec=f=>{ const r=f.receita?`<span class="rec rec-${esc(String(f.receita).toLowerCase().replace(/[^a-z0-9]/g,''))}" title="${esc(f.receita_nota||'Tipo de receita')}">${esc(f.receita)}</span>`:''; return r+(f.rename?'<span class="bx-rn" title="Consta na RENAME">RENAME</span>':''); };
function bxItemFarm(f,q,sub,href){
  const ap=apPrincipal(f);
  return {href:href||'#ficha-'+f.id, html:`<span class="bx-ic bx-pill">${ap?pillSVG(ap,true):bxIc('farm','farmacos')}</span><span class="bx-tx"><b>${bxGrifa(f.nome,q)}</b><small>${sub!=null?esc(sub):esc(clsName(f.classe)+(f.subclasse?' › '+subBase(f):''))+(arr(f.nomes_comerciais).length?' · '+bxGrifa(arr(f.nomes_comerciais).slice(0,3).join(', '),q):'')}</small></span><span class="bx-ld">${bxRec(f)}</span>`};
}
function bxItemDoc(d,q){
  const k=d.tipo, imp=(k==='pe'||k==='mat')&&d.imprime;
  const acao=imp?`<span class="bx-imp" data-bximp="${esc(d.href)}" aria-hidden="true">Imprimir</span>`:'';
  if(k==='cli') return {acao:'itx:'+d.cid, html:`${bxIc('cli')}<span class="bx-tx"><b>${bxGrifa(d.t,q)}</b><small>${esc(d.sub)}. Sem ficha própria: abre no verificador de interações</small></span>`};
  return {href:d.href, html:`${bxIc(k)}<span class="bx-tx"><b>${bxGrifa(d.t,q)}</b><small>${esc(d.sub||'')}</small></span><span class="bx-ld">${acao}</span>`};
}
/* ícone e cor de cada tarefa sugerida */
const BX_TAREFA={itx:['itx','interacoes'],eq:['fer','equivalencias'],tr:['fer','trocas'],cmp:['fer','comparar'],farm:['farm','farmacos'],cond:['cond','condicoes'],psi:['psi','psicoterapias'],iv:['iv','intervencoes']};
const bxSev=g=>g?`<span class="sev ${g}">${g}</span>`:'';
/* equivalentes de uma dose: cada fármaco é uma opção da lista */
const eqCel=c=>`<span>${esc(c.nome)}</span><b>${brPt(c.v)} ${esc(c.un)}</b>${c.acima?`<small>acima da máxima da ficha (${brPt(c.mx)} mg)</small>`:''}`;
const bxTodosTx=n=>n===1?'Ver 1 resultado':`Ver todos os ${n} resultados`;
/* monta a lista: grupos, itens e total de resultados */
function bxMonta(q){
  const P=buscaPlano(q), R=P.R, A=P.A, O=P.O, ids=P.M.ids; const grupos={};
  const topo=P.topo.map((x,i)=>({acao:x.acao,href:x.href,html:`${bxIc(BX_TAREFA[x.k][0],BX_TAREFA[x.k][1])}<span class="bx-tx bx-inteiro"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><span class="bx-ld">${bxSev(x.g)}</span>`,destaque:i===0,cel:arr(x.cel).map(c=>({href:c.href,cel:true,html:eqCel(c)})),mais:x.mais,rot:x.rot}));
  /* fármacos: pelo nome e pelo nome comercial; sinônimos e outras palavras do nome só quando nenhum outro item casa pelo título;
     pelos demais campos (indicação, efeito adverso), com o motivo, só quando nada casa pelo nome nem pelo título */
  const temTitulo=Object.entries(O).some(([k,l])=>k!=='cli'&&l.some(x=>x.campo===0&&x.nivel<=1));
  const fA=R.res.filter(r=>r.campo<=1), fB=R.res.filter(r=>r.campo===2);
  let fs=fA.concat(!fA.length||!temTitulo?fB:[]);
  const porOutro=P.filtro||(!fs.length&&!temTitulo); if(porOutro) fs=R.res;
  grupos.farm=fs.slice(0,4).map(r=>bxItemFarm(r.f,q,porOutro&&r.why?r.why:null,r.alvo?'#ficha-'+r.f.id+'~'+r.alvo:null));
  /* direto na seção ou no trecho da ficha */
  grupos.sec=P.secs.slice(0,4).map((s,i)=>({href:s.href,html:`${bxIc('sec','farmacos')}<span class="bx-tx bx-inteiro"><b>${esc(s.t)}</b><small>${s.nv?esc(NV_TX[s.nv]||s.nv)+'. ':''}${esc(btCorta(s.sub,152))}</small></span>`,destaque:i===0&&(!topo.length||P.secsAntes)}));
  grupos.cond=(O.cond||[]).slice(0,4).map(({d})=>bxItemDoc({...d,sub:brPrimeira(d.t)||d.sub},q));
  grupos.ter=[].concat(O.psi||[],O.iv||[],O.tec||[]).sort((a,b)=>a.v-b.v).slice(0,4).map(({d})=>bxItemDoc(d,q));
  grupos.mat=[].concat(O.pe||[],O.mat||[]).sort((a,b)=>a.v-b.v||(a.d.tipo==='pe'?-1:1)).slice(0,4).map(({d})=>bxItemDoc(d,q));
  grupos.fer=[].concat(O.fer||[],O.esc||[],ids.length>=2?[]:(O.cli||[])).sort((a,b)=>a.v-b.v).slice(0,4).map(({d})=>bxItemDoc(d,q));
  return {topo,grupos,total:P.total,comp:brCompleta(q,P),corr:A.corr,fora:P.fora||[],secsAntes:P.secsAntes};
}
/* abertos recentemente: rótulo de cada rota */
function bxRotulo(h){
  const r=(()=>{ const x=decodeURIComponent(String(h||'').replace(/^#/,'')).split('~')[0]; const i=x.indexOf('-'); return i<0?{v:x}:{v:x.slice(0,i),arg:x.slice(i+1)}; })();
  const sub=String(r.arg||'').split('--');
  if(r.v==='ficha'&&byId[r.arg]) return {t:byId[r.arg].nome,s:clsName(byId[r.arg].classe),k:'farm',f:byId[r.arg]};
  if(r.v==='condicao'&&COND_SLUG[r.arg]) return {t:COND_SLUG[r.arg],s:'Condição',k:'cond'};
  if(r.v==='psicoterapia'&&PSMid[sub[0]]&&!PSMid[sub[0]]._iv) return {t:PSMid[sub[0]].nome,s:'Psicoterapia',k:'psi'};
  if(r.v==='intervencao'&&typeof IVid!=='undefined'&&IVid[sub[0]]) return {t:IVid[sub[0]].nome,s:'Intervenção',k:'iv'};
  if(r.v==='psico'){ const g=COND_SLUG[sub[0]]; const s=g&&arr(PE[g]).find(x=>x.id===sub[1]); if(s) return {t:s.titulo,s:'Psicoeducação · '+g,k:'pe'}; }
  if(r.v==='material'){ const m=PSMid[sub[0]]; const x=m&&arr(m.materiais).find(y=>y.id===sub[1]); if(x) return {t:x.titulo||x.nome,s:'Material · '+(arr(m.siglas)[0]||m.nome_curto||m.nome),k:'mat'}; }
  if(r.v==='escalas'&&r.arg&&typeof ESC_NOMES!=='undefined'&&ESC_NOMES[r.arg]) return {t:ESC_NOMES[r.arg],s:'Escala',k:'esc'};
  const fer={interacoes:'Verificar interações',comparar:'Comparar fármacos',trocas:'Guia de trocas',equivalencias:'Equivalência de doses',escalas:'Escalas',condicoes:'Condições',psicoterapias:'Psicoterapias',intervencoes:'Intervenções',psicoeducacao:'Psicoeducação',referencias:'Referências',sobre:'Sobre o guia'};
  if(fer[r.v]&&!r.arg) return {t:fer[r.v],s:'Página',k:'fer'};
  return null;
}
function bxRegistra(){
  const h=location.hash.split('~')[0].split('?')[0]; const rot=bxRotulo(h); if(!rot) return;
  const l=store.get('recentes',[]).filter(x=>x.h!==h); l.unshift({h}); store.set('recentes',l.slice(0,10));
}
function bxRecentes(n){ return store.get('recentes',[]).map(x=>({h:x.h,r:bxRotulo(x.h)})).filter(x=>x.r).slice(0,n); }
function bxFavoritos(n){
  const l=[]; [...S.fav].forEach(id=>{ if(byId[id]) l.push({h:'#ficha-'+id,r:{t:byId[id].nome,s:clsName(byId[id].classe),k:'farm',f:byId[id]}});
    else if(id.startsWith('psi:')&&PSMid[id.slice(4)]) l.push({h:'#psicoterapia-'+id.slice(4),r:{t:PSMid[id.slice(4)].nome,s:'Psicoterapia',k:'psi'}});
    else if(id.startsWith('int:')&&typeof IVid!=='undefined'&&IVid[id.slice(4)]) l.push({h:'#intervencao-'+id.slice(4),r:{t:IVid[id.slice(4)].nome,s:'Intervenção',k:'iv'}}); });
  return l.slice(0,n);
}
const bxItemRot=x=>({href:x.h,html:x.r.f?bxItemFarm(x.r.f,'',x.r.s).html:`${bxIc(x.r.k)}<span class="bx-tx"><b>${esc(x.r.t)}</b><small>${esc(x.r.s)}</small></span>`});

const BX_EXEMPLOS=['diazepam 10 mg','sertralina para venlafaxina','antidepressivo na gravidez','clozapina neutrófilos'];
/* ---------- componente: liga a lista a um campo de busca ---------- */
let BX_SEQ=0;
function bxLiga(inp,{tela}={}){
  if(!inp||inp.dataset.bx) return; inp.dataset.bx='1';
  const n=++BX_SEQ, lid='bx-lista-'+n;
  const caixa=inp.closest('.search')||inp.parentElement;
  const box=document.createElement('div'); box.className='bx'; box.id=lid+'-caixa'; box.hidden=true;
  box.innerHTML=`<div class="bx-comp" hidden></div><div class="bx-l" role="listbox" id="${lid}" aria-label="Sugestões da busca"></div><div class="bx-rod"></div><div class="bx-vivo" aria-live="polite" role="status"></div>`;
  caixa.appendChild(box);
  inp.setAttribute('role','combobox'); inp.setAttribute('aria-autocomplete','list'); inp.setAttribute('aria-expanded','false'); inp.setAttribute('aria-controls',lid);
  const L=box.querySelector('.bx-l'), C=box.querySelector('.bx-comp'), Rd=box.querySelector('.bx-rod'), V=box.querySelector('.bx-vivo');
  let itens=[], ativo=-1, vt=0;
  const fecha=()=>{ box.hidden=true; inp.setAttribute('aria-expanded','false'); inp.removeAttribute('aria-activedescendant'); ativo=-1; };
  /* "Ver todos" fica no rodapé, fora da lista na tela, mas conta como a última opção dela */
  const abre=()=>{ const T=Rd.querySelector('.bx-todos'); if(itens.length) L.setAttribute('role','listbox'); else L.removeAttribute('role'); if(T) L.setAttribute('aria-owns',T.id); else L.removeAttribute('aria-owns'); box.hidden=false; inp.setAttribute('aria-expanded','true'); };
  const marca=i=>{ ativo=i; box.querySelectorAll('[role=option]').forEach(el=>{ const on=el.id===lid+'-o'+i; el.classList.toggle('on',on); el.setAttribute('aria-selected',String(on)); });
    const el=document.getElementById(lid+'-o'+i); if(el){ inp.setAttribute('aria-activedescendant',el.id); el.scrollIntoView({block:'nearest'}); } else inp.removeAttribute('aria-activedescendant'); };
  const opc=(it,i)=>`<a class="${it.cel===true?'bx-eqc':'bx-i'}${it.destaque?' bx-dest':''}" role="option" aria-selected="false" id="${lid}-o${i}" ${it.href?`href="${esc(it.href)}"`:'href="#" data-bxacao="'+esc(it.acao)+'"'}>${it.html}</a>`;
  /* na grade de equivalências, as setas para cima e para baixo andam por linha */
  const vizinho=p=>{ const el=i=>document.getElementById(lid+'-o'+i), at=el(ativo); let i=ativo+p; if(!at||!itens[i]||itens[ativo].cel!==true||itens[i].cel!==true) return i;
    const y=at.offsetTop, x=at.offsetLeft; let fim=i; while(itens[i]&&itens[i].cel===true){ const o=el(i); if(o.offsetTop!==y&&o.offsetLeft===x) return i; fim=i; i+=p; } return p>0||fim===ativo?i:i; };
  function desenha(){
    const q=inp.value.trim(); itens=[]; let h='';
    if(q.length<2){
      const rec=bxRecentes(10), fav=bxFavoritos(5);
      C.innerHTML=q.length?'':`<span class="bx-ck">Experimente</span>${BX_EXEMPLOS.map(x=>`<button type="button" class="bx-c" data-bxc="${esc(x)}">${esc(x)}</button>`).join('')}`; C.hidden=!!q.length; C.classList.add('bx-exs');
      if(rec.length){ h+=`<div class="bx-g" role="presentation"><div class="bx-gh" role="presentation"><span class="bx-pt" style="--ic:var(--ar-sobre)"></span>Abertos recentemente</div>`; rec.forEach(x=>{ itens.push(bxItemRot(x)); h+=opc(itens[itens.length-1],itens.length-1); }); h+='</div>'; }
      if(fav.length){ h+=`<div class="bx-g" role="presentation"><div class="bx-gh" role="presentation"><span class="bx-pt" style="--ic:var(--ar-favoritos)"></span>Favoritos</div>`; fav.forEach(x=>{ itens.push(bxItemRot(x)); h+=opc(itens[itens.length-1],itens.length-1); }); h+='</div>'; }
      if(!h){ h=`<p class="bx-vazio">${q.length?'Digite mais uma letra.':'Escreva um fármaco, uma condição ou uma pergunta curta. Com a dose, aparecem as equivalências; com dois fármacos, a equivalência e as interações.'}</p>`; }
      L.innerHTML=h; Rd.innerHTML=bxDicas(); abre(); V.textContent=''; return;
    }
    const M=bxMonta(q); C.classList.remove('bx-exs');
    C.innerHTML=M.comp.length?`<span class="bx-ck">Completar</span>${M.comp.map(c=>`<button type="button" class="bx-c" data-bxc="${esc(c)}">${bxGrifa(c,q)}</button>`).join('')}`:''; C.hidden=!M.comp.length;
    if(M.corr.length) h+=`<p class="bx-corr">Mostrando resultados para <b>${M.corr.map(c=>esc(c[1])).join(', ')}</b>.</p>`;
    if(M.fora.length) h+=`<p class="bx-corr">Nada com todas as palavras. Resultados sem <b>${M.fora.map(esc).join(' ')}</b>.</p>`;
    const poeTopo=()=>M.topo.forEach(it=>{ itens.push(it); h+=opc(it,itens.length-1);
      if(it.cel.length){ h+=`<div class="bx-eq" role="presentation">`; it.cel.forEach(c=>{ itens.push(c); h+=opc(c,itens.length-1); }); h+='</div>'; if(it.mais) h+=`<p class="bx-eqm">Mais ${it.mais} na calculadora.</p>`; } });
    if(!M.secsAntes) poeTopo();
    BX_GRUPOS.forEach(([k,rot,area],ig)=>{ if(M.secsAntes&&ig===2) poeTopo(); const l=M.grupos[k]||[]; if(!l.length) return;
      h+=`<div class="bx-g" role="presentation"><div class="bx-gh" role="presentation"><span class="bx-pt" style="--ic:var(--ar-${area})"></span>${rot}</div>`;
      l.forEach(it=>{ itens.push(it); h+=opc(it,itens.length-1); }); h+='</div>'; });
    { const sf=BQ.tok(q).find(w=>BQ.foraDoGuia.has(w)); if(sf&&M.fora.map(x=>norm(x)).includes(sf)||(sf&&!itens.length)) h=`<p class="bx-corr"><b>${esc(sf.replace(/^./,c=>c.toUpperCase()))}</b> não tem ficha neste guia.</p>`+h; }
    if(!itens.length) h+=`<p class="bx-vazio">Nada encontrado para “${esc(q)}”. Tente o nome genérico, um nome comercial ou uma condição.</p>`;
    const todos={href:'#lista',todos:true,html:`<span class="bx-tx"><b>${bxTodosTx(M.total)}</b></span>`};
    if(M.total){ itens.push(todos); }
    L.innerHTML=h; Rd.innerHTML=`${bxDicas()}${M.total?`<a class="bx-todos" role="option" aria-selected="false" id="${lid}-o${itens.length-1}" href="#lista" data-bxtodos="1">${bxTodosTx(M.total)}</a>`:''}`;
    abre(); const d=itens.findIndex(it=>it.destaque); marca(d>=0?d:0);
    clearTimeout(vt); vt=setTimeout(()=>{ V.textContent=M.total?`${M.total} ${M.total===1?'resultado':'resultados'}. Use as setas para escolher.`:'Nenhum resultado.'; },400);
  }
  function vai(i){
    const it=itens[i]; const q=inp.value.trim();
    if(!it){ if(q){ S.q=q; fecha(); if(tela) tela(false); if(location.hash==='#lista') renderLista(); else location.hash='lista'; } return; }
    fecha(); if(tela) tela(false); inp.blur();
    if(it.todos){ S.q=q; S.filtros={classe:'',indicacao:'',pop:'',ae:[],fav:false}; const t=document.getElementById('q'); if(t) t.value=q; if(location.hash==='#lista') renderLista(); else location.hash='lista'; return; }
    if(it.acao){ buscaAcao(it.acao); return; }
    if(it.href){ if(location.hash===it.href) render(); else location.hash=it.href.slice(1); }
  }
  inp.addEventListener('input',()=>{ desenha(); });
  inp.addEventListener('focus',()=>{ if(tela&&window.innerWidth<768&&!inp.closest('.bx-tela')){ tela(true); return; } desenha(); });
  inp.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){ e.preventDefault(); if(box.hidden) desenha(); marca(Math.min(itens.length-1,vizinho(1))); }
    else if(e.key==='ArrowUp'){ e.preventDefault(); marca(Math.max(0,vizinho(-1))); }
    else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&itens[ativo]&&itens[ativo].cel===true){ const n=ativo+(e.key==='ArrowRight'?1:-1); if(itens[n]&&itens[n].cel===true){ e.preventDefault(); marca(n); } }
    else if(e.key==='Enter'){ e.preventDefault(); if(inp.value.trim().length<2&&ativo<0) return; vai(ativo>=0?ativo:0); }
    else if(e.key==='Escape'){ if(!box.hidden){ e.preventDefault(); fecha(); } else { inp.blur(); if(tela) tela(false); } }
  });
  box.addEventListener('mousedown',e=>{ if(e.target.closest('a,button')) e.preventDefault(); });
  box.addEventListener('click',e=>{
    const c=e.target.closest('[data-bxc]'); if(c){ inp.value=c.dataset.bxc; desenha(); inp.focus(); return; }
    const p=e.target.closest('[data-bximp]'); if(p){ e.preventDefault(); e.stopPropagation(); fecha(); if(tela) tela(false); bxImprime(p.dataset.bximp); return; }
    const t=e.target.closest('[data-bxtodos]'); if(t){ e.preventDefault(); vai(itens.length-1); return; }
    const a=e.target.closest('.bx-i,.bx-eqc'); if(a){ e.preventDefault(); vai(+a.id.split('-o').pop()); }
  });
  box.addEventListener('mousemove',e=>{ const a=e.target.closest('[role=option]'); if(a){ const i=+a.id.split('-o').pop(); if(i!==ativo) marca(i); } });
  document.addEventListener('mousedown',e=>{ if(!box.hidden&&!box.contains(e.target)&&e.target!==inp&&!e.target.closest('.bx-tela')) fecha(); });
  return {desenha,fecha};
}
const bxDicas=()=>window.matchMedia('(hover: hover)').matches?`<span class="bx-dica"><kbd>↑</kbd><kbd>↓</kbd> escolher <kbd>Enter</kbd> abrir <kbd>Esc</kbd> fechar</span>`:'';
function bxImprime(href){
  const p=href.replace(/^#/,'').split('-'); const tipo=p.shift(); const arg=p.join('-'); const [a,b]=arg.split('--');
  if(tipo==='material'&&!a.startsWith('psico-')){ const m=PSMid[a]; const x=m&&arr(m.materiais).find(y=>y.id===b); if(x){ carregaArea(m._iv?'intervencoes':'psicoterapias').then(()=>psPrintLay([mtLay(m,x)])).catch(()=>toast('Não foi possível abrir o material agora.')); return; } }
  location.hash=href.slice(1); carregaArea('psicoeducacao').then(()=>setTimeout(()=>{ if(typeof imprimirPE==='function') imprimirPE(); },400)).catch(()=>{});
}
/* busca em tela cheia no celular */
function bxTela(abrir){
  let T=document.getElementById('bx-tela');
  if(!abrir){ if(T){ T.hidden=true; document.documentElement.classList.remove('bx-tela-on'); } return; }
  if(!T){ T=document.createElement('div'); T.id='bx-tela'; T.className='bx-tela'; T.setAttribute('role','dialog'); T.setAttribute('aria-modal','true'); T.setAttribute('aria-label','Buscar no guia');
    T.innerHTML=`<div class="bx-tela-h"><button type="button" class="iconbtn bx-volta" aria-label="Voltar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="search">${I.search}<input id="q-tela" type="search" autocomplete="off" enterkeyhint="search" placeholder="Fármaco, condição ou técnica" aria-label="Buscar no guia"></div></div>`;
    document.body.appendChild(T); T.querySelector('.bx-volta').onclick=()=>bxTela(false);
    bxLiga(T.querySelector('#q-tela'),{tela:bxTela}); }
  T.hidden=false; document.documentElement.classList.add('bx-tela-on');
  const i=T.querySelector('#q-tela'); const q=document.getElementById('q'); if(q&&q.value&&!i.value) i.value=q.value; if(q) q.blur();
  setTimeout(()=>{ i.focus(); i.dispatchEvent(new Event('input')); },30);
}
/* abre a busca: / e Ctrl K ou Cmd K */
function bxAbreBusca(){ if(window.innerWidth<768){ bxTela(true); return; } const q=document.getElementById('hq')||document.getElementById('q'); if(q){ q.focus(); q.select(); } }
document.addEventListener('keydown',e=>{
  const k=(e.key||'').toLowerCase(); const emCampo=/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')||(document.activeElement&&document.activeElement.isContentEditable);
  if((e.ctrlKey||e.metaKey)&&k==='k'){ e.preventDefault(); e.stopImmediatePropagation(); bxAbreBusca(); }
  else if(e.key==='/'&&!emCampo&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); e.stopImmediatePropagation(); bxAbreBusca(); }
},true);
window.addEventListener('hashchange',()=>{ bxRegistra(); bxTela(false); });
setTimeout(bxRegistra,0);
/* para os testes automáticos */
window.guiaBusca={trechos:id=>btTrechos(byId[id]).map(t=>[t.sec,t.rot,btAlvo(t.x)]),ids:()=>F.map(f=>f.id),frases:()=>F.flatMap(f=>SECOES.map(([s])=>[f.id,s,fichaFrase(f,s)])),plano:q=>buscaPlano(q),monta:bxMonta,farmacos:q=>BQ.farmacos(q).res.map(r=>r.f.id)};

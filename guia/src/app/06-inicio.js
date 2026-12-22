/* ---------- INÍCIO ---------- */
function renderInicio(){
  const M=document.getElementById('main');
  const cont=id=>F.filter(f=>f.classe===id||arr(f.classes_secundarias).includes(id));
  const FQ=arr((D.busca||{}).frequentes); const fq=f=>{ const i=FQ.indexOf(f.id); return i<0?999:i; };
  const ex=id=>cont(id).filter(f=>f.classe===id).sort((a,b)=>fq(a)-fq(b)||a.nome.localeCompare(b.nome,'pt')).slice(0,4);
  const rec=bxRecentes(4), fav=bxFavoritos(5);
  const nEsc=Object.keys(typeof ESC_NOMES!=='undefined'?ESC_NOMES:{}).length;
  const EXEMPLOS=['diazepam 10 mg','sertralina para venlafaxina','clozapina e fluvoxamina','antidepressivo na gravidez','lítio renal','QTc'];
  const FERR=[['interacoes','Verificar interações','Dois ou mais fármacos, por gravidade',I.alert],['comparar','Comparar','Até quatro fármacos lado a lado',I.cols],['trocas','Trocar','Esquemas de troca, depósito e desmame',I.swap],['equivalencias','Equivalência de doses','Conversão entre fármacos da mesma classe',I.scale],['escalas','Escalas',`${nEsc} instrumentos com escore`,I.lista||I.cols]];
  const TEMAS=[['condicoes','Condições',`${Object.keys(COND).length} condições`,'condicoes'],['psicoterapias','Psicoterapias',`${PSM.length} abordagens`,'psicoterapias'],['intervencoes','Intervenções',`${typeof IVM!=='undefined'?IVM.length:0} intervenções`,'intervencoes'],['psicoeducacao','Psicoeducação e materiais',`${PE_N} fichas para pacientes e famílias`,'psicoeducacao']];
  const itemRot=x=>`<a class="in-it" href="${x.h}">${x.r.f?`<span class="in-pt" style="--cc:${clsColor(x.r.f.classe)}"></span>`:`<span class="in-pt" style="--cc:var(--ar-${BX_ICONE[x.r.k]||'sobre'})"></span>`}<span><b>${esc(x.r.t)}</b><small>${esc(x.r.s)}</small></span></a>`;
  M.innerHTML=`<h1 class="sr-only">Guia de Psicofármacos</h1>
  <section class="in-busca" role="search">
    <div class="search in-campo">${I.search}<input id="hq" type="search" placeholder="Buscar fármaco, condição, efeito adverso ou técnica" autocomplete="off" aria-label="Buscar no guia" enterkeyhint="search"><kbd class="bx-k" aria-hidden="true">/</kbd></div>
    <div class="in-ex"><span>Exemplos</span>${EXEMPLOS.map(q=>`<button type="button" class="in-exb" data-exq="${esc(q)}">${esc(q)}</button>`).join('')}</div>
  </section>
  <div class="in-dupla">
    <section class="in-bloco"><h2 class="in-h">Continuar</h2>${rec.length?`<div class="in-its">${rec.map(itemRot).join('')}</div>`:'<p class="in-vazio">As páginas que você abrir aparecem aqui.</p>'}</section>
    <section class="in-bloco"><h2 class="in-h">Favoritos${fav.length?`<a href="#favoritos">Ver todos</a>`:''}</h2>${fav.length?`<div class="in-its">${fav.map(itemRot).join('')}</div>`:'<p class="in-vazio">Toque na estrela de uma ficha para guardá-la aqui.</p>'}</section>
  </div>
  <section class="in-ferr" aria-label="Ferramentas">${FERR.map(([k,t,d,ic])=>`<a href="#${k}" style="--ic:var(--ar-${k})"><span class="in-ic">${ic}</span><b>${t}</b><small>${d}</small></a>`).join('')}</section>
  <section class="in-sec"><h2 class="in-h">Fármacos por classe</h2><div class="in-cls">${D.classes.map(c=>{ const l=cont(c.id); return `<a href="#lista?classe=${c.id}"><span class="in-pt" style="--cc:var(--c-${c.cor})"></span><span class="in-cn"><b>${esc(c.nome)}</b><span class="in-n">${l.length}</span></span><small>${ex(c.id).map(f=>esc(f.nome)).join(', ')}</small></a>`; }).join('')}</div></section>
  <section class="in-sec"><h2 class="in-h">Por tema</h2><div class="in-temas">${TEMAS.map(([k,t,d,a])=>`<a href="#${k}"><span class="in-pt" style="--cc:var(--ar-${a})"></span><b>${t}</b><small>${d}</small></a>`).join('')}</div></section>
  <section class="perola-l" id="perola">${perolaHTML()}</section>`;
  const hq=document.getElementById('hq');
  bxLiga(hq,{tela:bxTela});
  M.querySelectorAll('[data-exq]').forEach(b=>b.addEventListener('click',()=>{ if(window.innerWidth<768){ bxTela(true); const t=document.getElementById('q-tela'); if(t){ t.value=b.dataset.exq; t.dispatchEvent(new Event('input')); } return; } hq.value=b.dataset.exq; hq.focus(); hq.dispatchEvent(new Event('input')); }));
}


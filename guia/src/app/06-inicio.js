/* ---------- INÍCIO ---------- */
function renderInicio(){
  const M=document.getElementById('main');
  const n = F.length, nc=D.classes.length;
  const pl=(n,s,p)=>`${n} ${n===1?s:p}`;
  const cont = id => F.filter(f=>f.classe===id||arr(f.classes_secundarias).includes(id)).length;
  M.innerHTML = `
  <section class="hero2">
    <div class="eyebrow">Psicofarmacologia clínica · Brasil</div>
    <span class="hero-luz" aria-hidden="true"></span><h1>Da dúvida à <span class="nw"><em>conduta</em>,</span><br class="br-d"> em segundos.</h1><p class="hero-sub">${n} fármacos, ${Object.keys(COND).length} condições, ${PSM.length} psicoterapias e intervenções. Doses, interações e trocas para o consultório e a enfermaria.</p>
    <form class="hero-busca" id="hb" role="search"><div class="search">${I.search}<input id="hq" type="search" placeholder="Buscar fármaco, nome comercial, indicação, efeito adverso, psicoterapia ou intervenção" autocomplete="off" aria-label="Buscar no guia" enterkeyhint="search"></div><button class="btn primario" type="submit">Buscar</button></form>
    <div class="hero-ex"><span class="small muted">Experimente:</span>
      <a class="fchip" href="#lista" data-q="sertralina">sertralina</a>
      <a class="fchip" href="#lista" data-q="insônia">insônia</a>
      <a class="fchip" href="#lista" data-q="ganho de peso">ganho de peso</a>
      <a class="fchip" href="#lista" data-q="gravidez">gravidez</a>
      <a class="fchip" href="#lista" data-q="lítio renal">lítio renal</a>
      <a class="fchip" href="#lista" data-q="QTc">QTc</a>
    </div>
  </section>
  <h2 class="sec">Ferramentas</h2>
  <div class="tools">
    <a class="tool" href="#interacoes">${I.alert}<div><b>Verificar interações</b><span>Dois ou mais fármacos, por gravidade</span></div></a>
    <a class="tool" href="#comparar">${I.cols}<div><b>Comparar lado a lado</b><span>Até quatro fármacos, com perfil de efeitos</span></div></a>
    <a class="tool" href="#trocas">${I.swap}<div><b>Guia de trocas</b><span>Antidepressivos, antipsicóticos e depósito</span></div></a>
    <a class="tool" href="#equivalencias">${I.scale}<div><b>Equivalência de doses</b><span>Antipsicóticos, benzodiazepínicos, antidepressivos</span></div></a>
    <a class="tool" href="#condicoes">${I.search}<div><b>Condições e usos clínicos</b><span>${Object.keys(COND).length} condições, com usos fora de bula e grau de evidência</span></div></a>
    <a class="tool" href="#psicoterapias">${IC.psi}<div><b>Psicoterapias</b><span>${PSM.length} abordagens, técnicas passo a passo, materiais para imprimir e combinação com fármacos</span></div></a>
    <a class="tool" href="#intervencoes">${IC.iv}<div><b>Psiquiatria intervencionista</b><span>${IVM.length} intervenções: ECT, EMT, cetamina, neuromodulação, com técnica, monitorização e situação no Brasil</span></div></a>
    <a class="tool" href="#escalas">${I.lista||I.cols}<div><b>Escalas</b><span>${Object.keys(ESC_NOMES).length} instrumentos com escore e interpretação</span></div></a>
    <a class="tool" href="#psicoeducacao">${I.pdf}<div><b>Psicoeducação</b><span>${PE_N} fichas para pacientes e famílias, prontas para imprimir</span></div></a>
  </div>
  ${inicioExtra()}
  <h2 class="sec">Fármacos por classe</h2>
  <div class="classes">${D.classes.map(c=>`<a class="ccard" href="#classe-${c.id}" style="--cc:var(--c-${c.cor})"><span class="n">${pl(cont(c.id),'fármaco','fármacos')}</span><h3>${esc(c.nome)}</h3><p>${esc(c.resumo||'')}</p></a>`).join('')}</div>
  ${[...S.fav].some(id=>byId[id])?`<h2 class="sec">Favoritos</h2>${listaHTML([...S.fav].filter(id=>byId[id]).map(id=>({f:byId[id]})))}`:''}${psiFavoritos()}${ivFavoritos()}
  <p class="revisao small muted">${n} fichas em ${nc} classes e ${arr(D.pares).length} pares de interação cadastrados. Dados revisados em ${esc(D.meta.revisao||'')}. <a href="#sobre">Fontes e método</a>.</p>`;
  const buscar_=q=>{ S.q=q; const t=document.getElementById('q'); if(t) t.value=q; if(location.hash==='#lista') renderLista(); else location.hash='lista'; };
  document.getElementById('hb').addEventListener('submit',e=>{ e.preventDefault(); const v=document.getElementById('hq').value.trim(); if(v) buscar_(v); });
  M.querySelectorAll('[data-q]').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); buscar_(a.dataset.q); }));
}


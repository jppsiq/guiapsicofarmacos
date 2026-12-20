/* ---------- PÁGINA INICIAL: o que é o guia, pérola do dia e casos prontos ---------- */
const PEROLAS=(()=>{ const l=[]; F.forEach(f=>arr((f.pratica||{}).perolas).forEach(t=>l.push({f,t}))); return l; })();
let perolaI=null;
function perolaHTML(){
  if(!PEROLAS.length) return '';
  if(perolaI===null) perolaI=Math.floor(Date.now()/864e5)%PEROLAS.length;
  const {f,t}=PEROLAS[perolaI];
  return `<span class="pd-k">Pérola clínica do dia</span><blockquote class="pd-t">${md(t)}</blockquote>
    <div class="pd-f"><a class="pd-farm" href="#ficha-${f.id}" style="--cc:${clsColor(f.classe)}"><i></i><b>${esc(f.nome)}</b><span>${esc(clsName(f.classe))}</span></a>
    <button type="button" class="btn pd-outra" data-perola="1">${I.swap||''}Outra pérola</button></div>`;
}
const CASOS_CMP=[['Sertralina × escitalopram',['sertralina','escitalopram']],['Olanzapina × aripiprazol × quetiapina',['olanzapina','aripiprazol','quetiapina']],['Clonazepam × alprazolam × lorazepam',['clonazepam','alprazolam','lorazepam']],['Lítio × valproato × lamotrigina',['litio','valproato','lamotrigina']]];
function inicioExtra(){
  const nEsc=Object.keys(ESC_NOMES||{}).length, nIv=(typeof IVM!=='undefined'?IVM.length:0);
  const itx=(typeof ITX_EX!=='undefined'?ITX_EX:[]).filter(e=>e[1].every(id=>byAny[id]));
  const cmp=CASOS_CMP.filter(e=>e[1].every(id=>byId[id]));
  return `<section class="ig">
    <div class="ig-txt">
      <span class="ig-k">O que é o guia</span>
      <h2 class="ig-h">Uma referência de bolso para <em>prescrever com segurança</em>.</h2>
      <p class="ig-lead">Consulta rápida de psicofarmacologia clínica, em português e com foco no Brasil: o que está disponível aqui, o que a Anvisa aprova, o que o SUS oferece e qual receita usar. Cada ficha segue a mesma ordem, para que a resposta esteja sempre no mesmo lugar.</p>
      <p class="ig-aviso">${I.alert||''}<span>Ferramenta de apoio à decisão clínica. Não substitui a bula, o julgamento clínico nem as diretrizes vigentes.</span></p>
    </div>
    <div class="ig-g">
      <div class="ig-c"><span class="ig-ic">${IC.psi||''}</span><b>Para quem</b><p>Psiquiatras, residentes, médicos de outras especialidades que prescrevem psicofármacos e equipes de CAPS, enfermaria e emergência.</p></div>
      <div class="ig-c"><span class="ig-ic">${I.lista||''}</span><b>O que reúne</b><p>${F.length} fichas de fármacos, ${Object.keys(COND).length} condições, ${PSM.length} psicoterapias, ${nIv} intervenções, ${nEsc} escalas e ${PE_N} fichas de psicoeducação, com figuras e fluxogramas.</p></div>
      <div class="ig-c"><span class="ig-ic">${I.search||''}</span><b>Como usar</b><p>Busque pelo nome, pela condição ou pelo efeito adverso. Use as ferramentas para combinações, trocas e equivalências, e imprima o cartão de uma página ou a ficha para o paciente.</p></div>
      <div class="ig-c"><span class="ig-ic">${I.book||I.pdf||''}</span><b>De onde vêm os dados</b><p>Bulas da Anvisa, Stahl, Maudsley, diretrizes (CANMAT, NICE, APA, ABP, WFSBP), RENAME e PCDT do Ministério da Saúde. Revisão de ${esc(D.meta.revisao||'')}. <a href="#sobre">Fontes e método</a></p></div>
    </div>
  </section>
  <div class="pd-row">
    <section class="pdia" id="perola">${perolaHTML()}</section>
    <section class="cp">
      <span class="pd-k">Casos prontos</span>
      <p class="cp-s">Um toque abre a ferramenta já preenchida.</p>
      ${itx.length?`<div class="cp-g"><span class="cp-t"><i class="ar-interacoes"></i>Verificar interações</span><div class="cp-l">${itx.map((e,n)=>`<button type="button" class="cp-b" data-caso="itx" data-ids="${e[1].join(',')}">${esc(e[0])}</button>`).join('')}</div></div>`:''}
      ${cmp.length?`<div class="cp-g"><span class="cp-t"><i class="ar-comparar"></i>Comparar lado a lado</span><div class="cp-l">${cmp.map(e=>`<button type="button" class="cp-b" data-caso="cmp" data-ids="${e[1].join(',')}">${esc(e[0])}</button>`).join('')}</div></div>`:''}
    </section>
  </div>`;
}
document.addEventListener('click',e=>{
  const p=e.target.closest('[data-perola]');
  if(p){ if(PEROLAS.length>1){ let k; do{ k=Math.floor(Math.random()*PEROLAS.length); }while(k===perolaI); perolaI=k; } const el=document.getElementById('perola'); if(el){ el.innerHTML=perolaHTML(); el.classList.remove('troca'); void el.offsetWidth; el.classList.add('troca'); } return; }
  const c=e.target.closest('[data-caso]'); if(!c) return;
  const ids=c.dataset.ids.split(',');
  if(c.dataset.caso==='itx'){ S.itx=ids.filter(id=>byAny[id]); if(typeof itxF!=='undefined') itxF={g:new Set(),canal:new Set(),par:null}; saveSets(); counters(); location.hash='interacoes'; }
  else { S.cmp=ids.filter(id=>byId[id]); saveSets(); counters(); location.hash='comparar'; }
});

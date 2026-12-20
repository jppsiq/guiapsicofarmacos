/* ---------- SOBRE: página para o clínico (conteúdo em dados/guia/meta.json) ---------- */
const NV_ROT={preferencial:'preferencial',aceitavel:'aceitável',cautela:'cautela',evitar:'evitar',contraindicado:'contraindicado'};
function renderSobre(){
  const M=document.getElementById('main');
  const S0=(D.meta&&typeof D.meta.sobre==='object')?D.meta.sobre:{};
  const L=S0.legendas||{};
  const nIv=(typeof IVM!=='undefined'?IVM.length:0), nEsc=(typeof ESC_NOMES!=='undefined'?Object.keys(ESC_NOMES).length:0);
  const contas=[[F.length,'fichas de fármacos','#lista'],[Object.keys(COND).length,'condições clínicas','#condicoes'],[PSM.length,'psicoterapias','#psicoterapias'],[nIv,'intervenções','#intervencoes'],[nEsc,'escalas','#escalas'],[typeof PE_N!=='undefined'?PE_N:0,'fichas de psicoeducação','#psicoeducacao']];
  const exemplos=k=>{ const t=F.filter(f=>f.receita===k), b=t.filter(f=>!f.id.includes('-')); const l=(b.length>=4?b:t).slice().sort((x,y)=>x.nome.localeCompare(y.nome,'pt')); l.length=Math.min(l.length,t.length); const n=t.length; return n?`<span class="sb-ex">${n} ${n>1?'fichas':'ficha'}: ${esc(l.slice(0,4).map(f=>f.nome).join(', '))}${n>4?' e outras':''}</span>`:''; };
  const card=(t,corpo,cls)=>`<div class="sb-c ${cls||''}"><h3 class="sb-ct">${t}</h3>${corpo}</div>`;
  const linhas=l=>`<dl class="sb-dl">${l.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  const leg=[
    card('Indicações',linhas(arr(L.indicacao).map(x=>[`<span class="sb-tag ${x.k}">${esc(x.t)}</span>`,esc(x.d)]))),
    card('Papel na conduta',linhas(PAPEL_ORD.filter(k=>(L.papel||{})[k]).map(k=>[`<b>${esc(PAPEL_T[k])}</b>`,esc(L.papel[k])]))),
    card('Nível de evidência',linhas(Object.keys(EVID_T).map(k=>[`<span class="sb-ev">${k}</span><b>${esc(EVID_T[k])}</b>`,esc(EVID_D[k]||'')]))),
    card('Populações especiais',linhas(arr(L.populacoes).map(x=>[`<span class="nv ${x.k}">${esc(NV_ROT[x.k]||x.k)}</span>`,esc(x.d)]))),
    card('Gravidade das interações',linhas(arr(L.gravidade).map(x=>[`<span class="sev ${x.k}">${esc(x.k)}</span>`,esc(x.d)]))),
    card('Perfil de efeitos adversos',`<div class="sb-escala">${arr(L.perfil).map((t,i)=>`<div class="sb-e" style="--n:${i}"><i>${[1,2,3].map(j=>`<b class="${j<=i?'on':''}"></b>`).join('')}</i><span class="mono">${i}</span><small>${esc(t)}</small></div>`).join('')}</div><p class="sb-nota">${esc(L.perfil_nota||'')}</p>`),
    card('Tipos de receita',`<ul class="sb-rec">${arr(L.receitas).map(x=>`<li><span class="sb-rc ${esc(x.cor)}" aria-hidden="true"></span><div><b>${esc(x.k)}</b> <span class="muted">· ${esc(x.t)}${x.cor?', '+esc(x.cor):''}</span><p>${esc(x.d)}</p>${exemplos(x.k)}</div></li>`).join('')}</ul><p class="sb-nota">${esc(L.receitas_nota||'')}</p>`),
    card('Comercialização no Brasil',linhas(arr(L.comercializacao).map(x=>[`<b>${esc(x.t)}</b> <span class="sb-n mono">${F.filter(f=>f.comercializacao===x.k).length}</span>`,esc(x.d)]))),
    card('Selo Stahl',`<p class="sb-p">${typeof ST_TAG!=='undefined'?ST_TAG:''} ${esc(L.stahl||'')}</p>`)
  ].join('');
  const fontes=arr(S0.fontes).map(x=>[x.t,x.d]);
  if(typeof IVX!=='undefined'&&IVX.sobre) fontes.splice(2,0,['Psiquiatria intervencionista',String(IVX.sobre).replace(/^\*\*[^*]+\*\*:?\s*/,'').replace(/^./,c=>c.toUpperCase())]);
  M.innerHTML=`<div class="page-h"><h1>Sobre o guia</h1><p>${esc(S0.lead||'')}</p></div>
  <nav class="sb-nav" aria-label="Nesta página"><a href="#sb-oque">O que é</a><a href="#sb-ler">Como ler as fichas</a><a href="#sb-fontes">Fontes</a><a href="#sb-limites">Limites de uso</a><a href="#sb-uso">No dia a dia</a></nav>
  <section class="sb-sec" id="sb-oque"><h2 class="sb-h">O que é</h2>
    <div class="sb-g3">${arr(S0.destaques).map(x=>`<div class="sb-c"><h3 class="sb-ct">${esc(x.t)}</h3><p class="sb-p">${esc(x.d)}</p></div>`).join('')}<div class="sb-c"><h3 class="sb-ct">Como usar</h3><p class="sb-p">Busque pelo nome, pela condição ou pelo efeito adverso. Use as ferramentas para combinações, trocas e equivalências, e imprima o cartão de uma página ou a ficha para o paciente.</p></div></div>
    <div class="sb-conta">${contas.filter(c=>c[0]).map(([n,t,h])=>`<a href="${h}"><b class="mono">${n}</b><span>${t}</span></a>`).join('')}</div>
    <p class="sb-p sb-ferr">Ferramentas: <a href="#interacoes">verificar interações</a> (com calculadora de QTc), <a href="#comparar">comparar fármacos</a>, <a href="#trocas">guia de trocas</a> e <a href="#equivalencias">equivalência de doses</a>.</p>
  </section>
  <section class="sb-sec" id="sb-ler"><h2 class="sb-h">Como ler as fichas</h2><div class="sb-leg">${leg}</div></section>
  <section class="sb-sec" id="sb-fontes"><h2 class="sb-h">De onde vêm os dados</h2>
    <div class="sb-fontes">${fontes.map(([t,d])=>`<div class="sb-f"><h3 class="sb-ct">${esc(t)}</h3><p class="sb-p">${md(d)}</p></div>`).join('')}</div>
    <p class="sb-rev">Revisão dos dados: <b>${esc(D.meta.revisao||'')}</b>.</p>
  </section>
  <section class="sb-sec" id="sb-limites"><h2 class="sb-h">Limites de uso</h2>
    <ul class="sb-lim">${arr(S0.limites).map(t=>`<li>${I.alert||''}<span>${esc(t)}</span></li>`).join('')}</ul>
  </section>
  <section class="sb-sec" id="sb-uso"><h2 class="sb-h">No dia a dia</h2>
    <div class="sb-g2">${arr(S0.uso).map(x=>`<div class="sb-c"><h3 class="sb-ct">${esc(x.t)}</h3><p class="sb-p">${esc(x.d)}</p></div>`).join('')}</div>
  </section>`;
  M.querySelectorAll('.sb-nav a').forEach(a=>a.onclick=e=>{ e.preventDefault(); const el=document.getElementById(a.getAttribute('href').slice(1)); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); });
}


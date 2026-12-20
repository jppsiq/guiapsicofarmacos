/* ---------- CALCULADORA DE QTc dentro do verificador de interações ---------- */
/* Os valores ficam só na memória desta aba: nada do paciente é gravado. */
const QTC={qt:'',fc:'',sexo:'f',basal:'',fat:new Set()};
const QTC_FAT=[['idade','Idade acima de 65 anos'],['k','Hipocalemia'],['mg','Hipomagnesemia'],['ca','Hipocalcemia'],['card','Cardiopatia estrutural ou insuficiência cardíaca'],['cong','QT longo congênito ou morte súbita na família'],['diur','Uso de diurético'],['elim','Insuficiência hepática ou renal'],['iv','Dose alta ou via intravenosa']];
const QTC_NV=['','baixo','moderado','alto'];
const QTC_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h4l2-5 3 10 3-12 2 7h6"/></svg>';
const QTC_FIG=(()=>{
  const bat=q=>`L${q-50} 150 Q${q-33} 138 ${q-15} 150 L${q} 150 L${q+5} 158 L${q+12} 70 L${q+20} 168 L${q+25} 150 L${q+45} 150 Q${q+75} 110 ${q+100} 150`;
  return `<figure class="qtc-fig"><div class="qtc-fig-sc"><svg viewBox="0 0 640 240" role="img" aria-label="Como medir o QT e o RR no ECG e calcular o QTc de Fridericia">
  <defs><pattern id="qtc-ecg-s" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" class="g-s"/></pattern><pattern id="qtc-ecg-l" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="url(#qtc-ecg-s)"/><path d="M50 0H0V50" class="g-l"/></pattern></defs>
  <rect x="10" y="20" width="620" height="210" rx="6" fill="url(#qtc-ecg-l)" class="g-bg"/>
  <text x="20" y="38" class="t-q">DII</text>
  <path d="M110 150V192M210 150V192M122 70V52M322 70V52" class="guia"/>
  <path d="M20 150 ${bat(110)} ${bat(310)} ${bat(510)} L620 150" class="ecg"/>
  <path d="M188 115L222 169" class="tang"/><circle cx="210" cy="150" r="3.5" class="pt"/>
  <text x="77" y="130" class="t-w" text-anchor="middle">P</text>
  <text x="138" y="100" class="t-w">QRS</text>
  <text x="176" y="120" class="t-w" text-anchor="middle">T</text>
  <text x="221" y="128" class="t-a">tangente</text>
  <path d="M122 52H322M122 46V58M322 46V58" class="br"/>
  <text x="222" y="42" class="t-b" text-anchor="middle">RR = 800 ms (FC de 75 bpm)</text>
  <path d="M110 192H210M110 186V198M210 186V198" class="br"/>
  <text x="160" y="214" class="t-b" text-anchor="middle">QT = 400 ms</text>
  <text x="620" y="222" class="t-q" text-anchor="end">1 quadradinho = 40 ms (25 mm/s)</text>
  </svg></div><div class="qtc-fx"><p><b>Fridericia:</b> QTc = QT ÷ ∛RR, com o RR em segundos (RR = 60 ÷ FC)</p><p>Exemplo: 400 ÷ ∛0,80 = 400 ÷ 0,928 = <b>431 ms</b></p></div><figcaption>O QT vai do início do QRS ao ponto em que a tangente da descida da onda T cruza a linha de base. O RR é a distância entre dois picos de R. A calculadora faz a conta: basta informar o QT e a frequência cardíaca do mesmo traçado.</figcaption></figure>`;
})();
function qtcCalc(){
  const qt=parseFloat(QTC.qt), fc=parseFloat(QTC.fc);
  if(!(qt>=200&&qt<=800&&fc>=20&&fc<=250)) return null;
  const rr=60/fc;
  const r={qt,fc,rr,baz:qt/Math.sqrt(rr),fri:qt/Math.cbrt(rr),fra:qt+154*(1-rr),hod:qt+1.75*(fc-60)};
  r.lim=QTC.sexo==='f'?460:450;
  const b=parseFloat(QTC.basal); r.delta=(b>=250&&b<=700)?r.fri-b:null;
  r.cls=r.fri>=500||(r.delta!=null&&r.delta>=60)?'alto':r.fri>=r.lim?'prol':r.fri<340?'curto':'normal';
  return r;
}
function qtcFarmacos(){
  const fs=(S.itx||[]).map(id=>byAny[id]).filter(Boolean);
  return {fs,qt:fs.filter(f=>nv(f,'qt')>0).sort((a,b)=>nv(b,'qt')-nv(a,'qt'))};
}
function qtcGauge(r){
  const P=v=>((Math.max(300,Math.min(600,v))-300)/3).toFixed(2), lab=Math.round(r.fri), pf=+P(r.fri);
  const al=pf<12?'ini':pf>88?'fim':'';
  return `<div class="qg" role="img" aria-label="QTc de Fridericia ${lab} ms na faixa de 300 a 600 ms">
    <span class="qg-ml ${al}" style="left:${pf}%">${lab} ms</span>
    <div class="qg-bar"><i class="ok" style="width:${P(r.lim)}%"></i><i class="warn" style="width:${(P(500)-P(r.lim)).toFixed(2)}%"></i><i class="bad"></i></div>
    <span class="qg-mk baz" style="left:${P(r.baz)}%" title="Bazett ${Math.round(r.baz)} ms"></span>
    <span class="qg-mk fri" style="left:${pf}%" title="Fridericia ${lab} ms"></span>
    <div class="qg-tk">${[300,r.lim,500,600].map(v=>`<span style="left:${P(v)}%">${v}</span>`).join('')}</div>
  </div>`;
}
function qtcSaida(){
  const r=qtcCalc(), {fs,qt}=qtcFarmacos();
  const fat=[...QTC.fat].map(k=>(QTC_FAT.find(x=>x[0]===k)||[])[1]).filter(Boolean);
  if(QTC.sexo==='f') fat.unshift('Sexo feminino');
  if(r&&r.fc<50) fat.push('Bradicardia');
  const somaQT=qt.reduce((s,f)=>s+nv(f,'qt'),0);
  const farm=!fs.length?`<p class="qtc-p muted">Adicione acima os fármacos em uso para somar o risco deles ao QTc.</p>`
    :!qt.length?`<p class="qtc-p muted">Nenhum dos fármacos selecionados tem efeito relevante no QT pelo perfil do guia.</p>`
    :`<div class="qtc-chips">${qt.map(f=>`<span class="qtc-f n${nv(f,'qt')}"><b>${esc(f.nome)}</b> ${QTC_NV[nv(f,'qt')]}</span>`).join('')}</div>
      <p class="qtc-p">${qt.length>1?`<b>${qt.length} fármacos que prolongam o QT</b> (soma ${somaQT} na escala de 0 a 3 de cada um).`:`<b>1 fármaco que prolonga o QT.</b>`}${qt.some(f=>nv(f,'qt')>=3)?' Inclui fármaco de risco alto.':''}</p>`;
  const tit={normal:'Dentro do normal',prol:'QTc prolongado',alto:'Risco aumentado de torsades de pointes',curto:'QTc curto'};
  let cond='';
  if(r){
    const extra=(qt.length>1||fat.length>=2)?' Com mais de um fármaco de risco ou vários fatores, a margem é menor: prefira a opção de menor risco ao associar.':'';
    cond={normal:`Sem restrição pelo QTc. Se houver fármaco de risco e outros fatores, repita o ECG ao atingir a dose de manutenção.${extra}`,
      prol:`Corrija potássio e magnésio, revise os fármacos que prolongam o QT, evite somar outro fármaco de risco e repita o ECG. Considere trocar por uma opção de menor risco.${extra}`,
      alto:`Suspenda ou reduza o fármaco suspeito, corrija eletrólitos, não associe outro fármaco de risco e discuta com a cardiologia. Síncope, palpitações ou arritmia pedem avaliação de urgência.`,
      curto:`Valor incomum. Confira a medida; se confirmado, considere avaliação cardiológica.`}[r.cls];
  }
  const corpo=!r?`<div class="qtc-vazio">${QTC_IC}<p>Informe o QT medido e a frequência cardíaca do mesmo traçado.</p></div>`
   :`<div class="qtc-res ${r.cls}"><div class="qtc-num"><span class="qtc-k">QTc (Fridericia)</span><b class="mono">${Math.round(r.fri)}<small> ms</small></b><span class="qtc-tag">${tit[r.cls]}</span></div>
      ${qtcGauge(r)}
      <p class="qtc-leg"><span><i class="lf"></i>Fridericia</span><span><i class="lb"></i>Bazett</span><span>limite de ${r.lim} ms para ${QTC.sexo==='f'?'mulheres':'homens'}</span><span>500 ms ou mais: alto risco</span></p></div>
    <table class="qtc-t"><tbody>
      <tr class="pri"><th>Fridericia <span>principal</span></th><td class="mono">${Math.round(r.fri)} ms</td></tr>
      <tr><th>Bazett <span>o que o aparelho costuma imprimir</span></th><td class="mono">${Math.round(r.baz)} ms</td></tr>
      <tr><th>Framingham</th><td class="mono">${Math.round(r.fra)} ms</td></tr>
      <tr><th>Hodges</th><td class="mono">${Math.round(r.hod)} ms</td></tr>
      ${r.delta!=null?`<tr class="${r.delta>=60?'al':''}"><th>Variação desde o basal</th><td class="mono">${r.delta>=0?'+':''}${Math.round(r.delta)} ms</td></tr>`:''}
    </tbody></table>
    <p class="qtc-nota">RR de ${r.rr.toFixed(2).replace('.',',')} s.${(r.fc>90||r.fc<60)&&Math.abs(r.baz-r.fri)>=15?` Com FC de ${Math.round(r.fc)} bpm, Bazett ${r.fc>90?'superestima':'subestima'} o QTc em ${Math.round(Math.abs(r.baz-r.fri))} ms; use Fridericia.`:''}</p>`;
  return {corpo,farm,fat,cond,r};
}
function qtcAtualizar(){
  const el=document.getElementById('qtc'); if(!el) return;
  const o=qtcSaida();
  el.classList.toggle('vazio',!o.r);
  el.querySelector('.qtc-out').innerHTML=o.corpo;
  el.querySelector('.qtc-fr').innerHTML=o.farm;
  el.querySelector('.qtc-nfat').textContent=o.fat.length?`${o.fat.length} ${o.fat.length>1?'fatores':'fator'} de risco: ${o.fat.join(', ').toLowerCase()}.`:'Nenhum fator de risco marcado.';
  const c=el.querySelector('.qtc-cond'); c.hidden=!o.cond; c.className='qtc-cond '+(o.r?o.r.cls:''); c.innerHTML=o.cond?`<b>Conduta sugerida.</b> ${o.cond}`:'';
}
function qtcMontar(){
  const M=document.getElementById('main'); if(!M||M.querySelector('#qtc')) return;
  const sec=document.createElement('section'); sec.className='qtc'; sec.id='qtc'; sec.setAttribute('aria-labelledby','qtc-t');
  sec.innerHTML=`<div class="qtc-h"><span class="qtc-ic">${QTC_IC}</span><div><h2 class="itx-h" id="qtc-t">Calculadora de QTc</h2><p class="small muted">Corrige o QT pela frequência cardíaca e considera os fármacos selecionados acima. Os valores não são salvos.</p></div></div>
   <div class="qtc-g">
    <div class="qtc-in">
     <label><span class="ql">QT medido <em>ms</em></span><input id="qtc-qt" type="number" inputmode="numeric" min="200" max="800" step="1" placeholder="ex.: 420" value="${esc(QTC.qt)}"></label>
     <label><span class="ql">Frequência cardíaca <em>bpm</em></span><input id="qtc-fc" type="number" inputmode="numeric" min="20" max="250" step="1" placeholder="ex.: 80" value="${esc(QTC.fc)}"></label>
     <div class="qtc-lb"><span class="ql">Sexo</span><div class="qtc-seg" role="group" aria-label="Sexo">${[['f','Feminino'],['m','Masculino']].map(([k,t])=>`<button type="button" data-qsx="${k}" aria-pressed="${QTC.sexo===k}">${t}</button>`).join('')}</div></div>
     <label><span class="ql">QTc antes do fármaco <em>opcional, ms</em></span><input id="qtc-basal" type="number" inputmode="numeric" min="250" max="700" step="1" placeholder="para ver a variação" value="${esc(QTC.basal)}"></label>
    </div>
    <div class="qtc-out" aria-live="polite"></div>
   </div>
   <div class="qtc-bloco"><h3 class="qtc-st">Fármacos selecionados com efeito no QT</h3><div class="qtc-fr"></div></div>
   <div class="qtc-bloco"><h3 class="qtc-st">Fatores de risco do paciente</h3><div class="qtc-chips">${QTC_FAT.map(([k,t])=>`<button type="button" class="fchip ${QTC.fat.has(k)?'on':''}" data-qf="${k}" aria-pressed="${QTC.fat.has(k)}">${t}</button>`).join('')}</div><p class="qtc-p qtc-nfat"></p></div>
   <p class="qtc-cond" hidden></p>
   <details class="qtc-como"><summary>Como medir e calcular o QTc</summary>${QTC_FIG}<p>Meça em DII ou V5, do início do QRS ao fim da onda T, traçando a tangente da descida da T; use a média de 3 batimentos. Na fibrilação atrial, use a média de vários ciclos. Com QRS de 120 ms ou mais (bloqueio de ramo, marcapasso), o QTc superestima a repolarização: considere o intervalo JT ou avaliação cardiológica.</p><p>Limites do consenso AHA/ACCF/HRS de 2009: QTc prolongado a partir de 450 ms em homens e 460 ms em mulheres; 500 ms ou mais, ou aumento de 60 ms em relação ao basal, indicam risco aumentado de torsades de pointes. Fridericia é a fórmula principal porque Bazett distorce com frequência cardíaca alta ou baixa.</p></details>`;
  const ref=[...M.querySelectorAll('.warnbox')].pop();
  if(ref) M.insertBefore(sec,ref); else M.appendChild(sec);
  const liga=(id,k)=>{ const i=sec.querySelector('#'+id); i.addEventListener('input',()=>{ QTC[k]=i.value.trim(); qtcAtualizar(); }); };
  liga('qtc-qt','qt'); liga('qtc-fc','fc'); liga('qtc-basal','basal');
  sec.querySelectorAll('[data-qsx]').forEach(b=>b.onclick=()=>{ QTC.sexo=b.dataset.qsx; sec.querySelectorAll('[data-qsx]').forEach(x=>x.setAttribute('aria-pressed',x===b)); qtcAtualizar(); });
  sec.querySelectorAll('[data-qf]').forEach(b=>b.onclick=()=>{ const k=b.dataset.qf; QTC.fat.has(k)?QTC.fat.delete(k):QTC.fat.add(k); b.classList.toggle('on',QTC.fat.has(k)); b.setAttribute('aria-pressed',QTC.fat.has(k)); qtcAtualizar(); });
  /* atalho no topo da página */
  const como=M.querySelector('.page-h .como');
  if(como&&!M.querySelector('.qtc-atalho')){ const a=document.createElement('button'); a.type='button'; a.className='qtc-atalho'; a.innerHTML=QTC_IC+'Calculadora de QTc'; a.onclick=()=>{ sec.scrollIntoView({behavior:'smooth',block:'start'}); setTimeout(()=>{ const i=sec.querySelector('#qtc-qt'); if(i) i.focus({preventScroll:true}); },400); }; como.insertAdjacentElement('afterend',a); }
  qtcAtualizar();
}
function renderInteracoes(){ renderInteracoesBase(); qtcMontar(); }


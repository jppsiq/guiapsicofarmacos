/* ---------- TEMA 2026: cor por área ---------- */
const AREA_DE={inicio:'inicio',lista:'farmacos',ficha:'farmacos',classe:'farmacos',comparar:'comparar',condicoes:'condicoes',condicao:'condicoes',
  psicoterapias:'psicoterapias',psicoterapia:'psicoterapias',intervencoes:'intervencoes',intervencao:'intervencoes',interacoes:'interacoes',
  equivalencias:'equivalencias',trocas:'trocas',escalas:'escalas',psicoeducacao:'psicoeducacao',psico:'psicoeducacao',favoritos:'favoritos',sobre:'sobre',referencias:'referencias'};
function temaArea(r){
  let a=AREA_DE[r.v]||'inicio';
  if(r.v==='material') a=(typeof IVid!=='undefined'&&IVid[String(r.arg||'').split('--')[0]])?'intervencoes':'psicoterapias';
  document.documentElement.dataset.area=a;
  navFerEstado(r); navFer(false);
}

/* ---------- navegação: áreas principais + menu Ferramentas ---------- */
const NAV_PRI=[['inicio','Início'],['lista','Fármacos'],['condicoes','Condições'],['psicoterapias','Psicoterapias'],['intervencoes','Intervenções'],['psicoeducacao','Psicoeducação']];
const NAV_FER=[['interacoes','Interações','Pares e combinações, por gravidade'],['comparar','Comparar','Até quatro fármacos lado a lado'],['equivalencias','Equivalências','Conversão de doses na mesma classe'],['trocas','Trocas','Esquemas de troca e de depósito'],['escalas','Escalas','Rastreio e gravidade, com escore']];
function navHTML(){
  const chev='<svg class="nav-fer-c" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  return NAV_PRI.map(([k,l])=>`<a href="#${k}" data-k="${k}">${l}</a>`).join('')
    +`<div class="nav-fer" id="nav-fer"><button type="button" class="nav-fer-b" id="nav-fer-b" aria-expanded="false" aria-controls="nav-fer-p" aria-haspopup="true">Ferramentas<span class="nav-fer-at"></span><span class="nav-fer-n nitx nb"></span>${chev}</button>`
    +`<div class="nav-fer-p" id="nav-fer-p" role="menu" hidden>${NAV_FER.map(([k,l,d])=>`<a href="#${k}" data-k="${k}" role="menuitem"><i class="ar-${k}">${({interacoes:I.alert,comparar:I.cols,equivalencias:I.scale,trocas:I.swap,escalas:I.lista||I.cols})[k]||''}</i><span><b>${l}${contBadge(k)}</b><small>${d}</small></span></a>`).join('')}</div></div>`
    +`<span class="nav-fim"><a href="#favoritos" data-k="favoritos">Favoritos</a><a href="#referencias" data-k="referencias">Referências</a><a href="#sobre" data-k="sobre">Sobre</a></span>`;
}
function navFer(abrir){
  const b=document.getElementById('nav-fer-b'), p=document.getElementById('nav-fer-p'); if(!b||!p) return;
  const on=abrir===undefined?b.getAttribute('aria-expanded')!=='true':abrir;
  b.setAttribute('aria-expanded',String(on)); p.hidden=!on;
}
document.addEventListener('click',e=>{
  if(e.target.closest('#nav-fer-b')){ navFer(); return; }
  if(!e.target.closest('#nav-fer-p')) navFer(false); else if(e.target.closest('a')) navFer(false);
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape') navFer(false); });
function navFerEstado(r){
  const b=document.getElementById('nav-fer-b'); if(!b) return;
  const t=NAV_FER.find(x=>x[0]===r.v);
  b.classList.toggle('on',!!t); b.querySelector('.nav-fer-at').textContent=t?' · '+t[1]:'';
}

/* ---------- verificador de interações: cartão-veredito ---------- */
const itxCard=h=>h?`<section class="itx-card">${h}</section>`:'';
function itxVeredito(fs,res,cont,npares){
  const pior=res.length?res[0].g:'nada';
  const tit={contraindicada:'Há associação contraindicada',grave:'Há interação grave',moderada:'Há interação moderada',leve:'Só interações leves',nada:'Nenhum alerta pelas regras do guia'}[pior];
  const sub={contraindicada:'Evite a combinação ou troque um dos fármacos. Veja a conduta em cada alerta.',grave:'Exige ajuste de dose, monitorização ou troca. Veja a conduta em cada alerta.',moderada:'Em geral é possível associar, com monitorização e ajuste.',leve:'Atenção clínica habitual.',nada:'A ausência de alerta não garante segurança: confira a bula em polifarmácia extensa.'}[pior];
  const tot=res.length;
  const barra=tot?`<div class="itx-v-bar" aria-hidden="true">${cont.map(([g,n])=>`<span class="${g}" style="flex:${n}"></span>`).join('')}</div>`:'';
  return `<section class="itx-v ${pior}"><div class="itx-v-ic" aria-hidden="true">${pior==='nada'?'✓':'!'}</div><div class="itx-v-tx"><span class="itx-v-k">${fs.length} itens · ${npares} ${npares===1?'par verificado':'pares verificados'} · ${tot} ${tot===1?'alerta':'alertas'}</span><h2>${tit}</h2><p>${sub}</p>${barra}<div class="itx-v-n">${cont.map(([g,n])=>`<span class="sev ${g}">${n} ${g}</span>`).join('')}</div></div></section>`;
}

/* ---------- ESCALAS: iframe persistente, pré-carregado e revelado só quando pronto ---------- */
let ESC_HOST=null, ESC_PRONTO=false;
function escHost(){
  if(ESC_HOST) return ESC_HOST;
  if(!(window.ESCALAS_HTML||window.ESCALAS_URL)) return null;
  const h=document.createElement('section'); h.id='esc-host'; h.className='esc-host fora';
  h.innerHTML=`<div class="esc-load" aria-hidden="true"><div class="esc-sk esc-sk-b"></div><div class="esc-sk-chips">${'<i></i>'.repeat(7)}</div><div class="esc-sk-g">${'<div class="esc-sk"></div>'.repeat(6)}</div></div>
    <iframe id="esc-frame" class="esc-frame" title="Psicometria Clínica: aplicação de escalas" loading="eager"></iframe>`;
  document.getElementById('main').after(h);
  try{ localStorage.setItem('psicometria:theme',curTheme()); }catch(e){}
  const f=h.querySelector('iframe'); f.style.height='80vh';
  if(window.ESCALAS_HTML) f.srcdoc=window.ESCALAS_HTML; else f.src=window.ESCALAS_URL;
  setTimeout(escPronto,6000);
  ESC_HOST=h; return h;
}
function escPronto(){ if(ESC_PRONTO||!ESC_HOST) return; ESC_PRONTO=true; ESC_HOST.classList.add('pronto'); }
window.addEventListener('message',e=>{ const d=e.data||{}; if(d.origem!=='psicometria'||!ESC_HOST) return; const f=escFrame(); if(!f||e.source!==f.contentWindow) return;
  if(d.tipo==='altura'&&d.h>200) requestAnimationFrame(()=>requestAnimationFrame(escPronto)); });
function renderEscalas(id){
  const M=document.getElementById('main'); escAlvo=id||null;
  const h=escHost();
  if(!h){ M.innerHTML='<div class="panel empty">Aplicação de escalas indisponível nesta versão.</div>'; return; }
  if(!M.querySelector('.esc-h')){
    const n=Object.keys(ESC_NOMES).length;
    M.innerHTML=`<div class="page-h esc-h"><h1>Escalas</h1><p>${n} instrumentos de rastreio e gravidade, com escore automático, interpretação, alertas de risco e folha para imprimir. As respostas ficam só neste navegador.</p></div>`;
  }
  M.classList.add('com-esc'); h.classList.remove('fora');
  M.querySelector('.esc-h').classList.toggle('esc-h-off',!!escAlvo);
  if(ESC_PRONTO){ escPost({tipo:'tema',valor:curTheme()}); escPost({tipo:'ir',id:escAlvo}); }
}
function escSair(r){
  if(r.v==='escalas'||!ESC_HOST) return;
  ESC_HOST.classList.add('fora'); document.getElementById('main').classList.remove('com-esc');
}
/* pré-carrega quando o navegador estiver ocioso, para a aba abrir na hora */
(window.requestIdleCallback||(f=>setTimeout(f,1500)))(()=>{ try{ escHost(); }catch(e){} },{timeout:3000});


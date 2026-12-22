/* ---------- LAYOUT ---------- */
const NAV_G=[
  [['inicio','Início']],
  [['lista','Fármacos'],['condicoes','Condições'],['psicoterapias','Psicoterapias'],['intervencoes','Intervenções']],
  [['interacoes','Interações'],['comparar','Comparar'],['equivalencias','Equivalências'],['trocas','Trocas'],['escalas','Escalas']],
  [['psicoeducacao','Psicoeducação']],
  [['favoritos','Favoritos'],['sobre','Sobre']]
];
const NAV=[].concat(...NAV_G);
const contBadge=k=>k==='comparar'?' <span class="mono ncmp"></span>':k==='interacoes'?' <span class="mono nitx"></span>':'';
const IC={
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/></svg>',
  pill:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2.5" y="8" width="19" height="8" rx="4"/><path d="M12 8v8"/></svg>',
  tools:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
  more:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>'
};
const SHEETS={
  ferr:{t:'Ferramentas',l:[['interacoes','Verificar interações',I.alert,'Dois ou mais fármacos, por gravidade'],['comparar','Comparar fármacos',I.cols,'Até quatro lado a lado'],['equivalencias','Equivalência de doses',I.scale,'Conversão aproximada entre fármacos'],['trocas','Guia de trocas',I.swap,'Esquemas de troca e washout'],['escalas','Escalas',I.lista,'Escore e interpretação']]},
  mais:{t:'Mais',l:[['condicoes','Condições e usos clínicos',I.search,'Panorama por condição'],['psicoeducacao','Psicoeducação',I.pdf,'Fichas para pacientes e famílias'],['favoritos','Favoritos',I.star,'Suas fichas salvas'],['sobre','Sobre o guia',I.link,'Fontes e data de revisão']]}
};
const AVISO_TXT='Ferramenta de apoio à decisão clínica. Não substitui a bula, o julgamento clínico nem as diretrizes vigentes.';
function shell(){
  const curto=window.innerWidth<600;
  const avisoOk=store.get('aviso_ok',false);
  app.innerHTML = `
  <a class="skip" href="#main">Pular para o conteúdo</a>
  <header class="top noprint">
    <div class="top-in">
      <a class="brand" href="#inicio" aria-label="Guia de Psicofármacos, início">
        <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#0FA88A"/><rect x="6.5" y="12" width="19" height="8" rx="4" fill="#fff"/><path d="M16 12h5.5a4 4 0 0 1 0 8H16z" fill="#E9B949"/></svg>
        <span><b>Guia de Psicofármacos</b><small>consulta clínica rápida</small></span>
      </a>
      <div class="search">${I.search}<input id="q" type="search" placeholder="${curto?'Buscar no guia':'Buscar fármaco, condição, efeito adverso ou técnica'}" autocomplete="off" aria-label="Buscar no guia" enterkeyhint="search"><kbd class="bx-k" aria-hidden="true">/</kbd></div>
      <div class="pref"><button class="iconbtn" id="pref-b" aria-label="Preferências" aria-haspopup="true" aria-expanded="false" aria-controls="pref-p"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>
        <div class="pref-p" id="pref-p" role="dialog" aria-label="Preferências" hidden><b class="pref-t">Ordem das seções nas fichas</b>
          <label class="pref-o"><input type="radio" name="fmodo" value="consulta"><span><b>Consulta</b><small>Começa por dose, efeitos adversos, interações e populações especiais: o que se procura no atendimento.</small></span></label>
          <label class="pref-o"><input type="radio" name="fmodo" value="estudo"><span><b>Estudo</b><small>Segue a ordem de um livro: identificação, mecanismo, farmacocinética e só depois a clínica. No computador, a ficha do fármaco começa com tudo aberto.</small></span></label></div></div>
      <button class="iconbtn" id="tema" aria-label="Alternar modo escuro"></button>
    </div>
    <nav class="nav" id="nav" aria-label="Navegação principal">${navHTML()}</nav>
  </header>
  ${avisoOk?'':`<div class="aviso noprint" role="note"><span>${AVISO_TXT}</span><button type="button" class="aviso-ok" id="aviso-ok">Entendi</button></div>`}
  <main id="main" tabindex="-1"></main>
  <footer class="rodape noprint"><p>${AVISO_TXT} <a href="#sobre">Sobre o guia, fontes e revisão</a></p></footer>
  <nav class="tabbar noprint" id="tabbar" aria-label="Navegação no celular">
    <a href="#inicio" data-k="inicio">${IC.home}<span>Início</span></a>
    <a href="#lista" data-k="lista">${IC.pill}<span>Fármacos</span></a>
    <button type="button" data-sheet="ter" data-k="ter" aria-label="Terapias e intervenções">${IC.psi}<span>Terapias</span></button>
    <button type="button" data-sheet="ferr" data-k="ferr">${IC.tools}<span>Ferramentas</span><b class="nitx nb"></b></button>
    <button type="button" data-sheet="mais" data-k="mais">${IC.more}<span>Mais</span></button>
  </nav>
  <div class="sheet-bg noprint" id="sheet" hidden><div class="sheet" role="dialog" aria-modal="true" aria-label="Menu" id="sheet-box"></div></div>
  <button type="button" class="totop noprint" id="totop" aria-label="Voltar ao topo" hidden>${'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>'}</button>`;
  const q=document.getElementById('q');
  bxLiga(q,{tela:bxTela});
  { const pb=document.getElementById('pref-b'), pp=document.getElementById('pref-p');
    const fecha=()=>{ pp.hidden=true; pb.setAttribute('aria-expanded','false'); };
    pb.onclick=e=>{ e.stopPropagation(); const ab=pp.hidden; pp.hidden=!ab; pb.setAttribute('aria-expanded',String(ab)); if(ab){ const m=store.get('fmodo','consulta'); pp.querySelectorAll('input').forEach(i=>{ i.checked=i.value===m; }); (pp.querySelector('input:checked')||pp.querySelector('input')).focus(); } };
    pp.addEventListener('change',e=>{ if(e.target.name==='fmodo'){ store.set('fmodo',e.target.value); toast(e.target.value==='estudo'?'Fichas na ordem de estudo':'Fichas na ordem de consulta'); if(route().v==='ficha') render(); } });
    document.addEventListener('click',e=>{ if(!pp.hidden&&!e.target.closest('.pref')) fecha(); });
    window.addEventListener('hashchange',()=>{ if(!pp.hidden) fecha(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!pp.hidden){ fecha(); pb.focus(); } }); }
  const tb=document.getElementById('tema');
  const setIcon=()=>{ tb.innerHTML = curTheme()==='dark'?I.sun:I.moon; };
  setIcon();
  tb.addEventListener('click',()=>{ const n=curTheme()==='dark'?'light':'dark'; applyTheme(n); store.set('tema',n); setIcon(); escPost({tipo:'tema',valor:n}); });
  const ok=document.getElementById('aviso-ok'); if(ok) ok.onclick=()=>{ store.set('aviso_ok',true); ok.closest('.aviso').remove(); };
  // menus do celular
  const sh=document.getElementById('sheet'), sb=document.getElementById('sheet-box');
  const abrir=k=>{ const m=SHEETS[k]; sb.innerHTML=`<div class="sheet-h"><b>${m.t}</b><button type="button" class="iconbtn" id="sheet-x" aria-label="Fechar">×</button></div>`+m.l.map(([id,t,ic,d])=>`<a href="#${id}" class="sheet-i">${ic}<span><b>${t}${contBadge(id)}</b><small>${d}</small></span></a>`).join(''); sh.hidden=false; counters(); const a=sb.querySelector('a'); if(a) a.focus(); };
  const fechar=()=>{ sh.hidden=true; };
  document.querySelectorAll('[data-sheet]').forEach(b=>b.addEventListener('click',()=>abrir(b.dataset.sheet)));
  sh.addEventListener('click',e=>{ if(e.target===sh||e.target.closest('#sheet-x')||e.target.closest('a')) fechar(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!sh.hidden) fechar(); });
  // barra inferior recolhe ao rolar para baixo; botão de voltar ao topo
  let ly=window.scrollY; const bar=document.getElementById('tabbar'), tt=document.getElementById('totop');
  window.addEventListener('scroll',()=>{ const y=window.scrollY; if(y>ly+8&&y>240) bar.classList.add('hide'); else if(y<ly-8||y<240) bar.classList.remove('hide'); ly=y; tt.hidden=y<900; },{passive:true});
  tt.addEventListener('click',()=>{ try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){ window.scrollTo(0,0); } });
  // impressão: abre todas as seções recolhidas
  window.addEventListener('beforeprint',()=>{ document.querySelectorAll('details.fsec,details.ps-mais').forEach(d=>{ d.dataset.era=d.open?'1':'0'; d.open=true; }); });
  window.addEventListener('afterprint',()=>{ document.querySelectorAll('details.fsec,details.ps-mais').forEach(d=>{ d.open=d.dataset.era==='1'; setTimeout(()=>delete d.dataset.era,50); }); });
}
function counters(){ document.querySelectorAll('.ncmp').forEach(e=>{ e.textContent=S.cmp.length?`(${S.cmp.length})`:''; }); document.querySelectorAll('.nitx').forEach(e=>{ e.textContent=S.itx.length?(e.classList.contains('nb')?String(S.itx.length):`(${S.itx.length})`):''; }); }
function route(){ const h=decodeURIComponent(location.hash.slice(1).split('?')[0]); if(!h) return {v:'inicio'}; const i=h.indexOf('-'); return i<0?{v:h}:{v:h.slice(0,i),arg:h.slice(i+1)}; }
function render(){
  const r=route(); const M=document.getElementById('main'); temaArea(r); escSair(r);
  document.querySelectorAll('#nav a, #tabbar [data-k]').forEach(a=>{ const k=a.dataset.k; const on = k===r.v || (r.v==='condicao'&&k==='condicoes') || (r.v==='psico'&&k==='psicoeducacao') || (r.v==='ficha'&&k==='lista') || (r.v==='classe'&&k==='lista') || (r.v==='psicoterapia'&&k==='psicoterapias') || (r.v==='material'&&k==='psicoeducacao') || (r.v==='intervencao'&&k==='intervencoes') || (k==='ter'&&['psicoterapias','psicoterapia','intervencoes','intervencao'].includes(r.v)) || (k==='ferr'&&['interacoes','comparar','equivalencias','trocas','escalas'].includes(r.v)) || (k==='mais'&&['condicoes','condicao','psicoeducacao','psico','material','favoritos','sobre','referencias'].includes(r.v)); if(on) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
  counters();
  M.onclick=null;
  const falta=areasDaRota(r).filter(a=>!areaPronta(a));
  if(falta.length){ areaEspera(M,falta,render); window.scrollTo(0,0); return; }
  if(r.v==='ficha'&&byId[r.arg]) renderFicha(byId[r.arg]);
  else if(r.v==='lista') renderLista();
  else if(r.v==='classe'){ const okc=D.classes.some(c=>c.id===r.arg); S.filtros.classe=okc?r.arg:''; if(!okc) toast('Classe não encontrada. Mostrando todos os fármacos.'); S.q=''; document.getElementById('q').value=''; location.replace('#lista'); return; }
  else if(r.v==='condicoes') renderCondicoes();
  else if(r.v==='condicao') renderCondicao(r.arg);
  else if(r.v==='psico') renderPsico(r.arg);
  else if(r.v==='psicoeducacao') renderPsicoLista();
  else if(r.v==='escalas') renderEscalas(r.arg);
  else if(r.v==='comparar') renderComparar();
  else if(r.v==='interacoes') renderInteracoes();
  else if(r.v==='equivalencias') renderEquiv();
  else if(r.v==='trocas') renderTrocas();
  else if(r.v==='favoritos') renderFavoritos();
  else if(r.v==='sobre') renderSobre();
  else if(r.v==='psicoterapias') renderPsicoterapias(r.arg);
  else if(r.v==='psicoterapia') renderPsicoterapia(r.arg);
  else if(r.v==='material') renderMaterial(r.arg);
  else if(r.v==='referencias') renderReferencias(r.arg);
  else if(r.v==='intervencoes') renderIntervencoes(r.arg);
  else if(r.v==='intervencao') renderIntervencao(r.arg);
  else renderInicio();
  if(typeof matMinis==='function') matMinis(M);
  if(r.v!=='lista'&&!(r.v==='escalas'&&escFrame())) window.scrollTo(0,0);
  if(r.v==='psico'||r.v==='psicoeducacao'||r.v==='escalas'||r.v==='psicoterapias'||r.v==='psicoterapia'||r.v==='material'||r.v==='intervencoes'||r.v==='intervencao'||r.v==='referencias') return;
  document.title = r.v==='ficha'&&byId[r.arg] ? byId[r.arg].nome+' · Guia de Psicofármacos' : 'Guia de Psicofármacos';
}


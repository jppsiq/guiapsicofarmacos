/* ---------- links direto para a seção: #ficha-litio~populacoes~renal ---------- */
let BUSCA_ALVO=null;
function buscaLeAlvo(){ const h=location.hash; const i=h.indexOf('~'); if(i<0) return false; const p=decodeURIComponent(h.slice(i+1)).split('~'); BUSCA_ALVO={sec:p[0],item:p[1]||''}; history.replaceState(null,'',h.slice(0,i)); return true; }
function buscaAplicaAlvo(n){
  if(!BUSCA_ALVO) return; const {sec,item}=BUSCA_ALVO;
  const el=document.getElementById('s-'+sec)||document.getElementById(sec)||document.getElementById('c-'+sec);
  if(!el){ if((n||0)<60) setTimeout(()=>buscaAplicaAlvo((n||0)+1),100); else BUSCA_ALVO=null; return; }
  BUSCA_ALVO=null;
  if(typeof condMostra==='function') condMostra(el);
  if(el.tagName==='DETAILS') el.open=true;
  let alvo=el;
  if(item.startsWith('t.')){ /* trecho: o menor bloco da seção que contém o texto */
    const k=item.slice(2), lim=s=>norm(s).replace(/[^a-z0-9]+/g,'');
    const c=[...el.querySelectorAll('li,p,dd,tr,.perola,.popc,.uso')].filter(x=>lim(x.textContent).includes(k)).sort((a,b)=>a.textContent.length-b.textContent.length)[0]; if(c) alvo=c; }
  else if(item){ const rot=norm((POPS.find(x=>x[0]===item)||[])[1]||item); const c=[...el.querySelectorAll('.popc')].find(x=>norm((x.querySelector('h4')||x).textContent).startsWith(rot)); if(c) alvo=c; }
  /* desconta o topo e, no celular, a barra de atalhos ou de seções, que também fica fixa */
  const alt=e=>e?e.getBoundingClientRect().height:0, barra=window.innerWidth<=900?document.querySelector('.toc,.ctoc'):null;
  const y=alvo.getBoundingClientRect().top+window.scrollY-alt(document.querySelector('.top'))-alt(barra)-14;
  window.scrollTo({top:Math.max(0,y),behavior:'smooth'});
  alvo.classList.remove('busca-alvo'); void alvo.offsetWidth; alvo.classList.add('busca-alvo');
  setTimeout(()=>alvo.classList.remove('busca-alvo'),2600);
  if(sec==='qtc'){ const i=alvo.querySelector('input'); if(i) setTimeout(()=>i.focus({preventScroll:true}),500); }
}
window.addEventListener('hashchange',()=>{ if(buscaLeAlvo()) setTimeout(()=>buscaAplicaAlvo(0),60); });
if(buscaLeAlvo()) setTimeout(()=>buscaAplicaAlvo(0),400);


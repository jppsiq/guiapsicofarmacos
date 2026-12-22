
/* ---------- TABELAS DE COMPARAÇÃO (fármacos, psicoterapias, intervenções) ----------
   A primeira coluna fica fixa ao deslizar; os nomes ficam presos ao topo ao rolar; "Só as diferenças" esconde as linhas iguais. */
function cmpMonta(M){
  const T=M.querySelector('table.cmp'); if(!T||T.dataset.cm) return; T.dataset.cm='1';
  const W=T.parentElement, linhas=[...T.tBodies[0].rows], n=T.tHead.rows[0].cells.length-1;
  T.style.setProperty('--n',n);
  const igual=r=>{ const c=[...r.cells].slice(1).map(x=>x.innerHTML.replace(/\s+/g,' ').trim()); return c.every(x=>x===c[0]); };
  const iguais=n>1?linhas.filter(igual):[];
  const barra=document.createElement('div'); barra.className='cmp-bar noprint';
  barra.innerHTML=`<button type="button" class="fchip" data-dif ${iguais.length?'':'disabled'}>Só as diferenças</button><span class="small muted" aria-live="polite"></span>`;
  W.before(barra); const bt=barra.querySelector('button'), tx=barra.querySelector('span');
  const pinta=()=>{ const so=iguais.length>0&&store.get('cmpdif',false); iguais.forEach(r=>{ r.hidden=so; }); bt.classList.toggle('on',so); bt.setAttribute('aria-pressed',String(so));
    tx.textContent=n<2?'':!iguais.length?'Todas as linhas são diferentes.':so?`${iguais.length===1?'1 linha igual escondida':iguais.length+' linhas iguais escondidas'}.`:`${iguais.length} de ${linhas.length} linhas ${iguais.length===1?'é igual':'são iguais'}.`; };
  bt.onclick=()=>{ store.set('cmpdif',!store.get('cmpdif',false)); pinta(); };
  if(n<2) barra.hidden=true;
  pinta();
  /* nomes presos ao topo: uma cópia do cabeçalho acompanha a rolagem lateral */
  const fx=document.createElement('div'); fx.className='cmp-fix noprint'; fx.setAttribute('aria-hidden','true');
  fx.innerHTML=`<div>${[...T.tHead.rows[0].cells].map(c=>{ const a=c.querySelector('a'); return `<span>${esc((a||c).textContent.trim())}</span>`; }).join('')}</div>`;
  W.before(fx); const it=fx.firstChild;
  const mede=()=>{ if(!T.isConnected){ window.removeEventListener('scroll',rola); return; } [...T.tHead.rows[0].cells].forEach((c,i)=>{ it.children[i].style.width=c.getBoundingClientRect().width+'px'; }); it.style.width=T.getBoundingClientRect().width+'px'; { const w=W.getBoundingClientRect(); fx.style.left=w.left+'px'; fx.style.width=w.width+'px'; } W.classList.toggle('cmp-rola',W.scrollWidth>W.clientWidth+2); desliza(); rola(); };
  const desliza=()=>{ it.style.transform=`translateX(${-W.scrollLeft}px)`; it.firstChild.style.transform=`translateX(${W.scrollLeft}px)`; W.classList.toggle('cmp-fim',W.scrollLeft+W.clientWidth>=W.scrollWidth-4); };
  const rola=()=>{ if(!T.isConnected){ window.removeEventListener('scroll',rola); return; } const topo=(document.querySelector('.top')||T).getBoundingClientRect().bottom, h=T.tHead.getBoundingClientRect(), t=T.getBoundingClientRect(); fx.classList.toggle('on',h.bottom<topo+4&&t.bottom>topo+90); fx.style.top=Math.max(0,topo)+'px'; };
  W.addEventListener('scroll',desliza,{passive:true}); window.addEventListener('scroll',rola,{passive:true});
  new ResizeObserver(mede).observe(T); mede();
}
new MutationObserver(()=>{ const M=document.getElementById('main'); if(M&&M.querySelector('table.cmp:not([data-cm])')) cmpMonta(M); }).observe(document.getElementById('app'),{childList:true,subtree:true});

/* ---------- GRIFOS: marcar trechos ao ler (guardados neste aparelho) ---------- */
(function(){
  const K='guia_grifos_v1';
  const ler=()=>{ try{ return JSON.parse(localStorage.getItem(K)||'{}')||{}; }catch(e){ return {}; } };
  const gravar=o=>{ try{ localStorage.setItem(K,JSON.stringify(o)); return true; }catch(e){ return false; } };
  const rota=()=>decodeURIComponent(location.hash.slice(1)).split('--s-')[0]||'inicio';
  const M=()=>document.getElementById('main');
  const fora='svg,script,style,textarea,input,select,button,iframe,.iv-tool,.grifo-lista,.noprint';
  function nos(){ const m=M(); if(!m) return []; const w=document.createTreeWalker(m,NodeFilter.SHOW_TEXT,{acceptNode:n=>(!n.nodeValue||(n.parentElement&&n.parentElement.closest(fora)))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}); const a=[]; let n; while((n=w.nextNode())) a.push(n); return a; }
  function mapa(){ const a=nos(); let t=''; const pos=[]; a.forEach(n=>{ pos.push(t.length); t+=n.nodeValue; }); return {a,pos,t}; }
  function nesima(t,s,k){ let i=-1; for(let j=0;j<=k;j++){ i=t.indexOf(s,i+1); if(i<0) return -1; } return i; }
  function envolver(mp,ini,fim,idx){
    for(let i=mp.a.length-1;i>=0;i--){ const n=mp.a[i], p=mp.pos[i], q=p+n.nodeValue.length; if(q<=ini||p>=fim) continue;
      const a=Math.max(ini,p)-p, b=Math.min(fim,q)-p; if(b<=a) continue;
      const r=document.createRange(); r.setStart(n,a); r.setEnd(n,b); const mk=document.createElement('mark'); mk.className='grifo'; mk.dataset.g=idx; mk.title='Toque para remover o grifo';
      try{ r.surroundContents(mk); }catch(e){} }
  }
  let aplicando=false, obs=null;
  function aplicar(){
    const m=M(); if(!m) return; aplicando=true;
    m.querySelectorAll('mark.grifo').forEach(k=>{ const p=k.parentNode; while(k.firstChild) p.insertBefore(k.firstChild,k); p.removeChild(k); p.normalize(); });
    const lista=(ler()[rota()]||[]);
    lista.forEach((g,idx)=>{ const mp=mapa(); const i=nesima(mp.t,g.t,g.k||0); const j=i<0?mp.t.indexOf(g.t):i; if(j>=0) envolver(mp,j,j+g.t.length,idx); });
    painel();
    setTimeout(()=>{ aplicando=false; },0);
  }
  function painel(){
    if(rota()!=='favoritos') return; const m=M(); let d=m.querySelector('.grifo-lista'); if(d) d.remove();
    const o=ler(); const ks=Object.keys(o).filter(k=>o[k]&&o[k].length); d=document.createElement('section'); d.className='grifo-lista';
    d.innerHTML='<h2 class="sec">Meus grifos</h2>'+(ks.length?ks.map(k=>`<div class="panel" style="margin-bottom:10px"><p style="margin:0 0 6px"><a href="#${esc(k)}"><b>${esc(k.replace(/^[a-z]+-/,'').replace(/-/g,' '))}</b></a> <span class="small muted">${o[k].length} trecho(s)</span> <button class="fchip limpa" data-gl="${esc(k)}">Apagar desta página</button></p>${o[k].map(g=>`<p class="small" style="margin:4px 0"><mark class="grifo" style="cursor:default">${esc(g.t.length>240?g.t.slice(0,240)+'…':g.t)}</mark></p>`).join('')}</div>`).join(''):'<p class="muted">Nenhum trecho grifado ainda. Selecione um texto em qualquer página e toque em Grifar.</p>')+'<p class="small muted">Os grifos ficam guardados apenas neste aparelho e navegador.</p>';
    m.appendChild(d);
    d.onclick=e=>{ const b=e.target.closest('[data-gl]'); if(!b) return; const x=ler(); delete x[b.dataset.gl]; gravar(x); aplicar(); };
  }
  // botão flutuante
  const bt=document.createElement('button'); bt.type='button'; bt.className='grifo-bt noprint'; bt.textContent='Grifar'; bt.hidden=true; document.body.appendChild(bt);
  let pend=null;
  function avaliar(){
    const s=window.getSelection(); const m=M();
    if(!s||s.isCollapsed||!s.rangeCount||!m){ bt.hidden=true; pend=null; return; }
    const r=s.getRangeAt(0); if(!m.contains(r.commonAncestorContainer)){ bt.hidden=true; pend=null; return; }
    const mp=mapa(); let ini=-1, fim=-1;
    mp.a.forEach((n,i)=>{ if(!r.intersectsNode(n)) return; const a=(n===r.startContainer)?r.startOffset:0, b=(n===r.endContainer)?r.endOffset:n.nodeValue.length; if(b<=a) return; if(ini<0) ini=mp.pos[i]+a; fim=mp.pos[i]+b; });
    if(ini<0||fim-ini<2||fim-ini>3000||!mp.t.slice(ini,fim).trim()){ bt.hidden=true; pend=null; return; }
    const t=mp.t.slice(ini,fim); let k=0, i=-1; while((i=mp.t.indexOf(t,i+1))>=0&&i<ini) k++;
    pend={t,k}; const rc=r.getBoundingClientRect(); bt.hidden=false;
    const x=Math.min(Math.max(8,rc.left+rc.width/2-40),window.innerWidth-96), y=rc.bottom+10+84>window.innerHeight?Math.max(8,rc.top-46):rc.bottom+10;
    bt.style.left=x+'px'; bt.style.top=y+'px';
  }
  let tm=null; document.addEventListener('selectionchange',()=>{ clearTimeout(tm); tm=setTimeout(avaliar,250); });
  bt.addEventListener('mousedown',e=>e.preventDefault()); bt.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  const salvar=()=>{ if(!pend) return; const o=ler(), r=rota(); (o[r]=o[r]||[]).push(pend); if(!gravar(o)) toast('Não foi possível guardar o grifo neste navegador.'); pend=null; bt.hidden=true; const s=window.getSelection(); if(s) s.removeAllRanges(); aplicar(); };
  bt.addEventListener('click',salvar); bt.addEventListener('touchend',e=>{ e.preventDefault(); salvar(); });
  document.addEventListener('click',e=>{ const mk=e.target.closest&&e.target.closest('#main mark.grifo[data-g]'); if(!mk) return; const s=window.getSelection(); if(s&&!s.isCollapsed) return;
    if(mk.dataset.conf){ const o=ler(), r=rota(); (o[r]||[]).splice(+mk.dataset.g,1); if(o[r]&&!o[r].length) delete o[r]; gravar(o); aplicar(); toast('Grifo removido.'); }
    else{ document.querySelectorAll('mark.grifo[data-conf]').forEach(x=>delete x.dataset.conf); document.querySelectorAll(`mark.grifo[data-g="${mk.dataset.g}"]`).forEach(x=>x.dataset.conf='1'); toast('Toque de novo no trecho para remover o grifo.'); setTimeout(()=>document.querySelectorAll('mark.grifo[data-conf]').forEach(x=>delete x.dataset.conf),3500); } });
  let ta=null; const agenda=()=>{ if(aplicando) return; clearTimeout(ta); ta=setTimeout(aplicar,180); };
  window.addEventListener('load',()=>{ const m=M(); if(!m) return; obs=new MutationObserver(agenda); obs.observe(m,{childList:true,subtree:true}); aplicar(); });
  window.addEventListener('hashchange',agenda);
})();


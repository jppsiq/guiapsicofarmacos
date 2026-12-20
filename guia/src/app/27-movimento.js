/* ---------- MOVIMENTO: troca de página, revelação ao rolar, linhas que se desenham ---------- */
(()=>{
  const reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduz||!('IntersectionObserver' in window)) return;
  const R=document.documentElement; R.classList.add('anima');
  const SEL='.tool,.ccard,.fsec,.cbloco,.il-fig,.fig,.iv-fig,.ps-card,.ps-tec,.ps-etapa,.dose-card,.resumo-cl,.itx-card,.itx-v,.pe-fig,.pe-b,.panel,.popc,.uso,.ilps,.il-esc .ile-r,.mdir-c,.ps-ir,.ps-combo,.ps-didx section,.drug-list';
  const desenha=el=>{ el.querySelectorAll('.il-linha,.fg-cv,.ilf-c').forEach(p=>{ if(p.dataset.desenhou) return; const cs=getComputedStyle(p); if(cs.strokeDasharray&&cs.strokeDasharray!=='none') return;
      let L=0; try{ L=p.getTotalLength(); }catch(e){ return; } if(!L) return; p.dataset.desenhou='1';
      p.style.transition='none'; p.style.strokeDasharray=L; p.style.strokeDashoffset=L; p.getBoundingClientRect();
      requestAnimationFrame(()=>{ p.style.transition=''; p.style.strokeDashoffset='0'; setTimeout(()=>{ p.style.strokeDasharray=''; p.style.strokeDashoffset=''; },1700); }); });
    el.querySelectorAll('.irr-n b').forEach(b=>{ const n=+b.textContent; if(!n||b.dataset.contou) return; b.dataset.contou='1'; const t0=performance.now(); const f=t=>{ const k=Math.min(1,(t-t0)/700); b.textContent=Math.round(n*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); };
  const io=new IntersectionObserver(es=>{ let k=0; es.forEach(e=>{ if(!e.isIntersecting) return; const el=e.target; io.unobserve(el); el.style.setProperty('--d',Math.min(k++,6)*0.05+'s'); el.classList.add('vis'); desenha(el); }); },{rootMargin:'0px 0px -6% 0px',threshold:.06});
  let rota=location.hash, primeira=true;
  const marca=(M,anima)=>{ M.querySelectorAll(SEL).forEach(el=>{ if(el.classList.contains('rev')) return; if(el.parentElement&&el.parentElement.closest('.rev:not(.vis)')&&!el.matches('.pe-b,.ile-r')) { el.classList.add('vis'); } el.classList.add('rev'); if(anima) io.observe(el); else el.classList.add('vis'); }); };
  const M=document.getElementById('main');
  const mo=new MutationObserver(()=>{ const mudou=location.hash!==rota||primeira; rota=location.hash; primeira=false; requestAnimationFrame(()=>marca(M,mudou)); });
  if(M) mo.observe(M,{childList:true});
  window.addEventListener('hashchange',()=>{ const m=document.getElementById('main'); if(!m) return; m.classList.remove('entra'); if(document.startViewTransition&&!document.hidden) return; void m.offsetWidth; m.classList.add('entra'); });
  window.addEventListener('beforeprint',()=>{ document.querySelectorAll('.rev').forEach(e=>e.classList.add('vis')); });
})();
/* ---------- troca de página com transição de vista (quando o navegador oferece) ---------- */
function vtRender(){
  const reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const celular=window.matchMedia&&matchMedia('(max-width: 900px), (hover: none) and (pointer: coarse)').matches;
  if(reduz||celular||!document.startViewTransition||document.hidden){ render(); return; }
  const R=document.documentElement; R.classList.add('vt');
  try{ const t=document.startViewTransition(()=>{ render(); }); t.finished.finally(()=>{ const m=document.getElementById('main'); if(m) m.classList.remove('entra'); R.classList.remove('vt'); }); }
  catch(e){ R.classList.remove('vt'); render(); }
}
(()=>{
  const reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.addEventListener('beforeprint',()=>document.documentElement.classList.add('imprimindo'));
  window.addEventListener('afterprint',()=>document.documentElement.classList.remove('imprimindo'));
  /* barra de leitura */
  try{ const p=document.createElement('div'); p.className='progresso noprint'; p.setAttribute('aria-hidden','true'); document.body.appendChild(p); }catch(e){}
  if(reduz) return;
  /* contadores do topo (comparar, interações): pulo quando o número muda */
  if(typeof counters==='function'){ const o=counters;
    counters=function(){ const ant=[...document.querySelectorAll('.ncmp,.nitx')].map(e=>e.textContent); o.apply(this,arguments);
      document.querySelectorAll('.ncmp,.nitx').forEach((e,i)=>{ if(ant[i]!==undefined&&ant[i]!==e.textContent&&e.textContent){ e.classList.remove('pula'); void e.offsetWidth; e.classList.add('pula'); } }); }; }
  /* folha do celular: fecha deslizando para baixo */
  setTimeout(()=>{ const sh=document.getElementById('sheet');
  if(sh&&window.MutationObserver){ let fechando=false;
    new MutationObserver(()=>{ if(sh.hidden&&!fechando&&sh.dataset.aberta==='1'){ fechando=true; sh.hidden=false; document.documentElement.classList.add('sheet-sai');
        setTimeout(()=>{ document.documentElement.classList.remove('sheet-sai'); sh.dataset.aberta='0'; sh.hidden=true; fechando=false; },240); }
      else if(!sh.hidden&&!fechando) sh.dataset.aberta='1'; }).observe(sh,{attributes:true,attributeFilter:['hidden']}); } },0);
})();

/* ---------- painéis flutuantes: saída animada antes de sumir ---------- */
(()=>{
  const reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduz||!window.MutationObserver) return;
  const ignH=new WeakMap(), ignC=new WeakMap();      // mudanças feitas aqui mesmo, que o observador deve pular
  const pula=(m,el)=>{ const n=m.get(el)||0; if(n){ n>1?m.set(el,n-1):m.delete(el); return true; } return false; };
  const marca=(m,el)=>m.set(el,(m.get(el)||0)+1);
  const absoluto=el=>{ try{ return getComputedStyle(el).position==='absolute'; }catch(e){ return false; } };
  const esconde=el=>{ marca(ignH,el); el.hidden=true; };
  new MutationObserver(ms=>{ ms.forEach(m=>{ const el=m.target; if(!(el instanceof Element)) return;
    if(m.attributeName==='hidden'){
      if(pula(ignH,el)) return;
      if(!el.hidden||m.oldValue!==null||!el.matches('.nav-fer-p,.ctoc-lista')) { if(!el.hidden&&el._saida){ clearTimeout(el._saida); el._saida=null; el.classList.remove('sai'); } return; }
      if(el.matches('.ctoc-lista')&&!absoluto(el)) return;
      marca(ignH,el); el.hidden=false; el.classList.add('sai');
      el._saida=setTimeout(()=>{ el._saida=null; el.classList.remove('sai'); const bt=el.id&&document.querySelector('[aria-controls="'+el.id+'"]'); if(bt&&bt.getAttribute('aria-expanded')==='true') return; esconde(el); },el.matches('.nav-fer-p')?180:200);
    } else if(m.attributeName==='class'&&el.matches('.toc')){
      if(pula(ignC,el)) return;
      const era=(' '+(m.oldValue||'')+' ').includes(' aberto '), agora=el.classList.contains('aberto');
      if(agora&&el._saida){ clearTimeout(el._saida); el._saida=null; marca(ignC,el); el.classList.remove('fechando'); return; }
      if(era&&!agora){ marca(ignC,el); el.classList.add('fechando'); el._saida=setTimeout(()=>{ el._saida=null; marca(ignC,el); el.classList.remove('fechando'); },200); }
    }
  }); }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','class'],attributeOldValue:true});
})();
/* ---------- ferramenta em uso: redesenho da mesma página sem repetir a entrada ---------- */
setTimeout(()=>{ const M=document.getElementById('main'); if(!M||!window.MutationObserver) return;
  let rota=location.hash, t0=performance.now();
  window.addEventListener('hashchange',()=>{ t0=performance.now(); M.classList.remove('quieto'); M.style.removeProperty('--fase'); });
  new MutationObserver(()=>{ if(location.hash!==rota){ rota=location.hash; t0=performance.now(); M.classList.remove('quieto'); M.style.removeProperty('--fase'); return; }
    if(performance.now()-t0>650){ M.style.setProperty('--fase',(-(performance.now()-t0)/1000).toFixed(2)+'s'); M.classList.add('quieto'); } }).observe(M,{childList:true});
},0);


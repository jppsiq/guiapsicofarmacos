/* Revisão de design: rótulos de tabela para o celular e seletor de seções da ficha */
(function(){
  var app=document.getElementById('app'); if(!app) return;
  function rotulos(){
    app.querySelectorAll('table.itable,table.eqt').forEach(function(t){
      if(!t.classList.contains('empilha')) t.classList.add('empilha');
      var hs=t.tHead&&t.tHead.rows[0]?[].map.call(t.tHead.rows[0].cells,function(c){ var a=c.querySelector('a'); return (a||c).textContent.trim(); }):[];
      [].forEach.call(t.tBodies,function(b){ [].forEach.call(b.rows,function(r){ [].forEach.call(r.cells,function(c,i){
        if(i>0&&hs[i]&&c.tagName==='TD'&&c.getAttribute('data-l')!==hs[i]) c.setAttribute('data-l',hs[i]); }); }); });
    });
  }
  function sumario(){
    var toc=document.getElementById('toc'); if(!toc||toc.querySelector('.toc-btn')) return;
    var as=[].slice.call(toc.querySelectorAll('a')); if(!as.length) return;
    var btn=document.createElement('button'); btn.type='button'; btn.className='ctoc-btn toc-btn'; btn.setAttribute('aria-expanded','false');
    var rot=toc.getAttribute('aria-label')==='Nesta ficha'||toc.closest('.ficha')?'Nesta ficha':'Nesta página';
    btn.innerHTML='<span class="ctoc-l">'+rot+'</span><b></b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    var box=document.createElement('div'); box.className='toc-lista'; as.forEach(function(a){ box.appendChild(a); });
    if(toc.querySelector('.toc-at')){ btn.classList.add('toc-mini'); btn.setAttribute('aria-label','Todas as seções'); }
    toc.appendChild(btn); toc.appendChild(box);
    var lab=btn.querySelector('b');
    function upd(){ var on=toc.querySelector('a.on')||as[0]; if(lab.textContent!==on.textContent) lab.textContent=on.textContent; }
    function fecha(){ toc.classList.remove('aberto'); btn.setAttribute('aria-expanded','false'); }
    btn.addEventListener('click',function(e){ e.stopPropagation(); var a=toc.classList.toggle('aberto'); btn.setAttribute('aria-expanded',String(a)); });
    box.addEventListener('click',fecha,true);
    upd(); new MutationObserver(upd).observe(box,{attributes:true,subtree:true,attributeFilter:['class']});
  }
  document.addEventListener('click',function(e){ var t=document.getElementById('toc'); if(t&&t.classList.contains('aberto')&&!e.target.closest('#toc')){ t.classList.remove('aberto'); var b=t.querySelector('.toc-btn'); if(b) b.setAttribute('aria-expanded','false'); } });
  document.addEventListener('keydown',function(e){ var t=document.getElementById('toc'); if(e.key==='Escape'&&t) t.classList.remove('aberto'); });
  var p=0; function roda(){ p=0; rotulos(); sumario(); }
  new MutationObserver(function(){ if(!p) p=requestAnimationFrame(roda); }).observe(app,{childList:true,subtree:true});
  roda();
})();

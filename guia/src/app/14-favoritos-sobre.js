/* ---------- FAVORITOS / SOBRE ---------- */
function renderFavoritos(){
  const M=document.getElementById('main'); const ids=[...S.fav].filter(id=>byId[id]);
  const pf=psiFavoritos()+ivFavoritos();
  M.innerHTML=`<div class="page-h"><h1>Favoritos</h1><p>Marque fichas e abordagens de psicoterapia com a estrela para acessá-las daqui. Os favoritos ficam salvos neste navegador.</p></div>${ids.length?`${pf?'<h2 class="sec">Fármacos favoritos</h2>':''}${listaHTML(ids.map(id=>({f:byId[id]})))}`:pf?'':'<div class="panel empty">Nenhum favorito ainda. Abra uma ficha ou uma abordagem de psicoterapia e toque em “Favoritar”. <a href="#lista">Ver todos os fármacos</a> · <a href="#psicoterapias">Ver psicoterapias</a></div>'}${pf}`;
}
function renderSobreAntigo(){
  const M=document.getElementById('main');
  M.innerHTML=`<div class="page-h"><h1>Sobre o guia</h1></div><div class="panel" style="max-width:860px">${md(D.meta.sobre||'')}${IVX.sobre?'<br><br>'+md(IVX.sobre):''}
  <h3 style="margin-top:16px" class="eyebrow">Legenda</h3>
  <p><span class="sev contraindicada">contraindicada</span> <span class="sev grave">grave</span> <span class="sev moderada">moderada</span> <span class="sev leve">leve</span></p>
  <p><span class="nv preferencial">preferencial</span> <span class="nv aceitavel">aceitável</span> <span class="nv cautela">cautela</span> <span class="nv evitar">evitar</span> <span class="nv contraindicado">contraindicado</span></p>
  <p class="small muted">Versão dos dados: ${esc(D.meta.revisao)} · ${F.length} fichas.</p></div>`;
}


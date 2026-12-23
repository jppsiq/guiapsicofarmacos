/* ---------- DADOS POR ÁREA ----------
   No site publicado, a página traz só o essencial. O detalhe de cada área (notas do Stahl, condições,
   psicoeducação, psicoterapias e intervenções) vem de um arquivo à parte na primeira vez que a área é aberta
   e é juntado aos mesmos objetos que o resto do código já usa. No arquivo único, tudo já vem embutido. */
const AREAS_ARQ=(D.meta&&D.meta.areas)||null;
const AREAS_OK=new Set();
const AREAS_P={};
function areaPronta(a){ return !AREAS_ARQ||!AREAS_ARQ[a]||AREAS_OK.has(a); }
function carregaArea(a){
  if(areaPronta(a)) return Promise.resolve();
  if(AREAS_P[a]) return AREAS_P[a];
  AREAS_P[a]=fetch(AREAS_ARQ[a]).then(r=>{ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
    .then(x=>{ juntaArea(a,x); AREAS_OK.add(a); })
    .catch(e=>{ delete AREAS_P[a]; throw e; });
  return AREAS_P[a];
}
const carregaAreas=l=>Promise.all(l.map(carregaArea));
/* junta lista a lista, item a item, para não trocar os objetos que outras partes já guardam */
function juntaLista(alvo,novo){ if(!Array.isArray(novo)) return novo; if(!Array.isArray(alvo)) return novo;
  novo.forEach((n,i)=>{ const v=alvo.find(x=>x&&n&&x.id!==undefined&&x.id===n.id)||(alvo[i]&&alvo[i].id===undefined?alvo[i]:null); if(v&&typeof n==='object') Object.assign(v,n); else alvo[i]=n; });
  return alvo; }
function juntaObj(alvo,novo){ Object.entries(novo||{}).forEach(([k,v])=>{ if(Array.isArray(v)&&Array.isArray(alvo[k])) juntaLista(alvo[k],v); else alvo[k]=v; }); }
function juntaArea(a,x){
  if(a==='stahl') F.forEach(f=>{ if(x[f.id]) f.stahl=x[f.id]; });
  else if(a==='condicoes'){ const DC=D.condicoes||(D.condicoes={}); Object.entries(x).forEach(([g,v])=>{ DC[g]=Object.assign(DC[g]||{},v); }); }
  else if(a==='psicoeducacao') Object.entries(x).forEach(([g,o])=>arr((D.psicoeducacao||{})[g]).forEach(s=>{ if(o[s.id]) Object.assign(s,o[s.id]); }));
  else if(a==='psicoterapias'){ arr((D.psicoterapias||{}).modulos).forEach(m=>{ const v=x.modulos[m.id]; if(v) juntaObj(m,v); }); if(x.decisao&&D.psicoterapias) D.psicoterapias.decisao=x.decisao; }
  else if(a==='intervencoes'){ const fs=(typeof IVM!=='undefined')?IVM:[]; fs.forEach(m=>{ const v=x.fichas[m.id]; if(v) juntaObj(m,v); }); }
  else if(a==='figuras'){ Object.entries(x).forEach(([k,t])=>{ if(D.cenas&&D.cenas[k]) D.cenas[k].s=t; }); }
  if(typeof MT_CACHE!=='undefined') MT_CACHE.clear();
}
/* áreas de que cada rota precisa antes de desenhar */
function areasDaRota(r){
  const v=r.v, arg=String(r.arg||''), sub=arg.split('--')[0];
  if(v==='ficha') return ['stahl'];
  if(v==='condicao') return ['condicoes'];
  if(v==='psicoterapia') return ['psicoterapias'];
  if(v==='intervencao') return ['intervencoes'];
  if(v==='psico') return ['psicoeducacao'];
  if(v==='referencias') return ['psicoterapias','intervencoes'];
  if(v==='psicoterapias') return sub?['psicoterapias']:[];
  if(v==='intervencoes') return sub?['intervencoes']:[];
  if(v==='material'){ if(arg.startsWith('psico-')) return ['psicoeducacao']; if(arg.startsWith('farmaco-')) return [];
    return (typeof IVid!=='undefined'&&IVid[sub])?['intervencoes','figuras']:['psicoterapias','figuras']; }
  return [];
}
/* tela de espera e de erro enquanto a área chega */
function areaEspera(M,areas,depois){
  const h=location.hash;
  M.innerHTML='<p class="area-espera" role="status">Carregando esta parte do guia…</p>';
  carregaAreas(areas).then(()=>{ if(location.hash===h) depois(); }).catch(()=>{
    if(location.hash!==h) return;
    M.innerHTML=`<div class="panel area-erro" role="alert"><h1>Não foi possível abrir esta página</h1><p>Esta parte do guia ainda não foi baixada para uso sem internet. Verifique a conexão e tente de novo.</p><p><button type="button" class="btn" id="area-tenta">Tentar de novo</button> <a href="#inicio">Voltar ao início</a></p></div>`;
    const b=document.getElementById('area-tenta'); if(b) b.onclick=()=>areaEspera(M,areas,depois);
  });
}
/* depois da primeira tela, baixa as outras áreas em segundo plano */
function areasFundo(){
  if(!AREAS_ARQ) return;
  const fila=Object.keys(AREAS_ARQ).filter(a=>!areaPronta(a));
  const prox=()=>{ const a=fila.shift(); if(!a) return; carregaArea(a).catch(()=>{}).then(()=>setTimeout(prox,400)); };
  const ini=()=>setTimeout(prox,1500);
  if('requestIdleCallback' in window) requestIdleCallback(ini,{timeout:4000}); else ini();
}

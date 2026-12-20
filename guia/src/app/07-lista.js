/* ---------- LISTA ---------- */
function indicacoesTodas(){ const m=new Map(); F.forEach(f=>arr(f.indicacoes).forEach(i=>{ const k=norm(i.grupo||i.condicao); if(!m.has(k)) m.set(k,i.grupo||i.condicao); })); return [...m.values()].sort((a,b)=>a.localeCompare(b,'pt')); }
const AE_FILT=[['sedacao','Pouca sedação'],['peso','Pouco ganho de peso'],['sexual','Pouca disfunção sexual'],['anticolinergico','Baixa carga anticolinérgica'],['qt','Baixo risco de QT'],['eps','Poucos sintomas extrapiramidais'],['prolactina','Pouca hiperprolactinemia'],['metabolico','Baixo risco metabólico'],['hipotensao','Pouca hipotensão']];
const POPS=[['gestacao','Gestação'],['lactacao','Lactação'],['idosos','Idosos'],['pediatria','Crianças e adolescentes'],['renal','Insuficiência renal'],['hepatica','Insuficiência hepática'],['cardiopatas','Cardiopatas']];
function listaHTML(rs, agrupar){
  if(!rs.length) return '<div class="drug-list"><div class="empty">Nenhum fármaco encontrado. Tente o nome genérico, um nome comercial ou uma indicação.</div></div>';
  let h='<div class="drug-list">'; let g=null;
  rs.forEach(({f,why})=>{
    if(agrupar){ const k=clsName(f.classe)+(subBase(f)?' · '+subBase(f):''); if(k!==g){ g=k; h+=`<div class="grp-h">${esc(k)}</div>`; } }
    const ap=apPrincipal(f);
    h+=`<a class="drow" href="#ficha-${f.id}"><span class="pill-mini">${ap?pillSVG(ap,true):`<span class="cdot" style="--cc:${clsColor(f.classe)}" aria-hidden="true"></span>`}</span><div><h3>${esc(f.nome)} ${S.fav.has(f.id)?`<span class="star" aria-label="favorito" style="width:14px;height:14px;display:inline-block">${I.star}</span>`:''} ${f.comercializacao&&f.comercializacao!=='disponivel'?'<span class="badge warn">'+esc(f.comercializacao==='nao_comercializado'?'não comercializado no Brasil':'disponibilidade restrita')+'</span>':''}</h3>
      <div class="meta">${agrupar?(f.subclasse!==subBase(f)?`<span>${esc(f.subclasse.replace(subBase(f),'').trim().replace(/^\(|\)$/g,''))}</span>`:''):clsChip(f)}<span>${esc(arr(f.nomes_comerciais).slice(0,3).join(', '))}</span></div>${why?`<div class="why">${esc(why)}</div>`:''}</div>
      <div class="side">${f.receita?`<span class="rec rec-${esc(String(f.receita).toLowerCase().replace(/[^a-z0-9]/g,''))}" title="${esc(f.receita_nota||'Tipo de receita')}">${esc(f.receita)}</span>`:''}${f.rename?'<span class="rn" title="Consta na Relação Nacional de Medicamentos Essenciais (RENAME)">RENAME</span>':''}</div></a>`;
  });
  return h+'</div>';
}


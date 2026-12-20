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
      <div class="side">${f.receita?`<span class="badge rec" title="${esc(f.receita_nota||'Tipo de receita')}">${esc(f.receita)}</span>`:''}${f.rename?'<span class="badge ok" title="Consta na Relação Nacional de Medicamentos Essenciais (RENAME)">RENAME</span>':''}</div></a>`;
  });
  return h+'</div>';
}
function renderLista(){
  const M=document.getElementById('main');
  const fl=S.filtros;
  let rs = buscar(S.q);
  if(fl.classe) rs=rs.filter(({f})=>f.classe===fl.classe||arr(f.classes_secundarias).includes(fl.classe));
  if(fl.indicacao) rs=rs.filter(({f})=>arr(f.indicacoes).some(i=>norm(i.grupo||i.condicao)===norm(fl.indicacao)));
  if(fl.pop) rs=rs.filter(({f})=>{ const p=((f.populacoes||{})[fl.pop]||{}).nivel; return p==='preferencial'||p==='aceitavel'; });
  fl.ae.forEach(k=>{ rs=rs.filter(({f})=>((f.perfil||{})[k]||0)<=1); });
  const agrupar = !S.q;
  if(agrupar){ const ord=Object.fromEntries(D.classes.map((c,i)=>[c.id,i])); rs.sort((a,b)=>(ord[a.f.classe]-ord[b.f.classe])||(SUBORD[a.f.classe+'|'+subBase(a.f)]-SUBORD[b.f.classe+'|'+subBase(b.f)])||a.f.nome.localeCompare(b.f.nome,'pt')); }
  const focused = document.activeElement && document.activeElement.id;
  const titulo = fl.classe? clsName(fl.classe) : S.q? `Resultados para “${esc(S.q)}”` : 'Todos os fármacos';
  const ativos = (fl.classe?1:0)+(fl.indicacao?1:0)+(fl.pop?1:0)+fl.ae.length;
  const cdesc = fl.classe && CL[fl.classe] ? CL[fl.classe] : null;
  const bgOutros = S.q ? buscaGrupos(S.q) : '';
  M.innerHTML = `<div class="lista-wrap">
    <aside class="filtros" id="filtros" aria-label="Filtros">
      <fieldset><legend class="eyebrow">Classe</legend><select id="f-classe"><option value="">Todas</option>${D.classes.map(c=>`<option value="${c.id}" ${fl.classe===c.id?'selected':''}>${esc(c.nome)}</option>`).join('')}</select></fieldset>
      <fieldset><legend class="eyebrow">Indicação</legend><select id="f-ind"><option value="">Todas</option>${indicacoesTodas().map(i=>`<option ${norm(fl.indicacao)===norm(i)?'selected':''}>${esc(i)}</option>`).join('')}</select></fieldset>
      <fieldset><legend class="eyebrow">População especial</legend><select id="f-pop"><option value="">Nenhuma</option>${POPS.map(([k,l])=>`<option value="${k}" ${fl.pop===k?'selected':''}>${l}: preferencial ou aceitável</option>`).join('')}</select></fieldset>
      <fieldset><legend class="eyebrow">Perfil de efeitos adversos</legend>${AE_FILT.map(([k,l])=>`<label><input type="checkbox" id="ae-${k}" value="${k}" ${fl.ae.includes(k)?'checked':''}> ${l}</label>`).join('')}</fieldset>
      ${ativos?'<button class="btn" id="f-limpar">Limpar filtros</button>':''}
    </aside>
    <section>
      <div class="res-head"><h1>${titulo}</h1><div style="display:flex;gap:8px;align-items:center"><span class="muted small">${rs.length} ${rs.length===1?'fármaco':'fármacos'}</span><button class="btn filtros-toggle" id="ftog">Filtros${ativos?` (${ativos})`:''}</button></div></div>

      <p class="legenda small muted"><span class="badge rec">C1</span> tipo de receita (C1, B1, A1 etc. são listas da Portaria 344/98) · <span class="badge ok">RENAME</span> consta na Relação Nacional de Medicamentos Essenciais</p>
      ${cdesc?`<div class="panel" style="margin-bottom:14px"><p style="margin:0 0 10px;max-width:80ch">${md(cdesc.descricao||cdesc.resumo||'')}</p>${sinapseSVG(cdesc.diagrama)}</div>`:''}
      ${S.q&&rs.length?'<h2 class="sec bg-farm-h">Fármacos</h2>':''}${S.q&&!rs.length&&bgOutros?'':listaHTML(rs, agrupar)}
      ${bgOutros}
    </section></div>`;
  const re=()=>renderLista();
  document.getElementById('f-classe').onchange=e=>{fl.classe=e.target.value;re();};
  document.getElementById('f-ind').onchange=e=>{fl.indicacao=e.target.value;re();};
  document.getElementById('f-pop').onchange=e=>{fl.pop=e.target.value;re();};
  AE_FILT.forEach(([k])=>{ document.getElementById('ae-'+k).onchange=e=>{ fl.ae = e.target.checked ? [...fl.ae,k] : fl.ae.filter(x=>x!==k); re(); }; });
  const lp=document.getElementById('f-limpar'); if(lp) lp.onclick=()=>{ S.filtros={classe:'',indicacao:'',pop:'',ae:[]}; re(); };
  document.getElementById('ftog').onclick=()=>document.getElementById('filtros').classList.toggle('open');
  if(ativos && window.innerWidth<900 && S._fopen) document.getElementById('filtros').classList.add('open');
  document.getElementById('filtros').addEventListener('change',()=>{S._fopen=true;});
  if(focused==='q') document.getElementById('q').focus();
}


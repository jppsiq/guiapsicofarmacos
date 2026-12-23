/* ---------- PSICOEDUCAÇÃO E MATERIAIS: uma biblioteca com tudo o que se imprime ----------
   520 materiais (266 fichas de psicoeducação, 223 folhas de psicoterapia e 31 de intervenções), os instrumentos
   com direitos autorais (só indicados) e, para o profissional, o cartão e o PDF de cada fármaco.
   Cada material tem um endereço próprio: #material-<id>. */
const MAT_TIPOS=['guia explicativo','diário ou registro','plano','checklist','cartão de bolso','exercício','roteiro de sessão'];
const MAT_TIPO_ROT=t=>t?t.charAt(0).toUpperCase()+t.slice(1):'';
const MAT_PARA={paciente:'Paciente',familia:'Família',ambos:'Paciente e família',clinico:'Profissional'};
const MAT_PARA_ROT={paciente:'Para o paciente',familia:'Para a família',ambos:'Para o paciente e a família',clinico:'Para o profissional'};
const MAT_ORIGEM=[['psicoeducacao','Psicoeducação'],['psicoterapias','Psicoterapias'],['intervencoes','Intervenções'],['externo','Instrumentos com direitos autorais'],['farmacos','Fichas de fármacos']];
const MAT_ORIGEM_ROT=Object.fromEntries(MAT_ORIGEM);
let MAT_LISTA=null, MAT_ID=null;
function matParaPE(p){ const t=norm(p||'paciente e familia'); const pa=t.includes('pacien'), fa=t.includes('famil'); return pa&&fa?'ambos':fa?'familia':pa?'paciente':'ambos'; }
function matLista(){
  if(MAT_LISTA) return MAT_LISTA;
  const L=[];
  Object.keys(PE).sort((a,b)=>a.localeCompare(b,'pt')).forEach(g=>arr(PE[g]).forEach(s=>L.push({id:'psico-'+slugCond(g)+'--'+s.id,k:'pe',g,s,t:s.titulo,sub:s.subtitulo||'',para:matParaPE(s.publico),tipo:s.tipo||'guia explicativo',conds:[g],origem:'psicoeducacao',onde:g})));
  const mod=(m,iv)=>{ const conds=[...new Set(arr(m.indicacoes).filter(i=>i.papel!=='X').map(i=>i.condicao))];
    arr(m.materiais).forEach(x=>{ const ext=x.modelo==='indicacao-externa';
      L.push({id:m.id+'--'+x.id,k:ext?'ext':(iv?'iv':'ps'),m,x,t:x.titulo||x.nome,sub:x.subtitulo||'',para:x.publico==='clinico'?'clinico':x.publico==='familia'?'familia':'paciente',tipo:ext?null:(x.tipo||'guia explicativo'),conds,origem:ext?'externo':iv?'intervencoes':'psicoterapias',onde:iv?(m.nome_curto||m.nome):m.nome}); }); };
  PSM.forEach(m=>mod(m,false));
  (typeof IVM!=='undefined'?IVM:[]).forEach(m=>mod(m,true));
  const condF={}; Object.entries(COND).forEach(([g,l])=>l.forEach(({f})=>{ (condF[f.id]=condF[f.id]||new Set()).add(g); }));
  F.slice().sort((a,b)=>a.nome.localeCompare(b.nome,'pt')).forEach(f=>L.push({id:'farmaco-'+f.id,k:'ficha',f,t:f.nome,sub:'Cartão de 1 página e PDF completo',para:'clinico',tipo:null,conds:[...(condF[f.id]||[])],origem:'farmacos',onde:clsName(f.classe)}));
  L.forEach(it=>{ it.busca=norm([it.t,it.sub,it.onde,it.conds.join(' '),it.tipo||'',it.k==='ficha'?arr(it.f.nomes_comerciais).join(' '):''].join(' ')); });
  MAT_LISTA=L; MAT_ID=Object.fromEntries(L.map(it=>[it.id,it])); return L;
}
const matPorId=id=>{ matLista(); return MAT_ID[id]||null; };
const matAreas=it=>it.k==='pe'?['psicoeducacao']:it.k==='ps'?['psicoterapias']:it.k==='iv'?['intervencoes']:[];
const matLinha=it=>[MAT_PARA_ROT[it.para],it.k==='ficha'?'Ficha do fármaco':it.k==='ext'?'Instrumento externo':MAT_TIPO_ROT(it.tipo)].filter(Boolean).join(' · ');

/* ---------- miniatura: a própria folha, reduzida ---------- */
const A4_W=794;
function matMiniHTML(it){
  if(it.k==='pe') return `<div class="mt-mini-in pe-papel">${peFolha(it.g,it.s)}</div>`;
  if(it.k==='ps'||it.k==='iv'){ const L=mtLay(it.m,it.x); return `<div class="mt-mini-svg">${mtSVG(L.pages[0],{label:it.t})}</div>`; }
  if(it.k==='ficha') return `<div class="mt-mini-in mt-mini-cartao">${cartaoHTML(it.f)}</div>`;
  return `<div class="mt-mini-ext"><b>${esc(it.t)}</b><span>Instrumento com direitos autorais. O guia indica onde obter.</span></div>`;
}
function matEscala(el){ const w=el.clientWidth; if(!w) return; el.style.setProperty('--k',(w/A4_W).toFixed(4)); }
const MAT_RO=('ResizeObserver' in window)?new ResizeObserver(es=>es.forEach(e=>matEscala(e.target))):null;
let MAT_IO=null;
function matPinta(el){
  if(el.dataset.ok) return; const it=matPorId(el.dataset.mt); if(!it) return; el.dataset.ok='1';
  carregaAreas(matAreas(it)).then(()=>{ try{ el.innerHTML=matMiniHTML(it); }catch(e){ el.innerHTML=''; } el.classList.add('pronta'); matEscala(el); if(MAT_RO) MAT_RO.observe(el); })
    .catch(()=>{ delete el.dataset.ok; });
}
function matMinis(root){
  const els=[...(root||document).querySelectorAll('.mt-mini[data-mt]:not([data-ok])')];
  if(!('IntersectionObserver' in window)){ els.forEach(matPinta); return; }
  if(!MAT_IO) MAT_IO=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ MAT_IO.unobserve(e.target); matPinta(e.target); } }),{rootMargin:'400px 0px'});
  els.forEach(el=>MAT_IO.observe(el));
}
const matCard=it=>`<article class="mtc"><a class="mtc-a" href="#material-${it.id}" tabindex="-1" aria-hidden="true"><div class="mt-mini" data-mt="${it.id}"><span class="mt-mini-ph">${esc(it.k==='ficha'?'Cartão':MAT_TIPO_ROT(it.tipo)||'Instrumento')}</span></div></a>
  <h3 class="mtc-t"><a href="#material-${it.id}">${esc(it.t)}</a></h3><p class="mtc-s">${esc(matLinha(it))}</p><p class="mtc-o">${esc(it.onde)}</p></article>`;

/* ---------- a biblioteca ---------- */
const MAT_ST={q:'',para:'',tipo:'',cond:'',origem:'',_h:null};
function matLeParams(){ if(MAT_ST._h===location.hash) return; MAT_ST._h=location.hash; const p=rotaParams(); if(![...p.keys()].length){ if(MAT_ST.q||MAT_ST.para||MAT_ST.tipo||MAT_ST.cond||MAT_ST.origem){ rotaGrava({q:MAT_ST.q,para:MAT_ST.para,tipo:MAT_ST.tipo,cond:MAT_ST.cond,origem:MAT_ST.origem}); MAT_ST._h=location.hash; } return; }
  MAT_ST.q=p.get('q')||''; MAT_ST.para=p.get('para')||''; MAT_ST.tipo=p.get('tipo')||''; MAT_ST.origem=p.get('origem')||''; const c=p.get('cond')||''; MAT_ST.cond=c.replace(/^c:/,''); }
function renderPsicoLista(){
  const M=document.getElementById('main'); matLeParams(); const L=matLista();
  const nImp=L.filter(it=>it.k==='pe'||it.k==='ps'||it.k==='iv').length, nExt=L.filter(it=>it.k==='ext').length;
  const passa=(it,sem)=>{
    if(sem!=='para'&&MAT_ST.para){ if(MAT_ST.para==='paciente'&&!(it.para==='paciente'||it.para==='ambos')) return false; if(MAT_ST.para==='familia'&&!(it.para==='familia'||it.para==='ambos')) return false; if(MAT_ST.para==='clinico'&&it.para!=='clinico') return false; }
    if(sem!=='tipo'&&MAT_ST.tipo&&it.tipo!==MAT_ST.tipo) return false;
    if(sem!=='cond'&&MAT_ST.cond&&!it.conds.includes(MAT_ST.cond)) return false;
    if(sem!=='origem'&&MAT_ST.origem&&it.origem!==MAT_ST.origem) return false;
    if(MAT_ST.q){ const ws=norm(MAT_ST.q).trim().split(/\s+/).filter(Boolean); if(!ws.every(w=>it.busca.includes(w))) return false; }
    return true; };
  const grava=()=>{ rotaGrava({q:MAT_ST.q,para:MAT_ST.para,tipo:MAT_ST.tipo,cond:MAT_ST.cond,origem:MAT_ST.origem}); MAT_ST._h=location.hash; };
  const cfg=()=>{ const rs=L.filter(it=>passa(it));
    const cnt=(sem,f)=>L.filter(it=>passa(it,sem)&&f(it)).length;
    const conds=[...new Set(L.flatMap(it=>it.conds))].filter(g=>COND[g]||(D.condicoes||{})[g]);
    return {id:'mat',q:{v:MAT_ST.q,ph:'Buscar material (ex.: diário do sono, plano de crise, lítio)',aria:'Buscar materiais'},rotN:['material','materiais'],n:rs.length,
      menus:[
        {k:'para',rot:'Para quem',todos:'Todos',valor:MAT_ST.para,op:[['paciente','Paciente'],['familia','Família'],['clinico','Profissional']].map(([v,l])=>({v,l,n:cnt('para',it=>v==='paciente'?(it.para==='paciente'||it.para==='ambos'):v==='familia'?(it.para==='familia'||it.para==='ambos'):it.para===v)}))},
        {k:'tipo',rot:'Tipo',todos:'Todos os tipos',valor:MAT_ST.tipo,op:MAT_TIPOS.map(t=>({v:t,l:MAT_TIPO_ROT(t),n:cnt('tipo',it=>it.tipo===t)}))},
        {k:'cond',rot:'Condição',todos:'Todas as condições',busca:true,valor:MAT_ST.cond,op:conds.map(g=>({v:g,l:g,g:AREA_DA(g),n:cnt('cond',it=>it.conds.includes(g))})).filter(o=>o.n||o.v===MAT_ST.cond).sort((a,b)=>ordArea(a.g,b.g)||a.l.localeCompare(b.l,'pt'))},
        {k:'origem',rot:'Origem',todos:'Todas',valor:MAT_ST.origem,op:MAT_ORIGEM.map(([v,l])=>({v,l,n:cnt('origem',it=>it.origem===v)}))}
      ]}; };
  const c0=cfg();
  M.innerHTML=`<div class="page-h">${pgArte('psicoeducacao')}<h1>Psicoeducação e materiais</h1><p>${nImp} materiais para imprimir: ${PE_N} fichas de psicoeducação, ${PS_NMAT} folhas de psicoterapia e ${L.filter(it=>it.k==='iv').length} de intervenções. Mais ${nExt} instrumentos com direitos autorais, só indicados, e o cartão de cada fármaco para o profissional.</p></div>
    <div id="mat-fx">${fxHTML(c0)}</div><div id="mat-out"></div>`;
  const pintar=()=>{ const rs=L.filter(it=>passa(it)); const out=document.getElementById('mat-out');
    if(!rs.length){ out.innerHTML='<p class="vazio">Nenhum material com esses filtros. Tente outro termo ou limpe os filtros.</p>'; }
    else if(MAT_ST.origem||MAT_ST.q||MAT_ST.cond||MAT_ST.tipo||MAT_ST.para) out.innerHTML=`<div class="mtcs">${rs.map(matCard).join('')}</div>`;
    else out.innerHTML=MAT_ORIGEM.map(([o,t])=>{ const l=rs.filter(it=>it.origem===o); return l.length?`<section class="mtg"><h2 class="cf-gh">${esc(t)}<span>${l.length}</span></h2><div class="mtcs">${l.map(matCard).join('')}</div></section>`:''; }).join('');
    const n=document.querySelector('#mat-fx .fx-cnt'); if(n) n.textContent=`${rs.length} ${rs.length===1?'material':'materiais'}`;
    matMinis(out); };
  pintar();
  fxLiga(M,{...c0,
    mudou:(k,v)=>{ MAT_ST[k]=v||''; grava(); renderPsicoLista(); },
    busca:t=>{ MAT_ST.q=t; grava(); pintar(); },
    limpa:()=>{ Object.assign(MAT_ST,{q:'',para:'',tipo:'',cond:'',origem:''}); grava(); renderPsicoLista(); }});
  document.title='Psicoeducação e materiais · Guia de Psicofármacos';
}

/* ---------- a página de um material: só a folha ---------- */
function matCopia(id){
  const url=location.origin+location.pathname+'#material-'+id;
  const ok=()=>toast('Link copiado. Cole na mensagem para o paciente ou no prontuário.');
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok,()=>window.prompt('Copie o link:',url));
  else window.prompt('Copie o link:',url);
}
function matBarra(it,acoes){
  return `<div class="mt-barra noprint"><a class="mt-volta" href="#psicoeducacao">← Psicoeducação e materiais</a>
    <div class="mt-meta"><span>${esc(matLinha(it))}</span>${it.onde?`<span>${esc(it.onde)}</span>`:''}</div>
    <div class="mt-acoes">${acoes}<button type="button" class="btn" data-copia="${esc(it.id)}">${I.link||''}Copiar link</button></div></div>`;
}
function renderMaterialPE(it){
  const M=document.getElementById('main');
  M.innerHTML=`${matBarra(it,`<button type="button" class="btn pri" id="pe-print">${I.print||''}Imprimir ou salvar PDF</button>`)}
    <div class="pe-papel">${peFolha(it.g,it.s)}</div>
    <p class="mt-rod noprint small"><a href="#condicao-${slugCond(it.g)}">Ver a condição: ${esc(it.g)}</a></p>`;
  document.getElementById('pe-print').onclick=imprimirPE;
  document.title=it.t+' · Psicoeducação';
}
function renderMaterialFicha(it){
  const M=document.getElementById('main'); const f=it.f;
  M.innerHTML=`${matBarra(it,`<button type="button" class="btn pri" id="mf-card">${I.print||''}Imprimir o cartão de 1 página</button><button type="button" class="btn" id="mf-pdf">${I.pdf||''}PDF completo da ficha</button>`)}
    <div class="ficha ficha-so-cartao">${cartaoHTML(f)}</div>
    <p class="mt-rod noprint small"><a href="#ficha-${f.id}">Abrir a ficha de ${esc(f.nome)}</a></p>`;
  document.getElementById('mf-card').onclick=()=>exportarPDF(f,'cartao');
  document.getElementById('mf-pdf').onclick=()=>{ location.hash='#ficha-'+f.id; carregaArea('stahl').then(()=>setTimeout(()=>exportarPDF(f),500)).catch(()=>{}); };
  document.title='Cartão de 1 página: '+f.nome+' · Guia de Psicofármacos';
}
document.addEventListener('click',e=>{ const b=e.target.closest('[data-copia]'); if(b){ e.preventDefault(); matCopia(b.dataset.copia); } });

/* ---------- "Para entregar ao paciente": até três materiais na condição, na ficha, na psicoterapia e na intervenção ---------- */
const MAT_TIPO_ORD=t=>{ const i=MAT_TIPOS.indexOf(t); return i<0?9:i; };
const matPaciente=it=>(it.k==='pe'||it.k==='ps'||it.k==='iv')&&it.para!=='clinico';
function entregaHTML(lista,todos){
  if(!lista.length) return '';
  const n=lista.length, l=lista.slice(0,3);
  return `<section class="entrega noprint" aria-label="Para entregar ao paciente"><div class="entrega-h"><h2>Para entregar ao paciente</h2>${n>3&&todos?`<a href="${todos}">Ver os ${n} materiais</a>`:''}</div>
    <div class="entrega-l">${l.map(it=>`<a class="entrega-i" href="#material-${it.id}"><span class="mt-mini mt-mini-s" data-mt="${it.id}" aria-hidden="true"></span><span class="entrega-tx"><b>${esc(it.t)}</b><small>${esc(MAT_TIPO_ROT(it.tipo))}</small></span></a>`).join('')}</div></section>`;
}
function entregaCondicao(g){
  const l=matLista().filter(it=>matPaciente(it)&&it.conds.includes(g)).sort((a,b)=>(a.k==='pe'?0:1)-(b.k==='pe'?0:1)||MAT_TIPO_ORD(a.tipo)-MAT_TIPO_ORD(b.tipo));
  return entregaHTML(l,'#psicoeducacao?cond='+encodeURIComponent(g));
}
const MAT_GENERICO=new Set(['carbonato','cloridrato','acido','oxalato','maleato','succinato','fumarato','tartarato','bromidrato','sulfato','hemifumarato','decanoato','palmitato','pamoato','enantato','depot','deposito','injetavel','intranasal','spray','liberacao','prolongada','oral','solucao','gotas','divalproato','vitamina']);
function entregaFicha(f){
  const ws=[...new Set([f.id].concat(norm(f.nome).split(/[^a-z0-9]+/)))].filter(w=>w.length>=5&&!MAT_GENERICO.has(w));
  if(!ws.length) return '';
  const re=new RegExp('(^|[^a-z])('+ws.map(w=>w.replace(/[^a-z0-9]/g,'')).join('|')+')');
  const l=matLista().filter(it=>it.k==='pe'&&it.para!=='clinico'&&re.test(norm(it.t+' '+it.sub))).sort((a,b)=>MAT_TIPO_ORD(a.tipo)-MAT_TIPO_ORD(b.tipo));
  return entregaHTML(l,'#psicoeducacao?q='+encodeURIComponent(ws[0]));
}
function entregaModulo(m){
  const l=matLista().filter(it=>matPaciente(it)&&it.m===m).sort((a,b)=>MAT_TIPO_ORD(a.tipo)-MAT_TIPO_ORD(b.tipo));
  return entregaHTML(l,'#'+(m._iv?'intervencao-':'psicoterapia-')+m.id+'~materiais');
}

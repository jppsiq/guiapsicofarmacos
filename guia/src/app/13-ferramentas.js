/* ---------- SELETOR DE FÁRMACOS ---------- */
function buscarClin(q){ const nq=norm(q).trim(); if(!nq) return []; return CLIN.filter(c=>norm([c.nome,c.grupo].concat(arr(c.sinonimos)).join(' ')).includes(nq)); }
function picker(host, onPick, filtro, comClin){
  host.innerHTML = `<div class="picker"><input type="search" placeholder="Digite o nome do fármaco" autocomplete="off" aria-label="Adicionar fármaco" id="pk-${host.id}"><ul hidden></ul></div>`;
  const inp=host.querySelector('input'), ul=host.querySelector('ul'); let hl=0, items=[];
  const draw=()=>{ const q=inp.value; items = buscar(q).map(r=>r.f).filter(f=>!filtro||filtro(f)).slice(0,10); if(comClin) items=items.concat(buscarClin(q).slice(0,8)); if(!q||!items.length){ ul.hidden=true; return; } hl=Math.min(hl,items.length-1); ul.innerHTML=items.map((f,i)=>`<li data-i="${i}" class="${i===hl?'hl':''}">${esc(f.nome)} <small>${f.clinico?esc(f.grupo)+' · não psiquiátrico':esc(clsName(f.classe))+(f.subclasse?' · '+esc(f.subclasse):'')}</small></li>`).join(''); ul.hidden=false; };
  inp.addEventListener('input',()=>{hl=0;draw();});
  inp.addEventListener('keydown',e=>{ if(e.key==='ArrowDown'){hl=Math.min(hl+1,items.length-1);draw();e.preventDefault();} else if(e.key==='ArrowUp'){hl=Math.max(hl-1,0);draw();e.preventDefault();} else if(e.key==='Enter'&&items[hl]){ onPick(items[hl]); inp.value=''; ul.hidden=true; } else if(e.key==='Escape'){ul.hidden=true;} });
  ul.addEventListener('mousedown',e=>{ const li=e.target.closest('li'); if(li){ e.preventDefault(); onPick(items[+li.dataset.i]); inp.value=''; ul.hidden=true; inp.focus(); } });
  inp.addEventListener('blur',()=>setTimeout(()=>ul.hidden=true,120));
}
function chips(ids, onRemove){ const B=typeof byAny!=='undefined'?byAny:byId; return `<div class="sel">${ids.filter(id=>B[id]).map(id=>{ const f=B[id]; return `<span class="chip" style="--cc:${f.clinico?'var(--cinza-texto)':clsColor(f.classe)}"><span class="dot"></span>${f.clinico?`<span>${esc(f.nome)}</span>`:`<a href="#ficha-${id}" style="color:inherit;text-decoration:none">${esc(f.nome)}</a>`}<button data-rm="${id}" aria-label="Remover ${esc(f.nome)}">×</button></span>`; }).join('')}</div>`; }

/* ---------- COMPARAR ---------- */
function renderComparar(){
  const M=document.getElementById('main');
  const fs=S.cmp.map(id=>byId[id]);
  const linhas=[
    ['Classe',f=>esc(clsName(f.classe))+(f.subclasse?' · '+esc(f.subclasse):'')],
    ['Nomes comerciais',f=>esc(arr(f.nomes_comerciais).slice(0,4).join(', '))],
    ['Apresentações',f=>arr(f.apresentacoes).map(a=>esc(a.forma)+': <span class="mono">'+esc(arr(a.doses).join(', '))+'</span>').join('<br>')],
    ['Mecanismo',f=>md((f.farmacodinamica||{}).resumo_curto||(f.farmacodinamica||{}).resumo||'')],
    ['Dose inicial',f=>md((f.prescricao||{}).dose_inicial)],
    ['Faixa habitual',f=>md((f.prescricao||{}).faixa)],
    ['Dose máxima',f=>md((f.prescricao||{}).dose_maxima)],
    ['Meia-vida',f=>md((f.farmacocinetica||{}).meia_vida)],
    ['Metabolismo',f=>md((f.farmacocinetica||{}).metabolismo)],
    ['Inibe',f=>{ const i=((f.farmacocinetica||{}).cyp||{}).inibe||{}; return Object.keys(i).length?Object.entries(i).map(([e,v])=>`<span class="mono">${e}</span> ${esc(v)}`).join('<br>'):'<span class="muted">sem inibição relevante</span>'; }],
    ['Perfil adverso',f=>perfilBars(f.perfil)],
    ['Risco de descontinuação',f=>md((f.suspensao||{}).risco)],
    ['Gestação',f=>{const p=(f.populacoes||{}).gestacao; return p&&p.nivel?`<span class="nv ${p.nivel}">${p.nivel==='aceitavel'?'aceitável':p.nivel}</span>`:''; }],
    ['Idosos',f=>{const p=(f.populacoes||{}).idosos; return p&&p.nivel?`<span class="nv ${p.nivel}">${p.nivel==='aceitavel'?'aceitável':p.nivel}</span>`:''; }],
    ['Receita',f=>`<span class="badge rec">${esc(f.receita||'')}</span>`],
    ['RENAME',f=>f.rename?'<span class="badge ok">sim</span>':'não'],
    ['Superdosagem',f=>md((f.superdosagem||{}).toxicidade||'')]
  ];
  M.innerHTML = `<div class="page-h">${pgArte('comparar')}<h1>Comparar fármacos</h1><p>Adicione até quatro fármacos, de preferência da mesma classe. A comparação fica salva neste navegador.</p></div>
    <div id="pk-cmp"></div>${chips(S.cmp)}
    ${fs.length<2?`<div class="panel empty">Adicione pelo menos dois fármacos. Exemplos prontos: ${[['sertralina','escitalopram'],['olanzapina','aripiprazol','quetiapina'],['clonazepam','alprazolam','lorazepam'],['litio','valproato','lamotrigina']].map(g=>`<a href="#comparar" data-set="${g.join(',')}">${g.map(id=>byId[id]?byId[id].nome:id).join(' × ')}</a>`).join(' · ')}</div>`:
    `<div class="radar-wrap">${radarSVG(fs)}</div><p class="small muted cmp-dica">Deslize a tabela para o lado para ver todos os fármacos. A primeira coluna fica fixa.</p><div class="scroll-x cmp-wrap"><table class="cmp"><thead><tr><th></th>${fs.map(f=>`<th><a href="#ficha-${f.id}" style="color:inherit">${esc(f.nome)}</a></th>`).join('')}</tr></thead><tbody>${linhas.map(([l,fn])=>`<tr><th>${l}</th>${fs.map(f=>`<td>${fn(f)||''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}`;
  picker(document.getElementById('pk-cmp'), f=>{ if(!S.cmp.includes(f.id)){ if(S.cmp.length>=4) S.cmp.shift(); S.cmp.push(f.id); saveSets(); renderComparar(); counters(); } });
  M.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{ S.cmp=S.cmp.filter(x=>x!==b.dataset.rm); saveSets(); renderComparar(); counters(); });
  M.querySelectorAll('[data-set]').forEach(a=>a.onclick=e=>{ e.preventDefault(); S.cmp=a.dataset.set.split(',').filter(id=>byId[id]); saveSets(); renderComparar(); counters(); });
}

/* ---------- INTERAÇÕES ---------- */
const ITX_EX=[
  ['Clozapina, fluvoxamina e tabagismo',['clozapina','fluvoxamina','x-tabaco']],
  ['Lítio, ibuprofeno e losartana',['litio','x-ibuprofeno','x-losartana']],
  ['Metadona, citalopram e quetiapina',['metadona','citalopram','quetiapina']],
  ['Sertralina, tramadol e ondansetrona',['sertralina','x-tramadol','x-ondansetrona']],
  ['Idoso: amitriptilina, prometazina e donepezila',['amitriptilina','prometazina','donepezila']],
  ['Carbamazepina, quetiapina e contraceptivo',['carbamazepina','quetiapina','x-contraceptivo']]
];
let itxF={g:new Set(), canal:new Set(), par:null};
const nomeCurto=f=>{ const n=f.nome.replace(/\s*\(.*?\)\s*/g,' ').trim(); return n.length>18?n.slice(0,17)+'…':n; };
function renderInteracoesBase(){
  const M=document.getElementById('main');
  S.itx=S.itx.filter(id=>byAny[id]); const fs=S.itx.map(id=>byAny[id]);
  let res=[]; const porPar={};
  for(let i=0;i<fs.length;i++) for(let j=i+1;j<fs.length;j++){ const r=interacoesPar(fs[i],fs[j]); porPar[fs[i].id+'|'+fs[j].id]=r; r.forEach(x=>res.push({...x,a:fs[i],b:fs[j],k:fs[i].id+'|'+fs[j].id})); }
  res.sort((x,y)=>gRank(x.g)-gRank(y.g));
  if(itxF.par&&!porPar[itxF.par]) itxF.par=null;
  const canais=[...new Set(res.map(r=>r.canal))].sort((a,b)=>a.localeCompare(b,'pt'));
  const filt=res.filter(r=>(!itxF.g.size||itxF.g.has(r.g))&&(!itxF.canal.size||itxF.canal.has(r.canal))&&(!itxF.par||r.k===itxF.par));
  const cont=GRAV.map(g=>[g,res.filter(r=>r.g===g).length]).filter(x=>x[1]);
  const carga=fs.length>=2?cargaCombinada(fs):[];
  const mapa=fs.length>=2?mapaMetabolico(fs):[];
  const matriz=()=>{ if(fs.length<3) return '';
    return `<h2 class="itx-h">Matriz da combinação</h2><p class="small muted" style="margin:0 0 8px">Cor pela interação mais grave do par; o número indica quantos alertas. Toque numa célula para filtrar a lista.</p><div class="scroll-x"><table class="mtx"><thead><tr><th></th>${fs.map(f=>`<th scope="col"><span>${esc(nomeCurto(f))}</span></th>`).join('')}</tr></thead><tbody>${fs.map((a,i)=>`<tr><th scope="row">${esc(nomeCurto(a))}</th>${fs.map((b,j)=>{ if(i===j) return '<td class="mc eu"></td>'; const k=i<j?a.id+'|'+b.id:b.id+'|'+a.id; const r=porPar[k]||[]; const g=r.length?r[0].g:'nada'; return `<td class="mc ${g}${itxF.par===k?' on':''}" data-par="${k}" title="${esc(a.nome)} + ${esc(b.nome)}: ${r.length?r.map(x=>x.g+': '+x.t).join('; '):'sem alerta'}">${r.length||'·'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`; };
  const cargaHTML=()=>{ if(!carga.length) return '';
    return `<h2 class="itx-h">Carga combinada</h2><p class="small muted" style="margin:0 0 8px">Soma dos efeitos de todos os itens selecionados (perfil de 0 a 3 de cada fármaco). Detecta riscos que só aparecem com três ou mais fármacos, mesmo quando cada par isolado parece aceitável.</p><div class="carga">${carga.map(l=>`<div class="cg ${l.alerta?'al':''}"><div class="cg-t">${l.alerta?I.alert:''}<b>${esc(l.t)}</b><span class="small muted">${l.conta?l.tot+' fármacos':'soma '+l.tot}</span></div><div class="cg-bar">${l.ct.map(([f,v],n)=>`<span style="flex:${v};--pc:${PAL[n%4]}" title="${esc(f.nome)}: ${v}">${esc(nomeCurto(f))}${l.conta?'':' '+v}</span>`).join('')}</div>${l.alerta?`<div class="small">${esc(l.msg)}</div>`:''}</div>`).join('')}</div>`; };
  const mapaHTML=()=>{ if(!mapa.length) return '';
    return `<h2 class="itx-h">Mapa metabólico da combinação</h2><p class="small muted" style="margin:0 0 8px">Para cada fármaco, quem na combinação eleva (inibição) ou reduz (indução) seus níveis, pelas vias de eliminação cadastradas.</p><div class="scroll-x"><table class="itable"><thead><tr><th>Fármaco</th><th>Vias relevantes</th><th>Níveis sobem com</th><th>Níveis caem com</th></tr></thead><tbody>${mapa.map(m=>`<tr><td><b>${esc(m.f.nome)}</b></td><td class="small">${esc(m.vias.join(', ')||'sem via CYP relevante')}</td><td class="small">${m.up.map(esc).join('<br>')||'·'}</td><td class="small">${m.down.map(esc).join('<br>')||'·'}</td></tr>`).join('')}</tbody></table></div>`; };
  const filtros=()=>`<div class="fbar"><span class="small muted">Gravidade</span>${cont.map(([g,n])=>`<button class="fchip sevf ${g} ${itxF.g.has(g)?'on':''}" data-fg="${g}">${n} ${g}</button>`).join('')}</div>
    <div class="fbar"><span class="small muted">Mecanismo</span>${canais.map(c=>`<button class="fchip ${itxF.canal.has(c)?'on':''}" data-fc="${esc(c)}">${esc(c)} <span class="muted">${res.filter(r=>r.canal===c).length}</span></button>`).join('')}${(itxF.g.size||itxF.canal.size||itxF.par)?`<button class="fchip limpa" id="f-limpa">Limpar filtros</button>`:''}</div>
    ${itxF.par?`<p class="small">Mostrando apenas: <b>${esc(byAny[itxF.par.split('|')[0]].nome)} + ${esc(byAny[itxF.par.split('|')[1]].nome)}</b></p>`:''}`;
  const semPar=Object.entries(porPar).filter(([,r])=>!r.length).map(([k])=>k.split('|').map(id=>byAny[id].nome).join(' + '));
  M.innerHTML = `<div class="page-h">${pgArte('interacoes')}<h1>Verificador de interações</h1><p>Escolha dois ou mais entre ${F.length} psicofármacos e ${CLIN.length} fármacos clínicos e substâncias. O verificador cruza cada par e, com três ou mais itens, soma as cargas da combinação.</p><details class="como"><summary>Como funciona</summary><p>Cada par é cruzado por pares específicos cadastrados (${arr(D.pares).length}), por regras farmacodinâmicas (serotonina e MAO, QT, depressão do SNC e respiratória, carga anticolinérgica e íleo, hipotensão, limiar convulsivo, sangramento, lítio, sódio, bradicardia, medula, fígado e amônia, metabolismo, prolactina, dopamina, pressão, antagonismos) e por regras farmacocinéticas que consideram a força do inibidor ou indutor e o peso de cada via na eliminação do outro fármaco (CYP1A2, 2B6, 2C8, 2C9, 2C19, 2D6, 3A4, UGT, P-gp e pró-fármacos). Com três ou mais itens, o verificador também soma as cargas de toda a combinação.</p></details></div>
    <div id="pk-itx"></div>${chips(S.itx)}
    ${fs.length?`<button class="btn" id="itx-clear" style="margin-bottom:12px">Limpar seleção</button>`:''}
    ${fs.length<2?`<div class="panel empty">Adicione pelo menos dois fármacos para verificar interações.<p class="exs-t">Exemplos prontos</p><div class="exs">${ITX_EX.map((e,n)=>`<button class="fchip" data-ex="${n}">${esc(e[0])}</button>`).join('')}</div></div>`:
      `${itxVeredito(fs,res,cont,Object.keys(porPar).length)}
      ${itxCard(matriz())}
      ${fs.length>=3?itxCard(cargaHTML()):''}
      ${res.length?`<section class="itx-card itx-alertas"><h2 class="itx-h">Alertas por par</h2>${filtros()}<div>${filt.map(r=>`<div class="irow"><div><span class="sev ${r.g}">${r.g}</span></div><div><div class="par">${esc(r.a.nome)} + ${esc(r.b.nome)} · ${esc(r.canal)} · ${esc(r.orig)}</div><h4>${esc(r.t)}</h4><p>${md(r.m)}</p><p><b>Conduta:</b> ${md(r.c)}</p></div></div>`).join('')||'<p class="muted">Nenhum alerta com esses filtros.</p>'}</div></section>`:''}
      ${semPar.length&&res.length?`<p class="small muted" style="margin-top:10px">Pares sem alerta pelas regras: ${esc(semPar.join('; '))}.</p>`:''}
      ${fs.length<3?itxCard(cargaHTML()):''}
      ${itxCard(mapaHTML())}`}
    <div class="warnbox" style="margin-top:18px">O motor usa dados de bula e de referências de interação agrupados por mecanismo; as magnitudes são estimativas por classe e a gravidade real depende de dose, idade, função renal e hepática, genótipo e tempo de associação. O catálogo não psiquiátrico não é exaustivo: a ausência de alerta não garante segurança. Confira a bula e uma base de interações em polifarmácia extensa.</div>`;
  picker(document.getElementById('pk-itx'), f=>{ if(!S.itx.includes(f.id)){ S.itx.push(f.id); saveSets(); renderInteracoes(); counters(); } }, null, true);
  M.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{ S.itx=S.itx.filter(x=>x!==b.dataset.rm); saveSets(); renderInteracoes(); counters(); });
  const c=document.getElementById('itx-clear'); if(c) c.onclick=()=>{ S.itx=[]; itxF={g:new Set(),canal:new Set(),par:null}; saveSets(); renderInteracoes(); counters(); };
  M.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{ S.itx=ITX_EX[+b.dataset.ex][1].filter(id=>byAny[id]); saveSets(); renderInteracoes(); counters(); });
  M.querySelectorAll('[data-fg]').forEach(b=>b.onclick=()=>{ const g=b.dataset.fg; itxF.g.has(g)?itxF.g.delete(g):itxF.g.add(g); renderInteracoes(); });
  M.querySelectorAll('[data-fc]').forEach(b=>b.onclick=()=>{ const g=b.dataset.fc; itxF.canal.has(g)?itxF.canal.delete(g):itxF.canal.add(g); renderInteracoes(); });
  M.querySelectorAll('[data-par]').forEach(b=>b.onclick=()=>{ itxF.par=itxF.par===b.dataset.par?null:b.dataset.par; renderInteracoes(); const l=M.querySelector('.fbar'); if(l) l.scrollIntoView({behavior:'smooth',block:'start'}); });
  const fl=document.getElementById('f-limpa'); if(fl) fl.onclick=()=>{ itxF={g:new Set(),canal:new Set(),par:null}; renderInteracoes(); };
}

/* ---------- EQUIVALÊNCIAS ---------- */
let eqTab = store.get('eqtab', null);
/* o endereço guarda a conversão (#equivalencias?de=diazepam&para=clonazepam&dose=10): a busca abre pronta e o link pode ser enviado */
function renderEquiv(){
  const M=document.getElementById('main');
  const E=D.equivalencias; const tabs=E.tabelas;
  const P=rotaParams(), pDe=P.get('de'), pPara=P.get('para'), pDose=parseFloat(P.get('dose')); const pT=pDe?eqTabela(pDe,pPara)||eqTabela(pDe):null; if(pT) eqTab=pT.id;
  if(!tabs.find(t=>t.id===eqTab)) eqTab=tabs[0].id;
  const T=tabs.find(t=>t.id===eqTab);
  const nome = id => byId[id]?byId[id].nome:(T.nomes||{})[id]||id;
  M.innerHTML = `<div class="page-h">${pgArte('equivalencias')}<h1>Equivalência de doses</h1><p>${md(E.intro||'')}</p></div>
   <div class="tabs" role="tablist">${tabs.map(t=>`<button role="tab" aria-selected="${t.id===eqTab}" data-t="${t.id}">${esc(t.titulo)}</button>`).join('')}</div>
   <div class="warnbox"><b>Aproximações.</b> ${md(T.aviso||E.aviso)}</div>
   <div class="calc">
     <label>De<select id="eq-de">${T.itens.map(i=>`<option value="${i.id}">${esc(nome(i.id))}</option>`).join('')}</select></label>
     <label>Dose (${esc(T.unidade)})<input id="eq-dose" type="number" min="0" step="any" value="${T.exemplo_dose||''}"></label>
     <span class="muted" style="padding-bottom:10px">equivale a</span>
     <label>Para<select id="eq-para">${T.itens.map((i,k)=>`<option value="${i.id}" ${k===0?'selected':''}>${esc(nome(i.id))}</option>`).join('')}</select></label>
   </div>
   <div class="res" id="eq-res" style="font-family:var(--fonte-texto);font-size:1.5rem;font-weight:600;color:var(--area-texto);margin:10px 0 18px"></div>
   <div class="scroll-x"><table class="eqt"><thead><tr><th>Fármaco</th><th class="eq-v" id="eq-cab"></th><th class="eq-r">${esc(T.coluna)}</th><th class="eq-o">Observação</th></tr></thead><tbody>${T.itens.map(i=>`<tr><td>${byId[i.id]?`<a href="#ficha-${i.id}">${esc(nome(i.id))}</a>`:esc(nome(i.id))}${i.nota?`<small class="eq-ob">${md(i.nota)}</small>`:''}</td><td class="n eq-v" data-eqv="${i.id}"></td><td class="n eq-r">${brPt(i.dose)}</td><td class="small muted eq-o">${md(i.nota||'')}</td></tr>`).join('')}</tbody></table></div>
   <p class="fontes" style="margin-top:12px">${md(T.fonte||'')}</p>`;
  if(T.exemplo_de) document.getElementById('eq-de').value=T.exemplo_de;
  if(pT){ const de=T.itens.find(i=>i.id===pDe), para=T.itens.find(i=>i.id===pPara)||T.itens.find(i=>i.id!==pDe); document.getElementById('eq-de').value=de.id; document.getElementById('eq-para').value=para.id; document.getElementById('eq-dose').value=pDose>0?pDose:de.dose; }
  const calc=()=>{ const a=T.itens.find(i=>i.id===document.getElementById('eq-de').value), b=T.itens.find(i=>i.id===document.getElementById('eq-para').value); const d=parseFloat(document.getElementById('eq-dose').value); const out=document.getElementById('eq-res');
    
    /* a tabela inteira acompanha a dose escrita */
    document.getElementById('eq-cab').textContent=a&&d>0?`Equivale a ${brPt(d)} ${T.unidade} de ${lc(nome(a.id))}`:'Sua dose';
    M.querySelectorAll('[data-eqv]').forEach(c=>{ const i=T.itens.find(x=>x.id===c.dataset.eqv), v=a&&d>0?eqArredonda(d*i.dose/a.dose):null, mx=brMaxima(byId[i.id]); c.innerHTML=v==null?'':`<b>${brPt(v)} ${T.unidade}</b>${mx!=null&&v>mx?`<small>acima da máxima da ficha (${brPt(mx)} mg)</small>`:''}`; c.parentElement.classList.toggle('eq-on',!!a&&i.id===a.id); });
    if(!a||!b||!(d>0)){ out.textContent=''; return; } const r=eqArredonda(d*b.dose/a.dose); out.textContent=`≈ ${r.toLocaleString('pt-BR')} ${T.unidade} de ${nome(b.id)}`; };
  const v=id=>document.getElementById(id).value;
  ['eq-de','eq-para','eq-dose'].forEach(id=>document.getElementById(id).addEventListener('input',()=>{ calc(); rotaGrava({de:v('eq-de'),para:v('eq-para'),dose:v('eq-dose')}); })); calc();
  M.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ eqTab=b.dataset.t; store.set('eqtab',eqTab); rotaGrava({}); renderEquiv(); });
}

/* ---------- TROCAS ---------- */
let trTab = store.get('trtab','antidepressivos');
function planoTroca(o,d,grupo){
  const R=D.trocas; const po=o.troca||{}, pd=d.troca||{};
  const esp = arr(R.especificos).filter(x=>(casa(o,x.de)&&casa(d,x.para)));
  let tipo, passos=[], alertas=[], plano;
  const nO=o.nome, nD=d.nome;
  if(grupo==='antidepressivos'){
    const oI=po.tipo==='imao_irreversivel', dI=pd.tipo==='imao_irreversivel', dR=pd.tipo==='imao_reversivel', oR=po.tipo==='imao_reversivel';
    if(dI||(dR&&(o.perfil||{}).serotoninergico>=2)){
      const w = po.washout_semanas!=null?po.washout_semanas:1;
      tipo='Retirada, intervalo livre e início';
      passos=[`Reduzir e suspender ${nO} ${po.tipo==='fluoxetina'?'(na dose de 20 mg pode ser suspensa sem redução)':'gradualmente em 1 a 4 semanas'}.`,`Aguardar intervalo livre de ${w>=1?w+' semana'+(w>1?'s':''):Math.round(w*7)+' dias'} (cerca de 5 meias-vidas${po.tipo==='fluoxetina'?' da norfluoxetina':''}).`,`Iniciar ${nD} em dose baixa e titular.`];
      alertas.push('Nunca sobrepor IMAO a fármacos serotoninérgicos: risco de síndrome serotoninérgica grave.');
      if(dI) alertas.push('Orientar dieta pobre em tiramina a partir do início do IMAO e até 2 semanas após sua suspensão.');
      plano={origem:[[0,1],[2,.5],[3,0]], gap:[3,3+Math.max(.3,w)], destino:[[0,0],[3+Math.max(.3,w),0],[4+Math.max(.3,w),.5],[6+Math.max(.3,w),1]]};
    } else if(oI||oR){
      const w = oI?2:1/7*2;
      tipo='Retirada, intervalo livre e início';
      passos=[`Reduzir e suspender ${nO} gradualmente.`,`Aguardar ${oI?'2 semanas (tempo de ressíntese da MAO)':'24 a 48 horas (moclobemida é reversível)'}.`,`Iniciar ${nD} em dose baixa e titular.`];
      alertas.push('Manter as restrições dietéticas e medicamentosas do IMAO durante o intervalo livre.');
      plano={origem:[[0,1],[1,.5],[2,0]], gap:[2,2+w], destino:[[0,0],[2+w,0],[3+w,.5],[5+w,1]]};
    } else if(po.tipo==='fluoxetina'){
      tipo='Suspensão e início com cautela';
      passos=[`Suspender a fluoxetina (em 20 mg/dia sem redução; doses maiores: reduzir para 20 mg por 1 a 2 semanas).`,`Aguardar 4 a 7 dias e iniciar ${nD} em dose baixa; a fluoxetina e a norfluoxetina permanecem por semanas.`,`Titular lentamente, atento a efeitos serotoninérgicos e à inibição persistente do CYP2D6.`];
      if(pd.tipo==='atc') alertas.push('Tricíclico após fluoxetina: níveis podem subir muito pela inibição residual do CYP2D6; iniciar com 25 mg ou menos e dosar nível sérico se possível.');
      plano={origem:[[0,1],[1,0]], destino:[[0,0],[1,0],[2,.35],[4,.7],[6,1]]};
    } else if(po.tipo===pd.tipo && ['isrs','irsn'].includes(po.tipo) || (po.tipo==='isrs'&&pd.tipo==='irsn') || (po.tipo==='irsn'&&pd.tipo==='isrs')){
      tipo='Troca direta ou cruzada rápida';
      passos=[`Em doses baixas a moderadas, a troca pode ser direta: suspender ${nO} e iniciar ${nD} no dia seguinte em dose equivalente baixa.`,`Em doses altas ou com ${nO} de meia-vida curta (paroxetina, venlafaxina), reduzir ${nO} em 1 a 2 semanas enquanto se introduz ${nD}.`,`Vigiar sintomas de descontinuação e de excesso serotoninérgico.`];
      plano={origem:[[0,1],[1,.5],[2,0]], destino:[[0,0],[.5,.5],[2,1]]};
    } else {
      tipo='Troca cruzada (cross-titration)';
      passos=[`Reduzir ${nO} gradualmente ao longo de 2 a 4 semanas.`,`Iniciar ${nD} em dose baixa já na primeira semana e titular conforme tolerância.`,`Atenção à somação de efeitos durante a sobreposição (sedação, serotonina, anticolinérgico).`];
      if(pd.tipo==='atc'||po.tipo==='atc') alertas.push('Tricíclicos: iniciar em dose baixa quando associados a inibidores do CYP2D6 (fluoxetina, paroxetina, bupropiona, duloxetina).');
      plano={origem:[[0,1],[1,.75],[2,.5],[3,.25],[4,0]], destino:[[0,0],[1,.35],[2,.6],[3,.8],[4,1]]};
    }
  } else {
    // antipsicóticos orais: grupos de retirada do Stahl (The Art of Switching)
    const RA=R.retirada_ap||{}; const grp=f=>Object.keys(RA).find(k=>arr(RA[k].ids).includes(f.id));
    const gO=grp(o)||'uma_semana', G=RA[gO]||{semanas:1,texto:''};
    const sed=arr(R.sedativos_ap).includes(d.id);
    const parcial=pd.agonista_parcial && !po.agonista_parcial;
    const dur=G.semanas;
    // introdução do destino
    let pIni, dest;
    if(d.id==='clozapina'){ pIni=`Titular a clozapina desde 12,5 mg à noite, com aumentos de 25 a 50 mg a cada 2 a 3 dias conforme a tolerância${gO==='uma_semana'?' (Stahl: vindo de risperidona, ziprasidona ou lurasidona, a titulação deve levar pelo menos 2 semanas, para tolerância à sedação)':''}.`; dest=[[0,0],[1,.3],[2,.6],[3,.85],[4,1]]; }
    else if(sed && gO==='imediata'){ pIni=`Suspender ${lc(nO)} e iniciar ${lc(nD)} já em dose intermediária (Stahl).`; dest=[[0,0],[.05,.5],[1,1]]; }
    else if(sed){ pIni=`Iniciar ${lc(nD)} de forma gradual, titulando em pelo menos 2 semanas para permitir tolerância à sedação (Stahl).`; dest=[[0,0],[1,.5],[2,1]]; }
    else { pIni=`Iniciar ${lc(nD)} em dose intermediária e chegar à dose-alvo em 3 a 7 dias (Stahl).`; dest=[[0,0],[.05,.5],[1,1]]; }
    passos.push(pIni);
    // retirada da origem
    let orig;
    const hold = (parcial && gO!=='imediata') ? (d.id==='cariprazina'?2.5:1) : (d.id==='clozapina'&&o.id!=='clozapina'? (gO==='imediata'?0:2) : 0);
    if(gO==='imediata' && d.id!=='clozapina'){
      passos.push(`${nO} ${G.texto}.${parcial?' Se houver receio de piora, pode-se manter por alguns dias enquanto '+lc(nD)+' sobe.':''}`);
      orig=[[0,1],[.05,0]];
    } else if(gO==='imediata'){
      passos.push(`${nO} ${G.texto}; como a clozapina precisa de titulação lenta, manter ${lc(nO)} até a clozapina chegar a doses eficazes e então suspender.`);
      orig=[[0,1],[3,1],[3.1,0]];
    } else {
      if(hold) passos.push(`Manter ${lc(nO)} na dose plena ${d.id==='cariprazina'?'por 2 a 3 semanas (a cariprazina demora semanas para o equilíbrio)':d.id==='clozapina'?'até a clozapina estar em 200 a 300 mg/dia':'por alguns dias a 3 a 4 semanas, até '+lc(nD)+' estar em dose plena (troca em platô)'}.`);
      passos.push(`Depois, ${lc(nO)}: ${G.texto}.`);
      orig=[[0,1],[hold,1],[hold+dur,0]];
    }
    passos.push(`Benzodiazepínico ou anticolinérgico podem aliviar insônia, agitação ou psicose durante a transição e ser retirados um a um depois${d.id==='clozapina'?'; com clozapina, benzodiazepínico exige cautela (colapso circulatório)':''}.`);
    if(gO==='convencional') passos.push(`Se houver antiparkinsoniano associado, mantê-lo por algumas semanas após suspender ${lc(nO)} (Stahl).`);
    tipo = d.id==='clozapina'?'Titulação da clozapina com retirada posterior' : o.id==='clozapina'?'Retirada muito lenta' : gO==='imediata'?'Troca direta' : hold?'Troca em platô (plateau cross-titration)' : dur>=3?'Troca cruzada com retirada lenta':'Troca cruzada curta';
    if(o.id==='clozapina'){ alertas.push('Suspensão abrupta da clozapina associa-se a psicose de rebote grave e a síndrome colinérgica. Se inevitável (neutropenia, miocardite), cobrir o rebote colinérgico com anticolinérgico.'); }
    if(parcial) alertas.push('Retirar o antagonista pleno antes de o agonista parcial estar em dose plena favorece piora psicótica, acatisia e insônia (rebote de supersensibilidade D2).');
    if(pd.agonista_parcial && d.id!=='cariprazina') alertas.push('Com o agonista parcial podem surgir acatisia e insônia nas primeiras semanas.');
    if(d.id==='clozapina') alertas.push('Clozapina exige hemograma basal e monitorização de neutrófilos, titulação lenta e vigilância de miocardite nas primeiras semanas.');
    plano={origem:orig, destino:dest, unidade:'semanas'};
  }
  const indispT=f=>f.comercializacao&&f.comercializacao!=='disponivel';
  [o,d].forEach(f=>{ if(indispT(f)) alertas.push(`${f.nome}: ${f.comercializacao==='restrito'?'disponibilidade restrita no Brasil':'não comercializado no Brasil'}.`); });
  const total=Math.ceil(Math.max(...plano.origem.map(p=>p[0]),...plano.destino.map(p=>p[0]))+.5);
  return {tipo,passos,alertas,esp,plano:{...plano,total,nomeO:nO,nomeD:nD,unidade:plano.unidade||'semanas'}};
}
/* troca envolvendo antipsicóticos de depósito */
function planoLAI(o,d){
  const R=D.trocas, L=R.lai||{}, RA=R.retirada_ap||{};
  const iO=L[o.id], iD=L[d.id], nO=o.nome, nD=d.nome;
  if(!iO&&!iD) return planoTroca(o,d,'antipsicoticos');
  const grp=f=>Object.keys(RA).find(k=>arr(RA[k].ids).includes(f.id));
  const sed=f=>arr(R.sedativos_ap).includes(f.id);
  const esp = arr(R.especificos).filter(x=>(casa(o,x.de)&&casa(d,x.para)));
  let tipo, passos=[], alertas=[], plano;
  const nomeOral=id=>id&&byId[id]?byId[id].nome:'';
  const indisp=f=>f.comercializacao&&f.comercializacao!=='disponivel';
  const nivelDep=(i)=> i.ataque? [[0,0],[.5,.7],[1.5,1]] : i.cobertura_sem>=3? [[0,0],[i.cobertura_sem-.5,.1],[i.cobertura_sem+1,.85],[i.cobertura_sem+3,1]] : i.curta? [[0,0],[.1,1],[.5,.6],[1,.2]] : [[0,0],[1,.5],[i.cobertura_sem+1,.85],[i.cobertura_sem+3,1]];
  if(!iO && iD){
    // oral -> depósito
    const mesma = iD.oral===o.id;
    tipo = iD.curta?'Oral para acetato (uso agudo)':'Oral para depósito';
    if(!mesma && iD.oral && !iD.curta) passos.push(`Estabelecer antes a tolerância a ${lc(nomeOral(iD.oral))}: trocar ${lc(nO)} pela forma oral (ver a aba Antipsicóticos) ou, no mínimo, testar algumas doses orais antes da primeira aplicação (Stahl).`);
    passos.push(`**Início de ${nD}:** ${iD.inicio}`);
    passos.push(`**Cobertura:** ${iD.cobertura}`);
    const G=RA[grp(o)]||RA.uma_semana||{semanas:1,texto:'reduzir em cerca de 1 semana'};
    if(iD.curta) passos.push(`Quando o quadro agudo ceder, seguir para ${lc(nomeOral(iD.oral))} oral ou decanoato (aba Depósito: acetato → decanoato).`);
    else if(mesma) passos.push(`Ao fim da cobertura, suspender ${lc(nO)}: é a mesma molécula do depósito.`);
    else passos.push(`Depois da cobertura, ${lc(nO)}: ${G.texto}.`);
    passos.push('Benzodiazepínico ou anticolinérgico em uso podem ser mantidos durante a transição e retirados um a um quando o paciente estiver estável no depósito (Stahl).');
    const c=iD.cobertura_sem||0, dur=mesma?0.05:(G.semanas||0.05);
    plano={origem: iD.curta?[[0,1],[.05,.3],[1,.3]]:[[0,1],[c,1],[c+Math.max(dur,.05),0]], destino:nivelDep(iD)};
    if(!iD.ataque && !iD.curta) alertas.push('Sem ataque ou cobertura oral adequados, os níveis do depósito ficam subterapêuticos por semanas a meses (cinética de flip-flop: a absorção lenta do local da aplicação dita o tempo até o equilíbrio).');
    if(iD.agonista_parcial && !(o.troca||{}).agonista_parcial) alertas.push('Vindo de antagonista D2 pleno, retirar o oral anterior devagar reduz piora psicótica, acatisia e insônia de rebote.');
  } else if(iO && !iD){
    // depósito -> oral
    tipo='Depósito para oral';
    const mesma = iO.oral===d.id;
    passos.push(`**Quando iniciar:** ${iO.para_oral}`);
    passos.push(mesma?`Retomar ${lc(nD)} na dose oral equivalente à do depósito, ajustando pela resposta.`: sed(d)?`Titular ${lc(nD)} em 1 a 2 semanas, somando ao depósito que ainda decai: vigiar sedação e hipotensão.`:`Iniciar ${lc(nD)} em dose baixa a intermediária e ajustar em 1 a 2 semanas conforme a resposta.`);
    passos.push('Vigiar recaída nos 2 a 3 meses seguintes: o depósito sai devagar, e a recaída pode vir tardia, quando a adesão ao oral já falhou.');
    if(d.id==='clozapina') passos.push('Clozapina: titulação habitual desde 12,5 mg, com hemograma e vigilância de miocardite; a soma com o depósito que decai aumenta sedação e hipotensão.');
    const dec = o.id==='risperidona-lp'?[[0,1],[2,1],[4,.4],[6,0]]:[[0,1],[2,.6],[4,.35],[7,.12],[10,0]];
    plano={origem:dec, destino: iO.curta?[[0,0],[.4,0],[1,.6],[2,1]]:(sed(d)?[[0,0],[1,.5],[2,1]]:[[0,0],[.05,.4],[1.5,1]])};
    if(o.id==='paliperidona-palmitato') alertas.push('No palmitato trimestral, os níveis persistem por meses: o momento de início do oral é a data em que venceria a próxima aplicação trimestral.');
  } else {
    // depósito -> depósito
    tipo='Depósito para depósito';
    if(o.id==='zuclopentixol-acetato' && iD.oral==='zuclopentixol'){ passos.push(`**Transição:** ${iO.para_decanoato}`); passos.push(`**Esquema de ${nD}:** ${iD.inicio}`); plano={origem:[[0,1],[.5,.5],[1,0]], destino:[[0,0],[.5,.4],[1.5,.8],[3,1]]}; }
    else {
      if(iD.curta){ passos.push('O acetato não substitui um depósito de manutenção: serve para agitação aguda por até 2 semanas.'); }
      if(iO.curta) passos.push(`Aplicar ${lc(nD)} 2 a 3 dias após a última aplicação do acetato, com o esquema de início e a cobertura que ${lc(nD)} exige.`);
      else passos.push(`Fazer a última aplicação de ${lc(nO)} normalmente. **${nD}:** ${iD.de_lai}`);
      if(iD.oral && iO.oral!==iD.oral && !iD.curta) passos.push(`Se o paciente nunca usou ${lc(nomeOral(iD.oral))}, testar antes a tolerância oral (Stahl).`);
      passos.push(`**Esquema de ${nD}:** ${iD.inicio_de_lai||iD.inicio}`);
      if(iD.cobertura_sem && !iD.curta) passos.push(`**Cobertura:** ${iD.cobertura}`);
      plano={origem:[[0,1],[2,.6],[4,.35],[7,.12],[10,0]], destino: iD.cobertura_sem>=3?[[0,0],[2.5,.1],[4,.8],[6,1]]:iD.curta?[[0,0],[.1,1],[.6,.5],[1,.2]]:[[0,0],[1,.5],[3,.85],[6,1]]};
    }
    alertas.push('Durante semanas os dois depósitos se somam no organismo: vigiar EPS, sedação e prolactina nesse período, e ajustar a dose do novo pela resposta, não só pela conversão.');
  }
  [o,d].forEach(f=>{ if(indisp(f)) alertas.push(`${f.nome}: ${f.comercializacao==='restrito'?'disponibilidade restrita no Brasil':'não comercializado no Brasil'}.`); });
  const iNv=(iD&&iD.nivel)||''; if(iNv) alertas.push(`Nível sérico de ${nD}: ${iNv}`);
  const total=Math.ceil(Math.max(...plano.origem.map(p=>p[0]),...plano.destino.map(p=>p[0]))+.5);
  return {tipo,passos,alertas,esp,lai:true,plano:{...plano,total,nomeO:nO,nomeD:nD,unidade:'semanas',legenda:'Para o injetável, a curva representa o nível aproximado do depósito em relação ao equilíbrio; para o oral, a proporção da dose-alvo. Esquema ilustrativo: o tempo 0 é a primeira aplicação (oral para depósito) ou a data em que venceria a próxima aplicação (depósito para oral ou para outro depósito).'}};
}
function trOpts(L,k){ const LA=D.trocas.lai||{}; const op=f=>`<option value="${f.id}" ${f.id===k?'selected':''}>${esc(f.nome)}</option>`; if(!L.some(f=>LA[f.id])) return L.map(op).join(''); return `<optgroup label="Orais">${L.filter(f=>!LA[f.id]).map(op).join('')}</optgroup><optgroup label="Depósito e ação prolongada">${L.filter(f=>LA[f.id]).map(op).join('')}</optgroup>`; }
function renderTrocas(){
  const M=document.getElementById('main');
  const P=rotaParams(), pDe=P.get('de'), pPara=P.get('para'); const pAba=pDe?trAba(pDe,pPara)||trAba(pDe):null; if(pAba) trTab=pAba;
  if(trTab==='procedimento'&&IV_PREP().length){ ivTrocasTab(M,[['antidepressivos','Antidepressivos'],['antipsicoticos','Antipsicóticos'],['deposito','Antipsicóticos de depósito'],['procedimento','Preparo para procedimento']]); return; }
  const grupos=trGrupos();
  if(!grupos[trTab]||!grupos[trTab].length) trTab = grupos.antidepressivos.length?'antidepressivos':'antipsicoticos';
  const L=grupos[trTab]; const k1=pAba?pDe:store.get('tr_'+trTab+'_o',trTab==='deposito'?'haloperidol':L[0]&&L[0].id); let k2=pAba&&L.some(f=>f.id===pPara)?pPara:store.get('tr_'+trTab+'_d',trTab==='deposito'?'haloperidol-decanoato':L[1]&&L[1].id); if(pAba&&k2===k1) k2=(L.find(f=>f.id!==k1)||{}).id;
  M.innerHTML = `<div class="page-h">${pgArte('trocas')}<h1>Guia de trocas</h1><p>Escolha o fármaco de origem e o de destino para ver o esquema de troca.</p><details class="como"><summary>O que o esquema considera</summary><p>O esquema considera washout de IMAO, meia-vida longa da fluoxetina, os grupos de retirada de antipsicóticos do Stahl (imediata, 1 semana, 3 a 4 semanas, clozapina), agonistas parciais e, na aba de depósito, ataque, cobertura oral e transição entre injetáveis.</p></details></div>
    <div class="tabs" role="tablist">${[['antidepressivos','Antidepressivos'],['antipsicoticos','Antipsicóticos'],['deposito','Antipsicóticos de depósito'],['procedimento','Preparo para procedimento']].map(([k,l])=>`<button role="tab" aria-selected="${k===trTab}" data-t="${k}" ${k==='procedimento'||grupos[k].length?'':'disabled'}>${l}</button>`).join('')}</div>
    ${L.length<2?'<div class="panel empty">Fichas desta classe ainda não cadastradas.</div>':`<div class="swap"><label>Origem<select id="tr-o">${trOpts(L,k1)}</select></label><label>Destino<select id="tr-d">${trOpts(L,k2)}</select></label></div><div id="tr-out"></div>`}
    <p class="fontes" style="margin-top:14px">${md(D.trocas.fonte||'')}</p>`;
  M.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{ trTab=b.dataset.t; store.set('trtab',trTab); rotaGrava({}); renderTrocas(); });
  if(L.length<2) return;
  const draw=()=>{ const o=byId[document.getElementById('tr-o').value], d=byId[document.getElementById('tr-d').value]; store.set('tr_'+trTab+'_o',o.id); store.set('tr_'+trTab+'_d',d.id);
    const out=document.getElementById('tr-out');
    if(o.id===d.id){ out.innerHTML='<div class="panel empty">Escolha fármacos diferentes.</div>'; return; }
    const p=trTab==='deposito'?planoLAI(o,d):planoTroca(o,d,trTab);
    out.innerHTML = `<div class="panel"><div class="eyebrow">Estratégia</div><h2 style="font-family:var(--fonte-titulo);font-size:1.35rem;margin:4px 0 10px">${esc(p.tipo)}: ${esc(o.nome)} → ${esc(d.nome)}</h2>
      <ol class="steps">${p.passos.map(s=>`<li>${md(s)}</li>`).join('')}</ol>
      ${(p.esp&&p.esp.length)?`<div class="perola"><b>Particularidade deste par:</b> ${p.esp.length>1?p.esp.map(e=>`<span style="display:block;margin-top:6px">${md(e.texto)}</span>`).join(''):md(p.esp[0].texto)}</div>`:''}
      ${p.alertas.map(a=>`<div class="callout" style="border-left-color:var(--g-mo);background:color-mix(in srgb,var(--g-mo) 8%,var(--folha))">${md(a)}</div>`).join('')}
      ${trocaSVG(p.plano)}
      <div class="cols2 small"><div><b>${esc(o.nome)}:</b> ${md((o.suspensao||{}).reducao||'')}</div><div><b>${esc(d.nome)}:</b> ${md((d.prescricao||{}).dose_inicial||'')}</div></div></div>`; };
  const muda=()=>{ draw(); rotaGrava({de:document.getElementById('tr-o').value,para:document.getElementById('tr-d').value}); };
  document.getElementById('tr-o').onchange=muda; document.getElementById('tr-d').onchange=muda; draw();
}


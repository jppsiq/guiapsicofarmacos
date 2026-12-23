/* ---------- INÍCIO ----------
   Alto com a busca, seis perguntas que respondem ali mesmo, o que foi aberto antes, as áreas e as classes.
   As respostas saem das mesmas funções da busca, do verificador, das equivalências e das trocas: nada clínico fica aqui. */
const PQ={itx:['clozapina','fluvoxamina'],eq:['diazepam',null],tr:['sertralina','venlafaxina'],cmp:['olanzapina','aripiprazol'],pop:['antidepressivos','gestacao'],esc:['Depressão']};
const pqNomeSort=(a,b)=>a.nome.localeCompare(b.nome,'pt');
/* opções de um seletor: [[grupo, [[valor, nome]]]] */
const pqGrupos=(l,g,n)=>{ const m=new Map(); l.forEach(f=>{ const k=g(f); if(!m.has(k)) m.set(k,[]); m.get(k).push(f); }); return [...m].map(([k,v])=>[k,v.sort(pqNomeSort).map(f=>[f.id,(n||(x=>x.nome))(f)])]); };
const pqClasses=l=>{ const o=D.classes.map(c=>c.id); return pqGrupos([...l].sort((a,b)=>o.indexOf(a.classe)-o.indexOf(b.classe)),f=>clsName(f.classe)); };
/* campo dentro da frase: o texto aparece com a largura dele e o seletor nativo fica por cima, invisível */
function pqSel(k,i,rot,gr,v){
  let nome=''; const op=([x,t])=>{ if(x===v) nome=t; return `<option value="${esc(x)}"${x===v?' selected':''}>${esc(t)}</option>`; };
  const h=gr.map(([g,l])=>g?`<optgroup label="${esc(g)}">${l.map(op).join('')}</optgroup>`:l.map(op).join('')).join('');
  return `<span class="pq-s"><span class="pq-v" aria-hidden="true">${esc(lc(nome))}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><select data-pq="${k}" data-i="${i}" aria-label="${esc(rot)}">${h}</select></span>`;
}
const pqPilula=id=>{ const f=byId[id]; return `<span class="pq-p" aria-hidden="true">${f?pillSVG(apPrincipal(f),1):''}</span>`; };
const pqVai=(tipo,ids,t)=>`<button type="button" class="pq-l" data-caso="${tipo}" data-ids="${ids.join(',')}">${t}</button>`;
const PQ_CLASSE={antidepressivos:'antidepressivo',antipsicoticos:'antipsicótico',estabilizadores:'estabilizador do humor',ansioliticos:'ansiolítico ou hipnótico',tdah:'fármaco para TDAH',demencia:'fármaco para demência',dependencia:'fármaco para dependência',outros:'outro fármaco'};
/* escalas que a própria pessoa ou um familiar responde; as demais são aplicadas pelo clínico */
const PQ_AUTO=new Set(['phq9','epds','gds15','mdq','hcl32','gad7','pcl5','aq50','asrs','audit','dast10','ftnd','isi','eat26','whodas']), PQ_FAM=new Set(['mchat','snapiv','sdq','pfeffer','zarit']);
const PQ_D={
  itx:{t:'Interações',a:'interacoes',ic:()=>I.alert,
    frase:([a,b])=>{ const gr=pqClasses(F).concat(pqGrupos(TODOS.filter(f=>!byId[f.id]),f=>f.grupo||'Outros')); return `Posso associar ${pqSel('itx',0,'Primeiro fármaco',gr,a)} com ${pqSel('itx',1,'Segundo fármaco',gr,b)}?`; },
    resp:([a,b])=>{ if(a===b) return '<p>Escolha dois fármacos diferentes.</p>';
      const A=byAny[a], B=byAny[b], l=interacoesPar(A,B).sort((x,y)=>gRank(x.g)-gRank(y.g)), p=l[0], c=brFichaCita(A,B);
      if(c&&(!p||gRank(c.g)<gRank(p.g))) return `<p><span class="pq-g g-${c.g}">${c.g}</span> ${esc(c.i.efeito||c.i.com)} <a href="#ficha-${c.f.id}~interacoes">Ver na ficha</a></p>`;
      if(!p) return `<p><span class="pq-g g-nada">sem alerta</span> Nenhum alerta pelas regras do guia. ${pqVai('itx',[a,b],'Abrir o verificador')}</p>`;
      return `<p><span class="pq-g g-${p.g}">${p.g}</span> ${esc(p.t.replace(/\.$/,''))}.</p>${p.c?`<p><b>Conduta.</b> ${esc(btCorta(p.c,170))}</p>`:''}<p>${pqVai('itx',[a,b],l.length>1?`Abrir o verificador e ver mais ${l.length-1}`:'Abrir o verificador')}</p>`; }},
  eq:{t:'Equivalência de doses',a:'equivalencias',ic:()=>I.scale,
    frase:([a,d])=>{ const T=eqTabela(a); return `<span class="pq-s pq-n"><input type="number" inputmode="decimal" min="0" step="any" value="${d}" data-pq="eq" data-i="1" aria-label="Dose em ${esc(T.unidade)}" style="--w:${String(d).length}ch"><span aria-hidden="true">${esc(T.unidade)}</span></span> de ${pqSel('eq',0,'Fármaco de origem',arr(D.equivalencias.tabelas).map(t=>[t.titulo,t.itens.filter(i=>byId[i.id]).map(i=>[i.id,byId[i.id].nome]).sort((x,y)=>x[1].localeCompare(y[1],'pt'))]),a)} equivalem a cerca de`; },
    resp:([a,d])=>{ if(!(d>0)) return '<p>Escreva uma dose maior que zero.</p>'; const T=eqTabela(a), mx=brMaxima(byId[a]), l=eqLinhas(T,a,d).slice(0,3);
      return `<ul class="pq-eq">${l.map(x=>`<li><a href="#equivalencias?de=${a}&para=${x.id}&dose=${d}">${pqPilula(x.id)}<b>${eqTexto(x.v,T)}</b><span>${esc(lc(x.nome))}</span>${x.acima?'<small>acima da máxima</small>':''}</a></li>`).join('')}</ul>${mx!=null&&d>mx?`<p class="pq-av">A dose escrita passa da maior dose citada na ficha (${brPt(mx)} mg).</p>`:''}<p><a href="#equivalencias?de=${a}&dose=${d}">Ver a tabela toda</a></p>`; }},
  tr:{t:'Trocas e desmame',a:'trocas',ic:()=>I.swap,
    frase:([a,b])=>`Como passar de ${pqSel('tr',0,'Fármaco atual',pqClasses(F.filter(f=>trAba(f.id))),a)} para ${pqSel('tr',1,'Fármaco novo',pqClasses(F.filter(f=>f.id!==a&&trAba(a,f.id))),b)}?`,
    resp:([a,b])=>{ const r=brTroca(a,b); if(!r) return '<p>Não há esquema de troca para este par.</p>'; return `<div class="pq-tr">${pqPilula(a)}<svg viewBox="0 0 40 12" aria-hidden="true"><path d="M2 6h34M30 1l6 5-6 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${pqPilula(b)}</div><p>${esc(r.s.replace(/ Abre o passo a passo\.$/,''))} <a href="${r.href}">Abrir o passo a passo</a></p>`; }},
  cmp:{t:'Comparar',a:'comparar',ic:()=>I.cols,
    frase:([a,b])=>{ const gr=pqClasses(F.filter(f=>f.perfil)); return `${pqSel('cmp',0,'Primeiro fármaco',gr,a)} ou ${pqSel('cmp',1,'Segundo fármaco',gr,b)}?`; },
    resp:([a,b])=>{ if(a===b) return '<p>Escolha dois fármacos diferentes.</p>'; const A=byId[a], B=byId[b], v=(f,k)=>+f.perfil[k];
      /* só efeitos registrados nas duas fichas, do mais diferente para o menos */
      const l=PERFIL.filter(([k])=>A.perfil[k]!=null&&B.perfil[k]!=null).map(([k,t])=>({k,t,x:v(A,k),y:v(B,k)})).filter(e=>e.x||e.y).sort((p,q)=>Math.abs(q.x-q.y)-Math.abs(p.x-p.y)||(q.x+q.y)-(p.x+p.y)).slice(0,3);
      const br=(n,c)=>`<span class="pq-b ${c}" role="img" aria-label="${BR_NV[n]}">${[0,1,2].map(i=>`<i${i<n?' class="on"':''}></i>`).join('')}</span>`;
      return `<div class="pq-cmp"><span></span><b>${esc(A.nome)}</b><b>${esc(B.nome)}</b>${l.map(e=>`<span>${esc(e.t)}</span>${br(e.x,'')}${br(e.y,'k')}`).join('')}</div><p>${pqVai('cmp',[a,b],'Comparar tudo')}</p>`; }},
  pop:{t:'Situações especiais',a:'farmacos',ic:()=>IC.pill,
    frase:([c,p])=>`Que ${pqSel('pop',0,'Classe',[['',D.classes.map(x=>[x.id,PQ_CLASSE[x.id]||x.nome])]],c)} usar em ${pqSel('pop',1,'Situação',[['',POPS]],p)}?`,
    resp:([c,p])=>{ const nv=f=>((f.populacoes||{})[p]||{}).nivel, l=F.filter(f=>f.classe===c&&f.comercializacao!=='nao_comercializado'&&popTem(f,p)).sort((a,b)=>(nv(a)==='preferencial'?0:1)-(nv(b)==='preferencial'?0:1)||BQ.freq(a)-BQ.freq(b));
      const h=`#lista?classe=${c}&pop=${p}`; if(!l.length) return `<p>Nenhum tem orientação preferencial ou aceitável. <a href="#lista?classe=${c}">Ver a classe</a></p>`;
      return `<ul class="pq-li">${l.slice(0,3).map(f=>`<li>${pqPilula(f.id)}<a href="#ficha-${f.id}~populacoes~${p}">${esc(f.nome)}</a><small>${NV_TX[nv(f)]}</small></li>`).join('')}</ul>${l.length>3?`<p><a href="${h}">Ver os ${l.length}</a></p>`:''}`; }},
  esc:{t:'Escalas',a:'escalas',ic:()=>I.lista||I.cols,
    frase:([g])=>`Como medir ${pqSel('esc',0,'Condição',[['',Object.keys(ESC_COND).filter(k=>COND[k]||k===g).sort((a,b)=>a.localeCompare(b,'pt')).map(k=>[k,k])]],g)}?`,
    resp:([g])=>{ const l=arr(ESC_COND[g]).filter(id=>ESC_NOMES[id]); return `<ul class="pq-li">${l.slice(0,3).map(id=>`<li><a href="#escalas-${id}">${esc(ESC_NOMES[id])}</a><small>${PQ_AUTO.has(id)?'o paciente responde':PQ_FAM.has(id)?'a família ou a escola responde':'o clínico aplica'}</small></li>`).join('')}</ul><p>${l.length>3?`<a href="#condicao-${slugCond(g)}">Ver as ${l.length} na condição</a>`:`<a href="#escalas">Ver as ${Object.keys(ESC_NOMES).length} escalas</a>`}</p>`; }}
};
const pqResp=k=>{ try{ return PQ_D[k].resp(PQ[k]); }catch(e){ return `<p><a href="#${PQ_D[k].a==='farmacos'?'lista':PQ_D[k].a}">Abrir a ferramenta</a></p>`; } };
const pqCartao=k=>{ const d=PQ_D[k]; return `<section class="pq" data-k="${k}" style="--a:var(--ar-${d.a})" aria-label="${d.t}"><h2><a href="#${d.a==='farmacos'?'lista':d.a}">${d.ic()}${d.t}</a></h2><div class="pq-c"><p class="pq-f">${d.frase(PQ[k])}</p><div class="pq-r" aria-live="polite">${pqResp(k)}</div></div></section>`; };
function pqMuda(e){
  const s=e.target.closest('[data-pq]'); if(!s) return; const k=s.dataset.pq, i=+s.dataset.i, c=s.closest('.pq');
  if(s.tagName==='INPUT'){ PQ[k][i]=parseFloat(String(s.value).replace(',','.'))||0; s.style.setProperty('--w',Math.max(1,s.value.length)+'ch'); c.querySelector('.pq-r').innerHTML=pqResp(k); return; }
  if(e.type!=='change') return; PQ[k][i]=s.value;
  if(k==='eq') PQ.eq[1]=eqTabela(s.value).itens.find(x=>x.id===s.value).dose;
  if(k==='tr'&&i===0&&!(PQ.tr[1]!==s.value&&trAba(s.value,PQ.tr[1]))) PQ.tr[1]=(F.filter(f=>f.id!==s.value&&trAba(s.value,f.id)).sort((x,y)=>BQ.freq(x)-BQ.freq(y))[0]||{}).id;
  c.querySelector('.pq-f').innerHTML=PQ_D[k].frase(PQ[k]); c.querySelector('.pq-r').innerHTML=pqResp(k);
  const n=c.querySelector(`select[data-i="${i}"]`); if(n) n.focus({preventScroll:true});
}
function renderInicio(){
  const M=document.getElementById('main');
  const cont=id=>F.filter(f=>f.classe===id||arr(f.classes_secundarias).includes(id));
  const ex=id=>F.filter(f=>f.classe===id&&f.comercializacao!=='nao_comercializado').sort((a,b)=>BQ.freq(a)-BQ.freq(b)||pqNomeSort(a,b)).slice(0,3);
  if(PQ.eq[1]===null) PQ.eq[1]=eqTabela(PQ.eq[0]).itens.find(x=>x.id===PQ.eq[0]).dose;
  const rec=bxRecentes(5), fav=bxFavoritos(5);
  const EXEMPLOS=['lítio renal','clozapina e fluvoxamina','QTc','insônia','diazepam 10 mg'];
  const ALTO=['fluoxetina','clonazepam','quetiapina','lisdexanfetamina','alprazolam','valproato','fluvoxamina','venlafaxina'].filter(i=>byId[i]);
  const AREAS=[['condicoes','Condições',`${Object.keys(COND).length}, com diagnóstico, tratamento e seguimento`,'cer_lateral'],['psicoterapias','Psicoterapias',`${PSM.length} abordagens, com técnicas e folhas`,'terapia'],['intervencoes','Intervenções',`${typeof IVM!=='undefined'?IVM.length:0}, da ECT à cetamina`,'emt'],['psicoeducacao','Psicoeducação',`${PE_N} fichas para pacientes e famílias`,'orientar']];
  const item=x=>`<a class="in-it" href="${x.h}">${x.r.f?pqPilula(x.r.f.id):`<span class="in-pt" style="--cc:var(--ar-${BX_ICONE[x.r.k]||'sobre'})"></span>`}<span>${esc(x.r.t)}</span></a>`;
  const faixa=(t,l,mais)=>l.length?`<section class="in-cont"><h2>${t}</h2><div class="in-its">${l.map(item).join('')}${mais||''}</div></section>`:'';
  M.innerHTML=`<section class="in-alto"><div class="in-alto-t"><h1>O que você precisa decidir agora?</h1>
    <div class="search in-campo" role="search">${I.search}<input id="hq" type="search" placeholder="${window.innerWidth<600?'Buscar no guia':'Fármaco, condição, efeito adverso ou técnica'}" autocomplete="off" aria-label="Buscar no guia" enterkeyhint="search"><kbd class="bx-k" aria-hidden="true">/</kbd></div>
    <div class="in-ex" role="group" aria-label="Exemplos de busca">${EXEMPLOS.map(q=>`<button type="button" class="in-exb" data-exq="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>
    <div class="in-alto-p" aria-hidden="true">${ALTO.map(i=>pillSVG(apPrincipal(byId[i]),1)).join('')}</div></section>
  <div class="in-pqs">${Object.keys(PQ_D).map(pqCartao).join('')}</div>
  ${faixa('Continuar',rec)}${faixa('Favoritos',fav,[...S.fav].length>fav.length?'<a class="in-it in-mais" href="#favoritos">Ver todos</a>':'')}
  <section class="in-sec"><h2 class="in-h">Explorar o guia</h2><div class="in-areas">${AREAS.map(([k,t,d,c])=>`<a class="ia ia-${k}" href="#${k}"><b>${t}</b><small>${d}</small><span class="ia-d" aria-hidden="true">${cena(c,{max:400})}</span></a>`).join('')}</div></section>
  <section class="in-sec"><h2 class="in-h">Fármacos por classe<a href="#lista">Ver os ${F.length}</a></h2><div class="in-cls">${D.classes.map(c=>{ const l=ex(c.id); return `<a href="#lista?classe=${c.id}"><span class="in-cp" aria-hidden="true">${l.map(f=>pillSVG(apPrincipal(f),1)).join('')}</span><b>${esc(c.nome)} <span class="in-n">${cont(c.id).length}</span></b><small>${l.map((f,i)=>esc(i?lc(f.nome):f.nome)).join(', ')}</small></a>`; }).join('')}</div></section>
  <section class="perola-l" id="perola" aria-label="Pérola do dia">${perolaHTML()}</section>`;
  const hq=document.getElementById('hq');
  bxLiga(hq,{tela:bxTela});
  const P=M.querySelector('.in-pqs'); P.addEventListener('change',pqMuda); P.addEventListener('input',pqMuda);
  M.querySelectorAll('[data-exq]').forEach(b=>b.addEventListener('click',()=>{ if(window.innerWidth<768){ bxTela(true); const t=document.getElementById('q-tela'); if(t){ t.value=b.dataset.exq; t.dispatchEvent(new Event('input')); } return; } hq.value=b.dataset.exq; hq.focus(); hq.dispatchEvent(new Event('input')); }));
}

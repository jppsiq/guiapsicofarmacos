/* ---------- FICHA ---------- */
const ORDEM_CONSULTA=['prescricao','adversos','interacoes','populacoes','indicacoes','suspensao','superdosagem','pratica','farmacocinetica','mecanismo','identificacao'];
const SECOES=[['identificacao','Identificação'],['mecanismo','Mecanismo de ação'],['farmacocinetica','Farmacocinética'],['interacoes','Interações'],['indicacoes','Indicações'],['prescricao','Como prescrever'],['adversos','Efeitos adversos'],['populacoes','Contraindicações e populações'],['suspensao','Suspensão e troca'],['superdosagem','Superdosagem'],['pratica','Aspectos práticos']];
function notaClasse(f,sec){ const c=CL[f.classe]; const n=c&&c.notas&&c.notas[sec]; return n?`<div class="nota-classe"><b>Da classe (${esc(c.nome)}):</b> ${md(n)}</div>`:''; }
function kv(pares){ const p=pares.filter(([,v])=>v!=null&&v!==''&&!(Array.isArray(v)&&!v.length)); return p.length?'<div class="kv">'+p.map(([k,v])=>`<div>${k}</div><div>${Array.isArray(v)?(v.length>1?'<ul class="kvl">'+v.map(x=>'<li>'+md(x)+'</li>').join('')+'</ul>':md(v[0])):md(v)}</div>`).join('')+'</div>':''; }
function autoInter(f){
  const res=[];
  TODOS.forEach(o=>{ if(o.id===f.id||o.ficha_ligada===f.id||f.ficha_ligada===o.id) return;
    const r=interacoesPar(f,o); if(r.length) res.push({o,r,g:gRank(r[0].g)}); });
  if(!res.length) return '';
  res.sort((a,b)=>a.g-b.g||a.o.nome.localeCompare(b.o.nome,'pt'));
  const nm=o=>o.clinico?`<b>${esc(o.nome)}</b><div class="small muted">${esc(o.grupo||'')}</div>`:`<b><a href="#ficha-${o.id}">${esc(o.nome)}</a></b><div class="small muted">${esc(clsName(o.classe))}</div>`;
  const top=[], grp={}; res.forEach(x=>x.r.forEach(i=>{ if(gRank(i.g)>1) return; const k=i.g+'|'+i.t+'|'+i.c; if(grp[k]) grp[k].os.push(x.o); else { grp[k]={os:[x.o],i}; top.push(grp[k]); } }));
  const nms=os=>os.length===1?nm(os[0]):os.map(o=>o.clinico?esc(o.nome):`<a href="#ficha-${o.id}">${esc(o.nome)}</a>`).join(', ');
  const menores=g=>res.filter(x=>x.g===g);
  const li=x=>`<li><b>${x.o.clinico?esc(x.o.nome):`<a href="#ficha-${x.o.id}">${esc(x.o.nome)}</a>`}</b>: ${x.r.filter(i=>gRank(i.g)===x.g).map(i=>esc(i.t)).join('; ')}</li>`;
  const mod=menores(2), lev=menores(3);
  return `<h3>Cruzamento automático com o catálogo</h3><p class="small muted" style="margin:0 0 8px">Resultado das regras do verificador aplicadas a ${TODOS.length-1} psicofármacos, fármacos clínicos e substâncias. ${res.filter(x=>x.g<=1).length} fármaco${res.filter(x=>x.g<=1).length===1?'':'s'} com alerta contraindicado ou grave, ${mod.length} com gravidade moderada e ${lev.length} leve${lev.length===1?'':'s'}.</p>`+
    (top.length?`<div class="scroll-x"><table class="itable auto"><thead><tr><th>Gravidade</th><th>Com</th><th>O que acontece</th><th>Conduta</th></tr></thead><tbody>${top.map(({os,i})=>`<tr><td><span class="sev ${esc(i.g)}">${esc(i.g)}</span></td><td>${nms(os)}</td><td><b>${esc(i.t)}</b><div class="small muted">${md(i.m)}</div></td><td>${md(i.c)}</td></tr>`).join('')}</tbody></table></div>`:'')+
    (mod.length?`<details class="auto-d"><summary>Moderadas (${mod.length})</summary><ul class="auto-l">${mod.map(li).join('')}</ul></details>`:'')+
    (lev.length?`<details class="auto-d"><summary>Leves (${lev.length})</summary><ul class="auto-l">${lev.map(li).join('')}</ul></details>`:'');
}
function resumoClinico(f){
  const c=f.clinica; if(!c) return '';
  const bloco=(t,l,cls)=>arr(l).length?`<div class="rc-b ${cls}"><h3>${t}</h3>${lista(l)}</div>`:'';
  return `<section class="fsec resumo-cl" id="s-resumo"><h2><span class="num">··</span>Em resumo</h2>${arr(c.resumo).length?`<ul class="rc-top">${arr(c.resumo).map(x=>`<li>${md(x)}</li>`).join('')}</ul>`:''}<div class="rc-grid">${bloco('Quando escolher',c.quando_escolher,'sim')}${bloco('Quando evitar',c.quando_evitar,'nao')}</div>${arr(c.monitorar).length?`<p class="small" style="margin:10px 0 0"><b>Monitorar:</b> ${arr(c.monitorar).map(md).join(' · ')}</p>`:''}</section>`;
}
function comparacoes(f){
  const c=arr((f.clinica||{}).comparacao); if(!c.length) return '';
  return '<h3>Comparado com</h3><div class="kv cmpv">'+c.map(x=>`<div>${x.id&&byId[x.id]?`<a href="#ficha-${x.id}">${esc(byId[x.id].nome)}</a>`:esc(x.com||x.id)}</div><div>${md(x.texto)}</div>`).join('')+'</div>';
}
function ordemFicha(){ const modo=store.get('fmodo','consulta'); if(modo==='estudo') return SECOES; const m=Object.fromEntries(SECOES); return ORDEM_CONSULTA.map(id=>[id,m[id]]); }
function doseCard(f){
  const pr=f.prescricao||{}, po=f.populacoes||{};
  if(!pr.dose_inicial&&!pr.faixa) return '';
  const ap=[...new Set(arr(f.apresentacoes).flatMap(a=>arr(a.doses)))].slice(0,8);
  const aj=(k,l)=>{ const p=po[k]; if(!p) return null; const o=typeof p==='string'?{texto:p}:p; return o.texto?[l,o.texto]:null; };
  const cel=[['Dose inicial',pr.dose_inicial],['Faixa habitual',pr.faixa],['Dose máxima',pr.dose_maxima],['Início do efeito',pr.latencia],aj('renal','Insuficiência renal'),aj('hepatica','Insuficiência hepática'),['Apresentações',ap.length?ap.join(' · '):'']].filter(x=>x&&x[1]);
  return `<section class="dose-card" aria-label="Dose em resumo"><div class="dc-h"><h2>Dose em resumo</h2><a href="#ficha-${f.id}" data-go="prescricao">Ver como prescrever</a></div><dl class="dc-g dc-1">${cel.slice(0,3).map(([k,v])=>`<div class="dc-c"><dt>${k}</dt><dd>${md(v)}</dd></div>`).join('')}</dl>${cel.length>3?`<dl class="dc-g dc-2">${cel.slice(3).map(([k,v])=>`<div class="dc-c"><dt>${k}</dt><dd>${md(v)}</dd></div>`).join('')}</dl>`:''}</section>`;
}
function cartaoHTML(f){
  const pr=f.prescricao||{}, po=f.populacoes||{}, ea=f.efeitos_adversos||{}, c=f.clinica||{};
  const graves=arr(f.interacoes).filter(i=>['contraindicada','grave'].includes(i.gravidade)).slice(0,6);
  const aj=(k,l)=>{ const p=po[k]; if(!p) return null; const o=typeof p==='string'?{texto:p}:p; return o.texto?[l,o.texto]:null; };
  const cel=[['Dose inicial',pr.dose_inicial],['Faixa habitual',pr.faixa],['Dose máxima',pr.dose_maxima],['Início do efeito',pr.latencia],aj('renal','Renal'),aj('hepatica','Hepática'),aj('idosos','Idosos'),aj('gestacao','Gestação')].filter(x=>x&&x[1]);
  const L=(t,l,n)=>arr(l).length?`<div class="ct-b"><h3>${t}</h3><ul>${arr(l).slice(0,n||6).map(x=>`<li>${md(x)}</li>`).join('')}</ul></div>`:'';
  return `<div class="cartao"><div class="ct-h"><h1>${esc(f.nome)}</h1><p>${esc(arr(f.nomes_comerciais).join(', '))} · ${esc(clsName(f.classe))}${f.subclasse?' · '+esc(f.subclasse):''}${f.receita?' · Receita: '+esc(f.receita):''}</p></div>
    <div class="ct-b"><h3>Dose</h3><dl class="ct-dl">${cel.map(([k,v])=>`<div><dt>${k}</dt><dd>${md(v)}</dd></div>`).join('')}</dl></div>
    ${L('Em resumo',c.resumo,4)}
    <div class="ct-2">${L('Quando escolher',c.quando_escolher,4)}${L('Quando evitar',c.quando_evitar,4)}</div>
    <div class="ct-2">${L('Efeitos adversos muito comuns',ea.muito_comuns,6)}${L('Exigem conduta imediata',ea.conduta_imediata,5)}</div>
    ${graves.length?`<div class="ct-b"><h3>Interações graves ou contraindicadas</h3><table><tbody>${graves.map(i=>`<tr><td><b>${md(i.com)}</b></td><td>${md(i.conduta||i.efeito)}</td></tr>`).join('')}</tbody></table></div>`:''}
    ${L('Contraindicações',f.contraindicacoes,5)}
    ${arr(c.monitorar).length?`<div class="ct-b"><h3>Monitorar</h3><p>${arr(c.monitorar).map(md).join(' · ')}</p></div>`:''}
    <p class="ct-f">Guia de Psicofármacos · ${esc(f.nome)} · Cartão resumido de consulta. ${AVISO_TXT} Revisão dos dados: ${esc(f.revisao||D.meta.revisao)}.</p></div>`;
}
function renderFicha(f){
  const M=document.getElementById('main');
  const fd=f.farmacodinamica||{}, fk=f.farmacocinetica||{}, pr=f.prescricao||{}, ea=f.efeitos_adversos||{}, po=f.populacoes||{}, su=f.suspensao||{}, od=f.superdosagem||{}, pt=f.pratica||{};
  const com = f.comercializacao && f.comercializacao!=='disponivel';
  const rel = arr(f.relacionados).filter(id=>byId[id]);
  const inCmp=S.cmp.includes(f.id), inItx=S.itx.includes(f.id), fav=S.fav.has(f.id);
  const sec=(id,n,t,body)=>`<section class="fsec" id="s-${id}"><h2><span class="num">${String(n).padStart(2,'0')}</span>${t}</h2>${body}</section>`;
  const inter = arr(f.interacoes).slice().sort((a,b)=>gRank(a.gravidade)-gRank(b.gravidade));
  M.innerHTML = `<div class="ficha">
   <nav class="toc" id="toc" aria-label="Seções da ficha">${(f.clinica?[['resumo','Em resumo']]:[]).concat(ordemFicha()).map(([id,t])=>`<a href="#ficha-${f.id}" data-s="${id}">${t}</a>`).join('')}</nav>
   <article>
    <header class="fhead">
      <div class="fh-id"><div class="tags fh-cls">${clsChip(f)}${arr(f.classes_secundarias).map(c=>`<span class="chip cls" style="--cc:${clsColor(c)}"><span class="dot"></span>${esc(clsName(c))}</span>`).join('')}</div>
        <h1>${esc(f.nome)}</h1>
        <div class="brands">${esc(arr(f.nomes_comerciais).join(', '))}</div>
        <div class="tags">${f.receita?`<span class="badge rec" title="${esc(f.receita_nota||'Tipo de receita')}">${esc(f.receita)}</span>`:''}${f.rename?`<span class="badge ok" title="Consta na Relação Nacional de Medicamentos Essenciais (RENAME)">RENAME${typeof f.rename==='string'?' · '+esc(f.rename):''}</span>`:'<span class="badge" title="Não consta na Relação Nacional de Medicamentos Essenciais (RENAME)">fora da RENAME</span>'}${f.custo?`<span class="badge">custo ${esc(f.custo)}</span>`:''}</div>
        ${com?`<div class="alerta"><b>${f.comercializacao==='nao_comercializado'?'Não comercializado no Brasil.':'Disponibilidade restrita no Brasil.'}</b> ${md(f.nota_comercializacao||'')}</div>`:''}
        ${f.ficha_ligada&&byId[f.ficha_ligada]?`<p class="small" style="margin:10px 0 0">Formulação oral: <a href="#ficha-${f.ficha_ligada}">${esc(byId[f.ficha_ligada].nome)}</a></p>`:''}
        ${rel.length?`<p class="small" style="margin:6px 0 0">Fichas relacionadas: ${rel.map(id=>`<a href="#ficha-${id}">${esc(byId[id].nome)}</a>`).join(', ')}</p>`:''}
      </div>
      <div class="factions noprint">
        <div class="fa-g"><button class="btn ${fav?'on':''}" id="b-fav">${fav?I.star:I.staro}${fav?'Favorito':'Favoritar'}</button>
        <button class="btn ${inCmp?'on':''}" id="b-cmp">${I.cols}${inCmp?'Na comparação':'Comparar'}</button>
        <button class="btn ${inItx?'on':''}" id="b-itx">${I.alert}${inItx?'No verificador':'Interações'}</button></div>
        <div class="fa-g fa-x"><button class="btn" id="b-card" title="Dose, resumo, efeitos e interações graves em uma página">${I.pdf}Cartão (1 pág.)</button>
        <button class="btn" id="b-pdf" title="Ficha inteira em PDF">${I.pdf}PDF completo</button></div>
      </div>
    </header>
    ${doseCard(f)}
    ${resumoClinico(f)}
    <div class="fmodo noprint" role="group" aria-label="Ordem das seções"><span class="small muted">Ordem das seções:</span><button type="button" class="fchip ${store.get('fmodo','consulta')==='consulta'?'on':''}" data-modo="consulta">Consulta</button><button type="button" class="fchip ${store.get('fmodo','consulta')==='estudo'?'on':''}" data-modo="estudo">Estudo</button></div>
    ${sec('identificacao',1,'Identificação e apresentações',
      kv([['Nome genérico',f.nome],['Nomes comerciais',arr(f.nomes_comerciais).join(', ')],['Classe',clsName(f.classe)+(f.subclasse?' · '+f.subclasse:'')],['Receita',f.receita_nota||f.receita],['SUS',f.sus]])+
      `<h3>Apresentações no Brasil</h3><div class="pres">${arr(f.apresentacoes).map(ap=>`<div class="pcard">${ap.aparencia&&arr(ap.aparencia.por_dose).length?`<div class="pdoses">${ap.aparencia.por_dose.map(x=>`<figure>${pillSVG({aparencia:{formato:x.formato||ap.aparencia.formato,cor:x.cor,cor2:x.cor2,sulco:x.sulco,gravacao:x.gravacao}})}<figcaption>${esc(x.dose)}</figcaption></figure>`).join('')}</div>`:pillSVG(ap)}<div class="pf">${esc(ap.forma)}</div><div class="pd">${arr(ap.doses).map(d=>`<span>${esc(d)}</span>`).join('')}</div>${ap.aparencia&&ap.aparencia.descricao?`<div class="pn">${md(ap.aparencia.descricao)}</div>`:''}${ap.aparencia&&ap.aparencia.fonte?`<div class="pn pn-fonte">Fonte: ${esc(ap.aparencia.fonte)}</div>`:''}${ap.aparencia&&ap.aparencia.cor?'':'<div class="pn pn-gen">Cor não padronizada: o desenho mostra só a forma farmacêutica.</div>'}</div>`).join('')}</div>
      <p class="small muted" style="margin-top:8px">Ilustração vetorial baseada na descrição da bula do medicamento de referência. Genéricos e similares podem ter forma e cor diferentes.</p>`)}
    ${sec('mecanismo',2,'Mecanismo de ação',
      notaClasse(f,'mecanismo')+`<p>${md(fd.resumo)}</p>`+(f.diagrama?sinapseSVG(f.diagrama):sinapseSVG(diagAuto(f)))+afinidadeSVG(fd.afinidade)+(arr(fd.significado_clinico).length?'<h3>Significado clínico</h3>'+lista(fd.significado_clinico):''))}
    ${sec('farmacocinetica',3,'Farmacocinética',
      kv([['Absorção',fk.absorcao],['Biodisponibilidade',fk.biodisponibilidade],['Efeito da alimentação',fk.alimentos],['Pico plasmático',fk.pico],['Ligação a proteínas',fk.ligacao_proteica],['Metabolismo',fk.metabolismo],['Meia-vida',fk.meia_vida],['Metabólitos ativos',fk.metabolitos_ativos],['Excreção',fk.excrecao],['Estado de equilíbrio',fk.equilibrio],['Nível sérico',fk.nivel_serico]])+pkCurva(f)+
      '<h3>Mapa metabólico</h3>'+metabSVG(f)+cypHTML(fk))}
    ${sec('interacoes',4,'Interações medicamentosas',
      notaClasse(f,'interacoes')+radarInter(f)+(inter.length?`<h3>Principais interações</h3><div class="scroll-x"><table class="itable"><thead><tr><th>Gravidade</th><th>Com</th><th>Efeito</th><th>Conduta</th></tr></thead><tbody>${inter.map(i=>`<tr><td><span class="sev ${esc(i.gravidade)}">${esc(i.gravidade)}</span></td><td><b>${md(i.com)}</b></td><td>${md(i.efeito)}</td><td>${md(i.conduta)}</td></tr>`).join('')}</tbody></table></div>`:'')+
      autoInter(f)+`<p class="small muted" style="margin-top:10px">Para combinar três ou mais fármacos, use o <a href="#interacoes">verificador de interações</a>.</p>`+stInter(f)+ivFichaSecao(f))}
    ${sec('indicacoes',5,'Indicações e usos clínicos',stAlvos(f)+usosFicha(f)+psiFichaSecao(f))}
    ${sec('prescricao',6,'Como prescrever',
      notaClasse(f,'prescricao')+kv([['Dose inicial',pr.dose_inicial],['Faixa habitual',pr.faixa],['Dose máxima',pr.dose_maxima],['Titulação',pr.titulacao],['Horário',pr.horario],['Tempo até o efeito',pr.latencia],['Duração',pr.duracao]])+titulacaoSVG(pr.esquema)+((arr(pr.monitoramento).length||stN(f,'exames').length)?'<h3>Monitoramento</h3>'+listaSt(pr.monitoramento,stN(f,'exames')):'')+stPresc(f))}
    ${sec('adversos',7,'Efeitos adversos',
      notaClasse(f,'adversos')+perfilFicha(f)+
      `<div class="cols2"><div>${arr(ea.muito_comuns).length?'<h3>Muito comuns (≥ 10%)</h3>'+lista(ea.muito_comuns):''}${arr(ea.comuns).length?'<h3>Comuns (1 a 10%)</h3>'+lista(ea.comuns):''}</div><div>${(arr(ea.raros_graves).length||stN(f,'ea_graves').length)?'<h3>Raros ou graves</h3>'+listaSt(ea.raros_graves,stN(f,'ea_graves')):''}</div></div>`+
      (arr(ea.conduta_imediata).length?`<div class="callout"><h3>Exigem conduta imediata</h3>${lista(ea.conduta_imediata)}</div>`:'')+
      (arr(ea.manejo).length?`<h3>Manejo dos mais comuns</h3><div class="kv">${arr(ea.manejo).map(m=>`<div>${esc(m.efeito)}</div><div>${md(m.conduta)}</div>`).join('')}</div>`:'')+stAdv(f))}
    ${sec('populacoes',8,'Contraindicações, precauções e populações especiais',
      ((arr(f.contraindicacoes).length||stN(f,'nao_usar').length)?`<div class="callout"><h3>Contraindicações</h3>${listaSt(f.contraindicacoes,stN(f,'nao_usar'))}</div>`:'')+
      ((arr(f.precaucoes).length||stN(f,'advertencias').length)?'<h3>Precauções</h3>'+listaSt(f.precaucoes,stN(f,'advertencias')):'')+
      `<div class="pop" style="margin-top:12px">${POPS.map(([k,l])=>{ const p=po[k]; if(!p) return ''; const o=typeof p==='string'?{texto:p}:p; return `<div class="popc"><h4>${l}${o.nivel?`<span class="nv ${esc(o.nivel)}">${esc(o.nivel==='aceitavel'?'aceitável':o.nivel)}</span>`:''}</h4><p>${md(o.texto)}</p></div>`; }).join('')}</div>`+stPop(f))}
    ${sec('suspensao',9,'Suspensão e troca',
      notaClasse(f,'suspensao')+kv([['Risco de descontinuação',su.risco],['Sintomas',su.sintomas],['Esquema de redução',su.reducao],['Trocas',su.troca]])+
      `<p class="small" style="margin-top:8px"><a href="#trocas">Abrir o guia de trocas</a></p>`+stSusp(f))}
    ${sec('superdosagem',10,'Superdosagem',notaClasse(f,'superdosagem')+kv([['Toxicidade',od.toxicidade],['Quadro clínico',od.quadro],['Conduta',od.conduta]])+stOver(f))}
    ${sec('pratica',11,'Aspectos práticos e peculiaridades',
      ((arr(pt.perolas).length||stN(f,'perolas').length)?'<h3>Pérolas clínicas</h3>'+arr(pt.perolas).map(p=>`<div class="perola">${md(p)}</div>`).join('')+stN(f,'perolas').map(p=>`<div class="perola">${md(p)} ${ST_MINI}</div>`).join(''):'')+
      (arr(pt.erros).length?'<h3>Erros comuns de prescrição</h3>'+lista(pt.erros):'')+stArte(f)+comparacoes(f)+
      kv([['Tipo de receita',f.receita_nota||f.receita],['Disponibilidade no SUS',f.sus],['Custo relativo',f.custo]])+
      refsFicha(f))}
    <div class="print-aviso">Guia de Psicofármacos · ${esc(f.nome)} · Ferramenta de apoio à decisão clínica; não substitui a bula, o julgamento clínico nem as diretrizes vigentes. Revisão dos dados: ${esc(f.revisao||D.meta.revisao)}.</div>
   </article>${cartaoHTML(f)}</div>`;
  // ordem, acordeões e ações
  { const art=M.querySelector('article'), ancora=art.querySelector('.print-aviso'), mob=window.innerWidth<=700, ord=ordemFicha().map(x=>x[0]);
    ord.forEach((id,k)=>{ const el=art.querySelector('#s-'+id); if(!el) return; const num=el.querySelector('h2 .num'); if(num) num.textContent=String(k+1).padStart(2,'0');
      const d=document.createElement('details'); d.className='fsec'; d.id=el.id; d.open=!mob||k<2; const sm=document.createElement('summary'); sm.appendChild(el.querySelector('h2')); const corpo=document.createElement('div'); corpo.className='fbody'; while(el.firstChild) corpo.appendChild(el.firstChild); d.append(sm,corpo); art.insertBefore(d,ancora); el.remove(); });
    M.querySelectorAll('[data-modo]').forEach(b=>b.onclick=()=>{ store.set('fmodo',b.dataset.modo); renderFicha(f); });
    M.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); irPara(document.getElementById('s-'+a.dataset.go)); })); }
  // ações
  document.getElementById('b-fav').onclick=()=>{ S.fav.has(f.id)?S.fav.delete(f.id):S.fav.add(f.id); saveSets(); renderFicha(f); toast(S.fav.has(f.id)?'Adicionado aos favoritos':'Removido dos favoritos'); };
  document.getElementById('b-cmp').onclick=()=>{ if(S.cmp.includes(f.id)) S.cmp=S.cmp.filter(x=>x!==f.id); else { if(S.cmp.length>=4) S.cmp.shift(); S.cmp.push(f.id);} saveSets(); renderFicha(f); counters(); toast(S.cmp.includes(f.id)?'Adicionado à comparação':'Removido da comparação'); };
  document.getElementById('b-itx').onclick=()=>{ if(S.itx.includes(f.id)) S.itx=S.itx.filter(x=>x!==f.id); else S.itx.push(f.id); saveSets(); renderFicha(f); counters(); toast(S.itx.includes(f.id)?'Adicionado ao verificador':'Removido do verificador'); };
  document.getElementById('b-pdf').onclick=()=>exportarPDF(f);
  document.getElementById('b-card').onclick=()=>exportarPDF(f,'cartao');
  // navegação por seção
  const toc=document.getElementById('toc');
  toc.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); irPara(document.getElementById('s-'+a.dataset.s), toc); }));
  const secs=[...document.querySelectorAll('.fsec')];
  const onScroll=()=>{ let cur=secs[0].id; secs.forEach(s=>{ if(s.getBoundingClientRect().top<160) cur=s.id; }); toc.querySelectorAll('a').forEach(a=>{ const on='s-'+a.dataset.s===cur; a.classList.toggle('on',on); if(on&&window.innerWidth<900&&Date.now()-rolando>1000) centraChip(toc,a); }); };
  window.onscroll=onScroll; onScroll();
}
function exportarPDF(f,modo){
  const emFrame = (()=>{ try{ return window.self!==window.top; }catch(e){ return true; } })();
  if(emFrame){ toast('Na versão publicada, a impressão é bloqueada. Abra o arquivo offline para exportar em PDF.'); return; }
  toast('Na janela de impressão, escolha “Salvar como PDF”.');
  if(modo==='cartao'){ document.body.classList.add('print-card'); window.addEventListener('afterprint',()=>document.body.classList.remove('print-card'),{once:true}); }
  setTimeout(()=>window.print(),300);
}


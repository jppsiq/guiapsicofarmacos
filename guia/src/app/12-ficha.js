/* ---------- FICHA ---------- */
const ORDEM_CONSULTA=['prescricao','adversos','interacoes','populacoes','indicacoes','suspensao','superdosagem','pratica','farmacocinetica','mecanismo','identificacao'];
const SECOES=[['identificacao','Identificação'],['mecanismo','Mecanismo de ação'],['farmacocinetica','Farmacocinética'],['interacoes','Interações'],['indicacoes','Indicações'],['prescricao','Como prescrever'],['adversos','Efeitos adversos'],['populacoes','Contraindicações e populações'],['suspensao','Suspensão e troca'],['superdosagem','Superdosagem'],['pratica','Aspectos práticos']];
function notaClasse(f,sec){ const c=CL[f.classe]; const n=c&&c.notas&&c.notas[sec]; return n?`<aside class="nota-classe nm"><b>Vale para a classe</b><span class="nm-c">${esc(c.nome)}</span><p>${md(n)}</p></aside>`:''; }
function kv(pares){ const p=pares.filter(([,v])=>v!=null&&v!==''&&!(Array.isArray(v)&&!v.length)); return p.length?'<dl class="kv">'+p.map(([k,v])=>`<div><dt>${k}</dt><dd>${Array.isArray(v)?(v.length>1?'<ul class="kvl">'+v.map(x=>'<li>'+md(x)+'</li>').join('')+'</ul>':md(v[0])):md(v)}</dd></div>`).join('')+'</dl>':''; }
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
  /* o resumo não repete os números da régua de dose */
  const temDose=!!reguaDados(f)||DOSE_NIVEL.has(f.id);
  const top=arr(c.resumo).filter(x=>!(temDose&&/^(Dose (máxima|inicial|habitual)|Teto)\b/i.test(String(x))));
  const col=(t,l,sinal,cls)=>arr(l).length?`<div class="rc-col ${cls}"><h3>${t}</h3><ul class="rc-sinais">${arr(l).map(x=>`<li><span class="sinal ${cls}" aria-hidden="true">${sinal}</span><span>${md(x)}</span></li>`).join('')}</ul></div>`:'';
  return `<section class="fsec resumo-cl" id="s-resumo"><h2>Em resumo</h2>${top.length?`<ul class="rc-top">${top.map(x=>`<li>${md(x)}</li>`).join('')}</ul>`:''}<div class="rc-cols">${col('Escolha quando',c.quando_escolher,'+','sim')}${col('Evite quando',c.quando_evitar,'−','nao')}</div>${arr(c.monitorar).length?`<dl class="rc-mon"><dt>Monitorar</dt><dd>${arr(c.monitorar).map(md).join(' · ')}</dd></dl>`:''}</section>`;
}

function comparacoes(f){
  const c=arr((f.clinica||{}).comparacao); if(!c.length) return '';
  return '<h3>Comparado com</h3><div class="kv cmpv">'+c.map(x=>`<div>${x.id&&byId[x.id]?`<a href="#ficha-${x.id}">${esc(byId[x.id].nome)}</a>`:esc(x.com||x.id)}</div><div>${md(x.texto)}</div>`).join('')+'</div>';
}
function ordemFicha(){ const modo=store.get('fmodo','consulta'); if(modo==='estudo') return SECOES; const m=Object.fromEntries(SECOES); return ORDEM_CONSULTA.map(id=>[id,m[id]]); }
/* ---------- FICHA EM DOIS NÍVEIS ----------
   No computador ficam abertas as seções do atendimento; as demais começam recolhidas, com uma frase de resumo no título.
   No celular abrem as duas primeiras. No modo Estudo, no computador, tudo começa aberto.
   O que a pessoa abre ou recolhe fica como está enquanto o guia estiver aberto. */
const FICHA_ABERTAS=new Set(['prescricao','adversos','interacoes']);
const FICHA_ESTADO=new Map(); // ficha e modo → { seção: aberta? }
const fichaChave=f=>f.id+'|'+store.get('fmodo','consulta');
const FICHA_ATALHOS=[['dose','Dose'],['adversos','Efeitos'],['interacoes','Interações'],['populacoes','Populações'],['suspensao','Troca']];
const fichaAbre=(f,id,k,cel)=>{ const e=(FICHA_ESTADO.get(fichaChave(f))||{})[id]; if(e!==undefined) return e; return cel?k<2:store.get('fmodo','consulta')==='estudo'||FICHA_ABERTAS.has(id); };
const plural=(n,s,p)=>`${n} ${n===1?s:p}`;
const NIVEL_FR=[['contraindicado','Contraindicado'],['evitar','Evitar'],['cautela','Cautela'],['aceitavel','Aceitável'],['preferencial','Preferencial']];
/* frase do título: sai dos campos da própria ficha, sem cortar texto no meio */
function fichaFrase(f,id){
  const pr=f.prescricao||{}, ea=f.efeitos_adversos||{}, po=f.populacoes||{}, su=f.suspensao||{}, od=f.superdosagem||{}, pt=f.pratica||{}, fk=f.farmacocinetica||{}, fd=f.farmacodinamica||{};
  const lp=t=>String(t||'').replace(/\*\*/g,'').trim(), ponto=t=>{ t=lp(t); return t&&!/[.!?]$/.test(t)?t+'.':t; };
  const frase1=t=>ponto(lp(t).split(/(?<=[.;])\s/)[0].replace(/;$/,''));
  const alguns=(l,n,marca)=>{ l=arr(l).map(lp); return l.slice(0,n).map((x,i)=>i&&!marca?lc(x):x).join(', ')+(l.length>n?` e mais ${l.length-n}`:''); };
  const semPar=t=>lp(t).replace(/\s*\([^)]*\)/g,'');
  if(id==='populacoes'){ const por={}; POPS.forEach(([k,l])=>{ const p=po[k], n=p&&p.nivel; if(n) (por[n]=por[n]||[]).push(l.toLowerCase()); });
    const graves=NIVEL_FR.slice(0,3).filter(([n])=>por[n]); const uso=graves.length?graves:NIVEL_FR.slice(3).filter(([n])=>por[n]);
    return [arr(f.contraindicacoes).length?plural(arr(f.contraindicacoes).length,'contraindicação','contraindicações')+'.':'',...uso.map(([n,r])=>`${r}: ${por[n].join(', ')}.`)].filter(Boolean).join(' '); }
  if(id==='indicacoes'){ const nr=arr(f.indicacoes).filter(u=>u.papel==='X').length, us=arr(f.indicacoes).filter(u=>u.papel!=='X').slice().sort(uOrd), an=us.filter(u=>u.status==='anvisa'), fb=us.length-an.length;
    const nomes=[...new Set(an.map(u=>lp(u.grupo&&u.grupo!=='Outros'?u.grupo:u.condicao)))]; if(!us.length&&nr) return `${plural(nr,'uso não recomendado','usos não recomendados')} ou com evidência negativa.`; return [nomes.length?`Aprovado pela Anvisa: ${alguns(nomes,4)}.`:'',fb?`${plural(fb,'uso','usos')} fora de bula.`:''].filter(Boolean).join(' '); }
  if(id==='suspensao') return [su.risco?`Risco de descontinuação: ${lc(ponto(su.risco))}`:'',lp(su.reducao).length<=130&&!/^não se aplica/i.test(lp(su.reducao))?(lp(su.reducao).length<30&&!/suspen|reduz/i.test(su.reducao)?`Redução: ${lc(ponto(su.reducao))}`:ponto(su.reducao)):''].filter(Boolean).join(' ');
  if(id==='superdosagem') return od.toxicidade?`Toxicidade: ${lc(ponto(od.toxicidade))}`:'';
  if(id==='pratica') return [arr(pt.perolas).length?plural(arr(pt.perolas).length,'pérola clínica','pérolas clínicas'):'',arr(pt.erros).length?plural(arr(pt.erros).length,'erro comum de prescrição','erros comuns de prescrição'):'',arr((f.clinica||{}).comparacao).length?'comparação com '+juntaE(arr(f.clinica.comparacao).slice(0,3).map(x=>byId[x.id]?lc(byId[x.id].nome):x.com||x.id)):''].filter(Boolean).join(', ').replace(/^./,c=>c.toUpperCase())+'.';
  if(id==='farmacocinetica') return [fk.meia_vida?`Meia-vida: ${lc(ponto(fk.meia_vida))}`:'',lp(fk.excrecao).length<=70&&fk.excrecao?`Excreção: ${lc(ponto(fk.excrecao))}`:''].filter(Boolean).join(' ');
  if(id==='mecanismo') return ponto(fd.resumo_curto);
  if(id==='identificacao') return [arr(f.nomes_comerciais).length?`Nomes comerciais: ${alguns(f.nomes_comerciais,3,true)}.`:'',ponto(alguns([...new Set(arr(f.apresentacoes).map(a=>semPar(a.forma)))],3))].filter(Boolean).join(' ');
  if(id==='prescricao') return [pr.dose_inicial?`Início: ${frase1(pr.dose_inicial)}`:'',pr.faixa?`Habitual: ${frase1(pr.faixa)}`:''].filter(Boolean).join(' ');
  if(id==='adversos') return arr(ea.muito_comuns).length?`Muito comuns: ${alguns(ea.muito_comuns,4)}.`:arr(ea.comuns).length?`Comuns: ${alguns(ea.comuns,4)}.`:'';
  if(id==='interacoes'){ const g=arr(f.interacoes).filter(i=>i.gravidade==='contraindicada'||i.gravidade==='grave'); if(g.length){ const l=g.map(i=>semPar(i.com)); let n=1; while(n<l.length&&l.slice(0,n+1).join('; ').length<=120) n++; return `Graves ou contraindicadas: ${l.slice(0,n).map((x,i)=>i?lc(x):x).join('; ')}${l.length>n?`; e mais ${l.length-n}`:''}.`; } return `${plural(arr(f.interacoes).length,'interação cadastrada','interações cadastradas')}.`; }
  return '';
}
/* ---------- FICHA: dose em régua ou em números grandes, receita, resumo ---------- */
/* número de uma dose em texto (1.200 → 1200; 0,5 → 0.5) */
const doseNum=t=>{ const m=String(t||'').match(/(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?\s*(?:a\s*\d[\d.,]*\s*)?(mg|g|µg|mcg)\b/i); return m?parseFloat(m[1].replace(/\./g,'')+(m[2]?'.'+m[2]:'')):null; };
const fmtNum=n=>{ const s=(Math.round(n*100)/100).toString().split('.'); return s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(s[1]?','+s[1]:''); };
const DOSE_NIVEL=new Set(['litio','valproato','carbamazepina','clozapina']);
const capital=s=>{ s=String(s||'').trim(); return s?s.charAt(0).toUpperCase()+s.slice(1):s; };
/* doses iniciais alternativas citadas entre parênteses: "(10 mg em pânico e idosos)" */
function doseAlts(t,ini){
  const out=[]; (String(t||'').match(/\(([^)]*)\)/g)||[]).forEach(g=>g.slice(1,-1).split(/;/).forEach(p=>{
    const n=doseNum(p); if(n==null||n===ini) return;
    const m=p.match(/\b(?:em|no|na|nos|nas|para)\s+([^,;]+)$/i); if(!m) return; const rot=m[1].trim(); if(rot.length>34||/^(gotas|solu|comprimid|c[áa]psula|xarope|adesivo)/i.test(rot)) return;
    if(!out.some(x=>x.dose===n)) out.push({dose:n,rot}); }));
  /* "Em pânico, ansiedade e idosos: 10 mg/dia" */
  for(const m of String(t||'').matchAll(/(?:^|\.\s+)Em ([^:.]{3,48}):\s*(\d[\d.,]*)\s*mg/g)){ const n=doseNum(m[2]+' mg'); if(n!=null&&n!==ini&&!out.some(x=>x.dose===n)) out.push({dose:n,rot:m[1].trim()}); }
  return out.slice(0,3);
}
function reguaDados(f){
  const pr=f.prescricao||{}, e=pr.esquema||{};
  if(DOSE_NIVEL.has(f.id)||/\/kg/.test(String(pr.dose_maxima||'')+String(pr.dose_inicial||''))) return null;
  if(!Array.isArray(e.faixa)||e.faixa.length<2) return null;
  const ini=doseNum(pr.dose_inicial), max=doseNum(pr.dose_maxima), [a,b]=e.faixa;
  if(ini==null||max==null||!(b<=max)||!(a<=b)||!(ini<=max)||ini<=0) return null;
  return {ini,a,b,max,un:e.unidade_dose||'mg/dia',alts:doseAlts(pr.dose_inicial,ini).filter(x=>x.dose<=max),teto:f.teto_risco&&f.teto_risco.dose<=max?f.teto_risco:null};
}
const passoBom=v=>{ const alvo=v/5, p=Math.pow(10,Math.floor(Math.log10(alvo))); for(const k of [1,2,2.5,5,10]) if(k*p>=alvo) return k*p; return 10*p; };
/* desenho da régua: computador (rótulos à esquerda) ou celular (rótulos acima de cada trilha) */
function reguaSVG(R,cel){
  const W=cel?360:680, L=cel?14:132, Rm=cel?14:30, iw=W-L-Rm;
  const fim0=R.max*1.25, passo=passoBom(fim0), fim=Math.ceil(fim0/passo)*passo;
  const X=v=>L+iw*v/fim;
  const t=[]; let y=cel?26:30;
  const txt=(x,yy,s,cls,anc)=>`<text x="${x.toFixed(1)}" y="${yy}" class="${cls}" text-anchor="${anc||'middle'}">${esc(s)}</text>`;
  const rotulos=(lst,yy)=>{ // evita sobreposição: usa até três linhas
    lst.sort((p,q)=>p.x-q.x); const fimLin=[-999,-999,-999], alt=[-13,0,-26]; return lst.map(o=>{ const w=o.s.length*6.6; const x=Math.min(Math.max(o.x,L+w/2),W-Rm-w/2+(cel?12:20)); let k=fimLin.findIndex(f=>x-w/2>=f+6); if(k<0) k=2; fimLin[k]=x+w/2; return {k,h:txt(x,yy+alt[k],o.s,'rg-r')}; }); };
  // trilha adultos
  const marcas=()=>[{x:X(R.ini),s:'início'},{x:(X(R.a)+X(R.b))/2,s:'faixa habitual'},{x:X(R.max),s:'máxima'}];
  const ks=Math.max(...rotulos(marcas(),0).map(r=>r.k)), sobe=ks>0?5:0; // com rótulos em mais de uma linha, a de baixo se afasta da trilha
  const yA=(cel?y+44:y+30)+sobe+(ks===2?13:0);
  if(cel) t.push(txt(L,y,'Adultos','rg-t','start')); else t.push(txt(16,yA+4,'Adultos','rg-t','start'));
  t.push(rotulos(marcas(),yA-12-sobe).map(r=>r.h).join(''));
  t.push(`<line x1="${L}" x2="${L+iw}" y1="${yA}" y2="${yA}" class="rg-l"/>`);
  t.push(`<rect x="${X(R.a).toFixed(1)}" y="${yA-7}" width="${Math.max(3,X(R.b)-X(R.a)).toFixed(1)}" height="14" rx="3" class="rg-f"/>`);
  t.push(`<line x1="${X(R.max).toFixed(1)}" x2="${X(R.max).toFixed(1)}" y1="${yA-11}" y2="${yA+11}" class="rg-m"/>`);
  R.alts.forEach(o=>{ t.push(`<circle cx="${X(o.dose).toFixed(1)}" cy="${yA}" r="6" class="rg-alt"/>`); t.push(txt(X(o.dose),yA+24,o.rot.length<=18?o.rot:o.rot.split(/[\s,]+/)[0],'rg-a')); });
  t.push(`<circle cx="${X(R.ini).toFixed(1)}" cy="${yA}" r="6.5" class="rg-i"/>`);
  let yB=yA+(R.alts.length?40:28);
  if(R.teto){ const t0=Math.min(R.ini,...R.alts.map(o=>o.dose));
    yB+=cel?36:6;
    if(cel) t.push(txt(L,yB-32,'Grupos de risco','rg-t','start')); else t.push(txt(16,yB+4,'Grupos de risco','rg-t','start'));
    t.push(`<line x1="${L}" x2="${L+iw}" y1="${yB}" y2="${yB}" class="rg-l"/>`);
    t.push(`<rect x="${X(t0).toFixed(1)}" y="${yB-5}" width="${Math.max(3,X(R.teto.dose)-X(t0)).toFixed(1)}" height="10" rx="3" class="rg-tt"/>`);
    t.push(`<line x1="${X(R.teto.dose).toFixed(1)}" x2="${X(R.teto.dose).toFixed(1)}" y1="${yB-10}" y2="${yB+10}" class="rg-ttm"/>`);
    t.push(txt(Math.max(L+34,Math.min(X(R.teto.dose),W-Rm-30)),yB-13,'teto de '+fmtNum(R.teto.dose),'rg-r'));
    yB+=28; }
  // eixo
  const yE=yB+2; t.push(`<line x1="${L}" x2="${L+iw}" y1="${yE}" y2="${yE}" class="rg-e"/>`);
  for(let v=0; v<=fim+1e-9; v+=passo){ t.push(`<line x1="${X(v).toFixed(1)}" x2="${X(v).toFixed(1)}" y1="${yE}" y2="${yE+5}" class="rg-e"/>`); const n=fmtNum(v); t.push(txt(Math.min(X(v),W-1-n.length*3.6),yE+18,n,'rg-n')); }
  t.push(txt(L+iw,yE+34,R.un,'rg-u','end'));
  const H=yE+40;
  const desc=`Régua de dose: início ${fmtNum(R.ini)}, faixa habitual de ${fmtNum(R.a)} a ${fmtNum(R.b)}, máxima de ${fmtNum(R.max)} ${R.un}`+(R.teto?`; teto de ${fmtNum(R.teto.dose)} nos grupos de risco`:'');
  return `<svg class="regua ${cel?'rg-cel':'rg-pc'}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(desc)}"><title>${esc(desc)}</title>${t.join('')}</svg>`;
}
/* preposição para cada grupo de risco */
const comPrep=g=>{ const s=String(g).trim(); if(/^(acima|abaixo|com|em|na|no|nas|nos|a partir)\b/i.test(s)) return s; if(/^(insufici|cirrose|gesta|lacta)/i.test(s)) return 'na '+s; if(/^metaboliz/i.test(s)) return 'no '+s; if(/^(clearance|tfg)/i.test(s)) return 'com '+s; return 'em '+s; };
const juntaE=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l[l.length-1];
/* números grandes: separa o número inicial do resto do texto */
function numGrande(t){
  const s=String(t||'').trim(); if(!s) return null;
  const m=s.match(/^([^\d]{0,40}?)(\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?)(\s*(?:a|e|-|–)\s*(?:\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?))?\s*(mg\/kg\/dia|mg\/kg|mg\/dia|mg|µg\/dia|µg|mcg|g\/dia|g|mmol\/L|mEq\/L|ng\/mL)?/i);
  if(!m||!m[4]) return {txt:s};
  const pre=m[1].replace(/[:\s]+$/,''); const resto=s.slice(m[0].length).replace(/^[\s.;,:]+/,'');
  return {num:m[2]+(m[3]?m[3].replace(/\s*(?:-|–)\s*/,' a '):''),un:m[4],nota:[pre,resto].filter(Boolean).join(' · ').replace(/\.$/,'')};
}
function doseNumeros(f){
  const pr=f.prescricao||{}, fk=f.farmacocinetica||{};
  const col=(rot,t)=>{ const g=numGrande(t); if(!g) return ''; return `<div class="dn-c"><dt>${rot}</dt><dd>${g.num?`<b class="dn-n">${esc(g.num)}<small>${esc(g.un||'')}</small></b>${g.nota?`<span class="dn-nota">${md(g.nota)}</span>`:''}`:`<span class="dn-tx">${md(g.txt)}</span>`}</dd></div>`; };
  let extra='';
  if(f.id==='litio'&&fk.nivel_serico){ const m=String(fk.nivel_serico).match(/(\d,\d+)\s*a\s*(\d,\d+)\s*mmol/g)||[]; const nums=m.join(' ').match(/\d,\d+/g)||[];
    if(nums.length){ const v=nums.map(x=>parseFloat(x.replace(',','.'))); const lo=Math.min(...v), hi=Math.max(...v);
      extra=`<div class="dn-c"><dt>Litemia alvo</dt><dd><b class="dn-n">${fmtNum(lo)} a ${fmtNum(hi)}<small>mmol/L</small></b><span class="dn-nota">${md(fk.nivel_serico)}</span></dd></div>`; } }
  return `<dl class="dose-num">${col('Início',pr.dose_inicial)}${col('Habitual',pr.faixa)}${col('Máxima',pr.dose_maxima)}${extra}</dl>`;
}
/* aparência de uma das doses de uma apresentação */
const apDose=(a,x)=>x?{aparencia:{formato:x.formato||a.formato,cor:x.cor,cor2:x.cor2,sulco:x.sulco,gravacao:x.gravacao,descricao:a.descricao}}:null;
function doseCard(f){
  const pr=f.prescricao||{}, po=f.populacoes||{};
  if(!pr.dose_inicial&&!pr.faixa) return '';
  const R=reguaDados(f);
  const pt=k=>{ const p=po[k]; if(!p) return ''; const o=typeof p==='string'?{texto:p}:p; return String(o.texto||'').split(/(?<=\.)\s/)[0]; };
  // frase com o teto e os alertas de início
  const fr=[];
  const T=f.teto_risco; if(T) fr.push(`Teto de ${fmtNum(T.dose)} ${esc(T.unidade||'')} ${esc(juntaE(arr(T.grupos).map(comPrep)))}.${T.nota?' '+esc(T.nota):''}`);
  if(R) R.alts.forEach(o=>fr.push(`${esc(capital(o.rot))}: começar com ${fmtNum(o.dose)} ${esc(R.un.replace('/dia',''))}.`));
  /* uma linha por forma farmacêutica. Com cor por dose, cada dose tem o seu desenho; sem ela, um desenho vale para todas */
  const aps=arr(f.apresentacoes), chave=t=>norm(t).replace(/\s/g,''), linhas=aps.slice(0,3).map(ap=>{ const a=ap.aparencia, pd=arr((a||{}).por_dose), ds=arr(ap.doses);
    /* a ordem é a das doses; dose sem cor descrita aparece só escrita */
    const it=pd.length?ds.map(d=>({ap:apDose(a,pd.find(x=>chave(x.dose)===chave(d))),d})).concat(pd.filter(x=>!ds.some(d=>chave(x.dose)===chave(d))).map(x=>({ap:apDose(a,x),d:x.dose}))):[{ap:a?ap:null,d:ds.join(', ')||'doses conforme o fabricante'}];
    return `<div class="dfl"><span class="dfl-n">${esc(ap.forma)}</span><span class="dfl-d">${it.map(c=>`<span class="dfc">${c.ap?pillSVG(c.ap,true):''}<span>${esc(c.d)}</span></span>`).join('')}</span></div>`; });
  const mais=aps.length-3, cps=linhas.length?linhas.join('')+(mais>0?`<span class="dfm">Mais ${mais} em Identificação e apresentações.</span>`:''):'';
  const fatos=[['Efeito em',pr.latencia],['Rim',pt('renal')],['Fígado',pt('hepatica')]].filter(x=>x[1]);
  return `<section class="dose-card fsec-d" id="s-dose" aria-label="Dose"><div class="dc-h"><h2>Dose</h2><a href="#ficha-${f.id}" data-go="prescricao">Ver como prescrever</a></div>
    ${R?`<div class="regua-w">${reguaSVG(R,false)}${reguaSVG(R,true)}</div>`:doseNumeros(f)}
    ${fr.length?`<p class="dose-teto">${fr.join(' ')}</p>`:''}
    <dl class="dose-fatos">${fatos.map(([k,v])=>`<div><dt>${k}</dt><dd>${md(v)}</dd></div>`).join('')}${cps?`<div class="df-comp"><dt>Apresentações</dt><dd>${cps}</dd></div>`:''}</dl>
  </section>`;
}
/* receita: etiqueta em tira de papel */
const REC_DESC={C1:'Receita de controle especial em 2 vias',C2:'Receita de controle especial em 2 vias',C3:'Receita de controle especial em 2 vias',C4:'Receita de controle especial em 2 vias',C5:'Receita de controle especial em 2 vias',B1:'Notificação de receita B (azul)',B2:'Notificação de receita B2 (azul)',A1:'Notificação de receita A (amarela)',A2:'Notificação de receita A (amarela)',A3:'Notificação de receita A (amarela)'};
function recTira(f){ if(!f.receita) return ''; const k=String(f.receita).toUpperCase().replace(/[^A-Z0-9]/g,''); const d=REC_DESC[k];
  return d?`<span class="rtira rec-${k.toLowerCase()}" title="${esc(f.receita_nota||d)}"><b>${esc(f.receita)}</b><span>${esc(d)}</span></span>`:`<span class="rtira rtira-n" title="${esc(f.receita_nota||'')}"><span>${esc(f.receita)}</span></span>`; }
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
   <nav class="toc" id="toc" aria-label="Nesta ficha">${((f.prescricao||{}).dose_inicial||(f.prescricao||{}).faixa?[['dose','Dose']]:[]).concat(f.clinica?[['resumo','Em resumo']]:[]).concat(ordemFicha()).map(([id,t])=>`<a href="#ficha-${f.id}" data-s="${id}">${t}</a>`).join('')}<div class="toc-at" role="group" aria-label="Ir para">${FICHA_ATALHOS.filter(([id])=>id!=='dose'||(f.prescricao||{}).dose_inicial||(f.prescricao||{}).faixa).map(([id,t])=>`<button type="button" data-at="${id}">${t}</button>`).join('')}</div><button type="button" class="toc-tudo"></button></nav>
   <article>
    <header class="fhead fhead2">
      <div class="fh-id">
        <div class="fh-cls"><span class="fh-pt" style="--cc:${clsColor(f.classe)}" aria-hidden="true"></span>${esc(clsName(f.classe))}${f.subclasse?' › '+esc(f.subclasse):''}${arr(f.classes_secundarias).map(c=>` · ${esc(clsName(c))}`).join('')}</div>
        <h1>${esc(f.nome)}</h1>
        <p class="brands">${esc(arr(f.nomes_comerciais).join(', '))}</p>
        <div class="fh-tags">${recTira(f)}<span class="fh-t" title="Relação Nacional de Medicamentos Essenciais">${f.rename?'RENAME'+(typeof f.rename==='string'?' · '+esc(f.rename):''):'Fora da RENAME'}</span>${f.custo?`<span class="fh-t">Custo ${esc(f.custo)}</span>`:''}</div>
        ${com?`<div class="nota-amb"><b>${f.comercializacao==='nao_comercializado'?'Não comercializado no Brasil.':'Disponibilidade restrita no Brasil.'}</b> ${md(f.nota_comercializacao||'')}</div>`:''}
        <div class="factions noprint">
          <button class="btn ${fav?'on':''}" id="b-fav" aria-pressed="${fav}">${fav?I.star:I.staro}<span>${fav?'Favorito':'Favoritar'}</span></button>
          <button class="btn ${inCmp?'on':''}" id="b-cmp" aria-pressed="${inCmp}"><span class="ic-cel">${I.cols}</span><span>${inCmp?'Na comparação':'Comparar'}</span></button>
          <button class="btn ${inItx?'on':''}" id="b-itx" aria-pressed="${inItx}">${I.alert}<span class="rot-pc">${inItx?'No verificador':'Verificar interações'}</span><span class="rot-cel">${inItx?'No verificador':'Interações'}</span></button>
          <div class="fa-imp"><button class="btn" id="b-imp" aria-haspopup="true" aria-expanded="false" aria-controls="m-imp">${I.pdf}<span>Imprimir</span></button>
            <div class="menu-imp" id="m-imp" role="menu" hidden><button type="button" role="menuitem" id="b-card">Cartão de 1 página<small>Dose, resumo, efeitos e interações graves</small></button><button type="button" role="menuitem" id="b-pdf">PDF completo<small>A ficha inteira, com as figuras</small></button></div></div>
        </div>
      </div>
      ${(()=>{ const ap=apPrincipal(f); const ds=ap&&ap.aparencia?ap.aparencia.descricao:''; const lig=f.ficha_ligada&&byId[f.ficha_ligada]?[f.ficha_ligada]:[]; const rl=lig.concat(rel.filter(x=>!lig.includes(x)));
        return `<figure class="fh-pill">${ap?`<div class="fh-quadro">${pillSVG(ap)}</div>`:''}${ds?`<figcaption>${esc(ds)}</figcaption>`:''}${rl.length?`<p class="fh-rel">${rl.length===1?'Ficha relacionada':'Fichas relacionadas'}: ${rl.map(id=>`<a href="#ficha-${id}">${esc(byId[id].nome)}</a>`).join(', ')}</p>`:''}</figure>`; })()}
    </header>
    ${doseCard(f)}
    ${resumoClinico(f)}
    ${entregaFicha(f)}
    ${sec('identificacao',1,'Identificação e apresentações',
      kv([['Nome genérico',f.nome],['Nomes comerciais',arr(f.nomes_comerciais).join(', ')],['Classe',clsName(f.classe)+(f.subclasse?' · '+f.subclasse:'')],['Receita',f.receita_nota||f.receita],['SUS',f.sus]])+
      `<h3>Apresentações no Brasil</h3><div class="pres">${arr(f.apresentacoes).map(ap=>`<div class="pcard">${ap.aparencia&&arr(ap.aparencia.por_dose).length?`<div class="pdoses">${ap.aparencia.por_dose.map(x=>`<figure>${pillSVG(apDose(ap.aparencia,x))}<figcaption>${esc(x.dose)}</figcaption></figure>`).join('')}</div>`:pillSVG(ap)}<div class="pf">${esc(ap.forma)}</div><div class="pd">${arr(ap.doses).map(d=>`<span>${esc(d)}</span>`).join('')}</div>${ap.aparencia&&ap.aparencia.descricao?`<div class="pn">${md(ap.aparencia.descricao)}</div>`:''}${ap.aparencia&&ap.aparencia.fonte?`<div class="pn pn-fonte">Fonte: ${esc(ap.aparencia.fonte)}</div>`:''}${ap.aparencia&&ap.aparencia.cor?'':'<div class="pn pn-gen">Cor não padronizada: o desenho mostra só a forma farmacêutica.</div>'}</div>`).join('')}</div>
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
      notaClasse(f,'adversos')+perfilFicha(f)+corpoEfeitos(f)+
      `<div class="cols2"><div>${arr(ea.muito_comuns).length?'<h3>Muito comuns (≥ 10%)</h3>'+lista(ea.muito_comuns):''}${arr(ea.comuns).length?'<h3>Comuns (1 a 10%)</h3>'+lista(ea.comuns):''}</div><div>${(arr(ea.raros_graves).length||stN(f,'ea_graves').length)?'<h3>Raros ou graves</h3>'+listaSt(ea.raros_graves,stN(f,'ea_graves')):''}</div></div>`+
      (arr(ea.conduta_imediata).length?`<div class="callout"><h3>Exigem conduta imediata</h3>${lista(ea.conduta_imediata)}</div>`:'')+
      (arr(ea.manejo).length?`<h3>Manejo dos mais comuns</h3><div class="scroll-x"><table class="itable manejo"><thead><tr><th>Efeito</th><th>Conduta</th></tr></thead><tbody>${arr(ea.manejo).map(m=>`<tr><td><b>${esc(m.efeito)}</b></td><td>${md(m.conduta)}</td></tr>`).join('')}</tbody></table></div>`:'')+stAdv(f))}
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
  // abrir ou recolher todas as seções
  const ch=fichaChave(f), bTudo=M.querySelector('.toc-tudo'), dets=()=>[...M.querySelectorAll('article>details.fsec')];
  const tudoRot=()=>{ bTudo.textContent=dets().every(d=>d.open)?'Recolher seções':'Abrir todas as seções'; };
  bTudo.onclick=()=>{ const abrir=!dets().every(d=>d.open); dets().forEach((d,k)=>{ d.open=abrir||(FICHA_ABERTAS.has(d.id.slice(2))&&window.innerWidth>700); }); };
  // ordem, acordeões e ações
  { const art=M.querySelector('article'), ancora=art.querySelector('.print-aviso'), mob=window.innerWidth<=700, ord=ordemFicha().map(x=>x[0]);
    ord.forEach((id,k)=>{ const el=art.querySelector('#s-'+id); if(!el) return; const num=el.querySelector('h2 .num'); if(num) num.textContent=String(k+1).padStart(2,'0');
      const d=document.createElement('details'); d.className='fsec'; d.id=el.id; const ini=fichaAbre(f,id,k,mob); d.open=ini; const sm=document.createElement('summary'); sm.appendChild(el.querySelector('h2')); const fr=fichaFrase(f,id); if(fr) sm.insertAdjacentHTML('beforeend',`<span class="fs-r">${esc(fr)}</span>`); d.addEventListener('toggle',()=>{ if(d.dataset.era!==undefined||!d.isConnected) return; const e=FICHA_ESTADO.get(ch)||{}; if(e[id]!==undefined||d.open!==ini){ e[id]=d.open; FICHA_ESTADO.set(ch,e); } tudoRot(); }); const corpo=document.createElement('div'); corpo.className='fbody'; while(el.firstChild) corpo.appendChild(el.firstChild); d.append(sm,corpo); art.insertBefore(d,ancora); el.remove(); });
    M.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); irPara(document.getElementById('s-'+a.dataset.go)); })); }
  // ações
  document.getElementById('b-fav').onclick=()=>{ S.fav.has(f.id)?S.fav.delete(f.id):S.fav.add(f.id); saveSets(); renderFicha(f); toast(S.fav.has(f.id)?'Adicionado aos favoritos':'Removido dos favoritos'); };
  document.getElementById('b-cmp').onclick=()=>{ if(S.cmp.includes(f.id)) S.cmp=S.cmp.filter(x=>x!==f.id); else { if(S.cmp.length>=4) S.cmp.shift(); S.cmp.push(f.id);} saveSets(); renderFicha(f); counters(); toast(S.cmp.includes(f.id)?'Adicionado à comparação':'Removido da comparação'); };
  document.getElementById('b-itx').onclick=()=>{ if(S.itx.includes(f.id)) S.itx=S.itx.filter(x=>x!==f.id); else S.itx.push(f.id); saveSets(); renderFicha(f); counters(); toast(S.itx.includes(f.id)?'Adicionado ao verificador':'Removido do verificador'); };
  document.getElementById('b-pdf').onclick=()=>{ fechaImp(); exportarPDF(f); };
  document.getElementById('b-card').onclick=()=>{ fechaImp(); exportarPDF(f,'cartao'); };
  const bi=document.getElementById('b-imp'), mi=document.getElementById('m-imp');
  const fechaImp=()=>{ mi.hidden=true; bi.setAttribute('aria-expanded','false'); };
  bi.onclick=e=>{ e.stopPropagation(); const ab=mi.hidden; mi.hidden=!ab; bi.setAttribute('aria-expanded',String(ab)); if(ab) mi.querySelector('button').focus(); };
  mi.addEventListener('keydown',e=>{ if(e.key==='Escape'){ fechaImp(); bi.focus(); } if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); const bs=[...mi.querySelectorAll('button')]; const k=bs.indexOf(document.activeElement); bs[(k+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length].focus(); } });
  document.addEventListener('click',e=>{ if(!e.target.closest('.fa-imp')) fechaImp(); });
  fichaOrganiza(M.querySelector('article'));
  // navegação por seção
  const toc=document.getElementById('toc');
  /* a seção escolhida fica marcada mesmo quando a página não rola até ela (fim da ficha) */
  let escolhida=null;
  const vaiSec=id=>{ escolhida='s-'+id; irPara(document.getElementById('s-'+id), toc); onScroll(); };
  toc.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); vaiSec(a.dataset.s); }));
  toc.querySelectorAll('[data-at]').forEach(b=>b.addEventListener('click',()=>vaiSec(b.dataset.at)));
  tudoRot();
  const secs=[...document.querySelectorAll('.fsec,.fsec-d')];
  const onScroll=()=>{ let cur=secs[0].id; secs.forEach(s=>{ if(s.getBoundingClientRect().top<160) cur=s.id; }); if(escolhida&&Date.now()-rolando>1500) escolhida=null; if(escolhida) cur=escolhida;
    toc.querySelectorAll('[data-at]').forEach(b=>{ const on='s-'+b.dataset.at===cur; b.classList.toggle('on',on); if(on) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current'); }); toc.querySelectorAll('a').forEach(a=>{ const on='s-'+a.dataset.s===cur; a.classList.toggle('on',on); if(on&&window.innerWidth<900&&Date.now()-rolando>1000) centraChip(toc,a); }); };
  window.onscroll=onScroll; onScroll();
}
function exportarPDF(f,modo){
  const emFrame = (()=>{ try{ return window.self!==window.top; }catch(e){ return true; } })();
  if(emFrame){ toast('Na versão publicada, a impressão é bloqueada. Abra o arquivo offline para exportar em PDF.'); return; }
  toast('Na janela de impressão, escolha “Salvar como PDF”.');
  if(modo==='cartao'){ document.body.classList.add('print-card'); window.addEventListener('afterprint',()=>document.body.classList.remove('print-card'),{once:true}); }
  setTimeout(()=>window.print(),300);
}

/* seções da ficha: coluna de leitura e margem com as notas "Vale para a classe" e "Fontes";
   listas de itens curtos viram frase; alertas com um só estilo */
const ST_FONTE='S: Stahl’s Prescriber’s Guide, 6.ª edição (2017). Texto parafraseado e condensado.';
function fichaOrganiza(art){
  if(!art) return;
  art.querySelectorAll('details.fsec>.fbody').forEach(b=>{
    if(b.querySelector(':scope>.fb-txt')) return;
    const txt=document.createElement('div'); txt.className='fb-txt';
    const marg=document.createElement('aside'); marg.className='fb-marg'; marg.setAttribute('aria-label','Notas da seção');
    [...b.childNodes].forEach(n=>{ if(n.nodeType===1&&n.classList.contains('nota-classe')) marg.appendChild(n); else txt.appendChild(n); });
    txt.querySelectorAll('.nota-classe').forEach(n=>marg.appendChild(n));
    if(txt.querySelector('.st-s')){ const n=document.createElement('div'); n.className='nm nm-fontes'; n.innerHTML=`<b>Fontes</b><p>${esc(ST_FONTE)}</p>`; marg.appendChild(n); }
    b.appendChild(txt); if(marg.children.length) b.appendChild(marg); else b.classList.add('sem-marg');
  });
  // listas em que todos os itens têm até 3 palavras viram frase
  art.querySelectorAll('.fb-txt ul').forEach(u=>{
    if(u.closest('figure')) return;
    const lis=[...u.children]; if(lis.length<2||lis.some(li=>li.tagName!=='LI'||li.querySelector('ul,ol,div,p,table,a'))) return;
    const ws=lis.map(li=>li.textContent.replace(/\s*S\s*$/,'').trim());
    if(ws.some(w=>w.split(/\s+/).length>3)) return;
    const p=document.createElement('p'); p.className='lista-frase';
    p.innerHTML=lis.map((li,k)=>{ let h=li.innerHTML.trim().replace(/\.$/,''); if(k>0) h=h.replace(/^([A-ZÁÉÍÓÚÂÊÔÃÕÇ])([a-záéíóúâêôãõç])/,(m,a,b)=>a.toLowerCase()+b); return h; }).reduce((acc,h,k,a)=>acc+(k===0?'':k===a.length-1?' e ':', ')+h,'')+'.';
    u.replaceWith(p);
  });
  // alertas: um estilo, com ícone no título
  art.querySelectorAll('.callout>h3').forEach(h=>{ if(!h.querySelector('svg')) h.insertAdjacentHTML('afterbegin',I.alert||''); });
}

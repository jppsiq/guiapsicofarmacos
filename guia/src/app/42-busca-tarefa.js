
/* ---------- BUSCA PELA TAREFA ----------
   buscaPlano(q) é a única fonte da lista de sugestões e da página de resultados, para as contagens baterem.
   1. mencoes: fármacos citados pelo nome, na ordem em que foram escritos ("haloperidol decanoato" é um só);
   2. topo: a tarefa pedida. "A para B" abre troca ou equivalência; "A com B", interações; "A vs B", comparação;
   3. secs: seção ou trecho da ficha ("clozapina neutrófilos" leva ao monitoramento);
   4. docs: condições, técnicas, materiais e ferramentas, sem os que casam só por parte de um sinônimo
      quando a palavra já é o começo do nome de um fármaco. */
const BT_SEPARA=new Set(['para','pra','pro','por','pelo','pela','vs','versus','x','ou','e','com']);
const BT_FORMA=new Set('decanoato enantato acetato palmitato pamoato depot deposito lp retard injetavel lai'.split(' '));
const BT_TROCA=new Set(['troca','trocar','trocando','substituir','substituicao','switch','mudar','mudanca','migrar']);
const btCatalogo=id=>!!byId[id];
/* fármacos que uma palavra pode nomear: palavra inteira do nome; senão, começo do nome (5 letras ou mais) */
function btCandidatos(w,A){
  const g=A.grupos.find(x=>x.w===w)||{w,alts:[w],int:[]};
  const ex=BQ.FD.filter(d=>g.alts.concat(g.exato===false?g.int:[]).some(a=>BQ.nivel(d.txt[0]+d.txt[1]+d.txt[2],a)===0)).map(d=>d.f.id);
  if(ex.length) return ex;
  if(w.length>=5){ const ini=BQ.FD.filter(d=>BQ.nivel(d.txt[0]+d.txt[1],w)===1).map(d=>d.f.id); if(ini.length) return ini; }
  if(w.length>=4){ const c=CLIN.filter(c=>BQ.nivelG(BQ.pad(c.nome+' '+arr(c.sinonimos).join(' ')),g)===0).map(c=>c.id); if(c.length) return c; }
  return [];
}
/* entre os candidatos: o de nome igual à palavra, sem forma de depósito, e o mais usado */
function btEscolhe(ids,forma){
  const nota=id=>{ const d=BQ.FD.find(x=>x.f.id===id); if(!d) return 500; const temForma=BQ.tok(d.f.nome).some(t=>BT_FORMA.has(t))||arr(d.f.marcadores).includes('lai'); return (temForma!==!!forma?1000:0)+BQ.freq(d.f); };
  return ids.slice().sort((a,b)=>nota(a)-nota(b))[0];
}
function btMencoes(q,A){
  const out=[]; let atual=null, solta=null, usadas=new Set(), seps=[], sep=null;
  const fecha=()=>{ if(!atual) return; const id=btEscolhe(atual.ids,atual.forma); if(!out.some(m=>m.id===id)){ out.push({id}); seps.push(atual.sep); } atual=null; };
  BQ.tok(q).forEach(w=>{
    if(BT_SEPARA.has(w)){ fecha(); sep=w; return; }
    if(BT_FORMA.has(w)){ usadas.add(w); if(atual){ const c=btCandidatos(w,A).filter(id=>atual.ids.includes(id)); if(c.length) atual.ids=c; atual.forma=true; } else solta=w; return; }
    if(w.length<4||/^\d/.test(w)) return;
    const c=btCandidatos(w,A); if(!c.length) return; usadas.add(w);
    const comum=atual?atual.ids.filter(id=>c.includes(id)):[];
    if(comum.length){ atual.ids=comum; return; }
    fecha(); atual={ids:c,forma:!!solta,sep}; sep=null;
    if(solta){ const d=btCandidatos(solta,A).filter(id=>c.includes(id)); if(d.length) atual.ids=d; solta=null; }
  });
  fecha();
  return {ids:out.map(m=>m.id),seps,usadas};
}
/* conversão de dose entre dois itens da mesma tabela de equivalência */
const eqArredonda=v=>v>=100?Math.round(v/5)*5:v>=10?Math.round(v*2)/2:Math.round(v*100)/100;
const eqTabela=(a,b)=>arr((D.equivalencias||{}).tabelas).find(t=>t.itens.some(i=>i.id===a)&&(!b||t.itens.some(i=>i.id===b)))||null;
/* aba do guia de trocas em que os dois fármacos aparecem */
function trGrupos(){
  const lai=(D.trocas||{}).lai||{};
  return {antidepressivos:F.filter(f=>f.classe==='antidepressivos'&&f.troca), antipsicoticos:F.filter(f=>f.classe==='antipsicoticos'&&f.troca&&!arr(f.marcadores).includes('lai')),
    deposito:F.filter(f=>f.classe==='antipsicoticos'&&(f.troca||lai[f.id])).sort((a,b)=>(!!lai[a.id])-(!!lai[b.id])||a.nome.localeCompare(b.nome,'pt'))};
}
function trAba(a,b){ const G=trGrupos(); return Object.keys(G).find(k=>G[k].some(f=>f.id===a)&&(!b||G[k].some(f=>f.id===b)))||null; }
const btNome=id=>byAny[id].nome;

/* tarefas sugeridas no topo */
function btTarefas(q,A,M){
  const ids=M.ids, ws=BQ.tok(q), out=[]; if(!ids.length) return out;
  const tem=t=>A.grupos.some(g=>g.tarefa===t), troca=ws.some(w=>BT_TROCA.has(w));
  const mg=String(q).match(/(\d+(?:[.,]\d+)?)\s*(mg|mcg|µg|g)\b/i), dose=mg?parseFloat(mg[1].replace(',','.'))*(/^g$/i.test(mg[2])?1000:/^(mcg|µg)$/i.test(mg[2])?.001:1):null;
  if(ids.length===1){
    const id=ids[0]; if(!btCatalogo(id)) return out;
    if(tem('equivalencia')&&eqTabela(id)) out.push({k:'eq',t:`Equivalência de doses: ${btNome(id)}`,s:'Abre a calculadora com este fármaco na origem',href:`#equivalencias?de=${id}${dose?'&dose='+dose:''}`});
    if(troca&&trAba(id)) out.push({k:'tr',t:`Guia de trocas a partir de ${btNome(id)}`,s:'Escolha o destino para ver o esquema',href:`#trocas?de=${id}`});
    if(tem('comparar')) out.push({k:'cmp',t:`Comparar ${btNome(id)} com outros fármacos`,s:'Abre a comparação com este fármaco',acao:'cmp:'+id});
    return out;
  }
  const itx={k:'itx',t:`Verificar interações entre ${juntaE(ids.map(btNome))}`,s:`Abre o verificador com os ${ids.length} fármacos`,acao:'itx:'+ids.join(',')};
  const cmp=ids.every(btCatalogo)&&ids.length<=4?{k:'cmp',t:`Comparar ${juntaE(ids.map(btNome))}`,s:'Dose, meia-vida, efeitos e populações lado a lado',acao:'cmp:'+ids.join(',')}:null;
  if(ids.length>2) return [tem('comparar')?cmp:itx,tem('comparar')?itx:cmp].filter(Boolean);
  const [a,b]=ids, T=btCatalogo(a)&&btCatalogo(b)?eqTabela(a,b):null, aba=btCatalogo(a)&&btCatalogo(b)?trAba(a,b):null;
  let eq=null; if(T){ const x=T.itens.find(i=>i.id===a), y=T.itens.find(i=>i.id===b), d=dose||x.dose, v=eqArredonda(d*y.dose/x.dose);
    eq={k:'eq',t:`Equivalência de doses: ${btNome(a)} para ${lc(btNome(b))}`,s:`${d.toLocaleString('pt-BR')} ${T.unidade} equivalem a cerca de ${v.toLocaleString('pt-BR')} ${T.unidade} (aproximação)`,href:`#equivalencias?de=${a}&para=${b}&dose=${d}`}; }
  const tr=aba?{k:'tr',t:`Trocar ${lc(btNome(a))} por ${lc(btNome(b))}`,s:'Esquema de troca passo a passo',href:`#trocas?de=${a}&para=${b}`}:null;
  const sep=M.seps[1], seta=/→|->|=>|>/.test(q);
  if(tem('equivalencia')||(dose&&eq)) return [eq,tr,itx].filter(Boolean);
  if(tem('comparar')||['vs','versus','x','ou'].includes(sep)) return [cmp,itx,tr||eq].filter(Boolean);
  if(troca||seta||['para','pra','pro','por','pelo','pela'].includes(sep)) return [tr,eq,itx].filter(Boolean);
  return [itx,cmp].filter(Boolean);
}

/* trechos da ficha: cada um com a seção onde está, o rótulo e o texto */
const BT_CACHE=new Map();
function btTrechos(f){
  if(BT_CACHE.has(f.id)) return BT_CACHE.get(f.id);
  const o=[], pr=f.prescricao||{}, ea=f.efeitos_adversos||{}, fk=f.farmacocinetica||{}, su=f.suspensao||{}, od=f.superdosagem||{}, pt=f.pratica||{}, fd=f.farmacodinamica||{};
  const ad=(sec,rot,x,extra)=>{ if(x) o.push({sec,rot,x:String(x).replace(/\*\*/g,''),chave:extra||''}); };
  arr(f.indicacoes).forEach(u=>ad('indicacoes','Indicação',u.condicao+(u.dose?': '+u.dose:''),u.grupo));
  arr(pr.monitoramento).forEach(x=>ad('prescricao','Monitoramento',x));
  arr(ea.manejo).forEach(m=>ad('adversos','Manejo',m.efeito+': '+m.conduta));
  arr(ea.conduta_imediata).forEach(x=>ad('adversos','Conduta imediata',x));
  arr(f.contraindicacoes).forEach(x=>ad('populacoes','Contraindicação',x));
  arr(f.precaucoes).forEach(x=>ad('populacoes','Precaução',x));
  arr(f.interacoes).forEach(i=>ad('interacoes','Interação '+(i.gravidade||''),i.com+': '+(i.efeito||'')));
  [['raros_graves','Efeito raro ou grave'],['muito_comuns','Efeito muito comum'],['comuns','Efeito comum']].forEach(([k,r])=>arr(ea[k]).forEach(x=>ad('adversos',r,x)));
  [['titulacao','Titulação'],['horario','Horário'],['latencia','Tempo até o efeito'],['duracao','Duração']].forEach(([k,r])=>ad('prescricao',r,pr[k]));
  Object.entries(f.populacoes||{}).forEach(([k,p])=>ad('populacoes',(POPS.find(z=>z[0]===k)||[])[1]||k,typeof p==='string'?p:(p||{}).texto));
  [['risco','Risco de descontinuação'],['sintomas','Sintomas de descontinuação'],['reducao','Esquema de redução'],['troca','Trocas']].forEach(([k,r])=>ad('suspensao',r,su[k]));
  [['toxicidade','Toxicidade'],['quadro','Superdosagem'],['conduta','Conduta na superdosagem']].forEach(([k,r])=>ad('superdosagem',r,od[k]));
  arr(pt.perolas).forEach(x=>ad('pratica','Pérola clínica',x)); arr(pt.erros).forEach(x=>ad('pratica','Erro comum',x));
  [['meia_vida','Meia-vida'],['nivel_serico','Nível sérico'],['biodisponibilidade','Biodisponibilidade'],['alimentos','Efeito da alimentação'],['pico','Pico plasmático'],['ligacao_proteica','Ligação a proteínas'],['metabolismo','Metabolismo'],['metabolitos_ativos','Metabólitos ativos'],['excrecao','Excreção'],['equilibrio','Estado de equilíbrio']].forEach(([k,r])=>ad('farmacocinetica',r,fk[k]));
  ad('mecanismo','Mecanismo de ação',fd.resumo);
  o.forEach((t,i)=>{ t.i=i; t.p=BQ.pad(t.rot+' '+t.x+' '+t.chave); });
  BT_CACHE.set(f.id,o); return o;
}
const btAlvo=t=>'t.'+norm(t).replace(/[^a-z0-9]+/g,'').slice(0,42);
function btAcha(f,termos,n){
  const l=[]; btTrechos(f).forEach(t=>{ let v=0; for(const g of termos){ const lit=BQ.nivelG(t.p,{...g,int:g.exato===false?g.int:[]},true); if(lit>=0){ v+=lit; continue; } if(g.exato!==false&&BQ.nivelG(t.p,g,true)>=0){ v+=3; continue; } return; } l.push({t,v}); });
  l.sort((a,b)=>a.v-b.v||a.t.i-b.t.i);
  const vistas=new Set(); return l.filter(({t})=>{ if(vistas.has(t.sec)) return false; vistas.add(t.sec); return true; }).slice(0,n)
    .map(({t})=>({t:`${f.nome} · ${t.rot}`,sub:t.x.length>150?t.x.slice(0,150).replace(/\s+\S*$/,'')+'…':t.x,href:`#ficha-${f.id}~${t.sec}~${btAlvo(t.x)}`}));
}

/* resultados finais */
let BT_ULT=null;
function buscaPlano(q){
  if(BT_ULT&&BT_ULT.q===q) return BT_ULT;
  const A=BQ.analisa(q), M=btMencoes(q,A), cat=M.ids.filter(btCatalogo);
  const nucleo=A.grupos.filter(g=>!g.mod), mods=A.grupos.filter(g=>g.sec||g.pop);
  const termos=nucleo.filter(g=>!M.usadas.has(g.w)&&!g.w.split(' ').some(w=>M.usadas.has(w))&&g.w.length>=3);
  let R=BQ.farmacos(q);
  if(M.ids.length>=2) R={A,res:cat.map((id,i)=>({f:byId[id],v:i,score:1000-i,why:null,nome:true,campo:0,nivel:0}))};
  /* um fármaco citado mais outra palavra ("lítio renal"): ficam só as fichas com esse nome */
  else if(cat.length===1&&A.grupos.length>1) R={...R,res:R.res.filter(r=>r.f.id===cat[0]||r.campo<=1)};
  /* seção pedida por palavra (renal, dose, desmame) e trecho com os outros termos */
  const secs=[];
  if(nucleo.length&&M.ids.length<2){
    const nm=R.res.filter(r=>r.nome); const base=(cat.length?cat.map(id=>byId[id]):(nm.length?nm:R.res).slice(0,6).map(r=>r.f));
    if(cat.length===1&&termos.length) secs.push(...btAcha(byId[cat[0]],termos,3));
    base.forEach(f=>mods.forEach(g=>{ const s=bgSecao(f,g.sec,g.pop); if(s) secs.push(s); }));
    if(secs.length&&cat.length===1&&!R.res.length) R={A,res:[{f:byId[cat[0]],v:0,score:1000,why:null,nome:true,campo:0,nivel:0}]};
  }
  /* demais resultados */
  const O=M.ids.length>=2?{}:BQ.outros(q);
  const comecoDeNome=A.grupos.length===1&&R.res.some(r=>r.campo<=1&&r.nivel<=1)&&!(O.cond||[]).some(x=>x.campo===0);
  if(comecoDeNome) Object.keys(O).forEach(k=>{ O[k]=O[k].filter(x=>x.campo===0||x.nivel===0); if(!O[k].length) delete O[k]; });
  /* começo do nome de um fármaco (e não de uma condição): sai quem casou só por outro campo */
  if(comecoDeNome) R={...R,res:R.res.filter(r=>r.campo<=2)};
  const total=R.res.length+BT_TIPOS.reduce((s,k)=>s+(O[k]||[]).length,0);
  return BT_ULT={q,A,M,R,O,secs,topo:btTarefas(q,A,M),total};
}
const BT_TIPOS=['fer','cond','psi','tec','iv','esc','pe','mat'];
/* abre um atalho: verificador ou comparação já preenchidos */
function buscaAcao(acao){
  const [k,l]=[acao.slice(0,acao.indexOf(':')),acao.slice(acao.indexOf(':')+1).split(',')];
  if(k==='cmp'){ S.cmp=l.filter(id=>byId[id]).slice(0,4); saveSets(); counters(); if(location.hash==='#comparar') render(); else location.hash='comparar'; return; }
  S.itx=l.filter(id=>byAny[id]); itxF={g:new Set(),canal:new Set(),par:null}; saveSets(); counters(); if(location.hash==='#interacoes') render(); else location.hash='interacoes';
}

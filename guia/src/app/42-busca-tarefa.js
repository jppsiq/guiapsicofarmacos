
/* ---------- BUSCA PELA TAREFA ----------
   buscaPlano(q) é a única fonte da lista de sugestões e da página de resultados, para as contagens baterem.
   1. mencoes: fármacos citados pelo nome, na ordem em que foram escritos ("haloperidol decanoato" é um só);
   2. topo: a tarefa pedida, com a resposta (44-busca-respostas.js). "A para B" abre troca ou equivalência; "A com B", interações; "A vs B", comparação;
   3. secs: seção ou trecho da ficha ("clozapina neutrófilos" leva ao monitoramento);
   4. docs: condições, técnicas, materiais e ferramentas, sem os que casam só por parte de um sinônimo
      quando a palavra já é o começo do nome de um fármaco. */
const BT_SEPARA=new Set(['para','pra','pro','por','pelo','pela','vs','versus','x','ou','e','com']);
const BT_FORMA=new Set('decanoato enantato acetato palmitato pamoato depot deposito lp retard injetavel lai'.split(' '));
const BT_TROCA=new Set(['troca','trocar','trocando','substituir','substituicao','switch','mudar','mudanca','migrar']);
/* corta no fim de uma palavra */
const btCorta=(t,n)=>{ t=String(t||''); return t.length>n?t.slice(0,n).replace(/[\s,;:(]+\S*$/,'')+'…':t; };
const btCatalogo=id=>!!byId[id];
let BT_CW=null; const BT_CONDW=()=>BT_CW||(BT_CW=new Set(Object.keys(COND).flatMap(g=>BQ.tok(g))));
/* fármacos que uma palavra pode nomear. Ser estrito aqui evita responder sobre outro remédio:
   - palavra inteira do nome, do nome comercial ou de um sinônimo;
   - começo do nome (5 letras ou mais), se a palavra não for de uso corrente nas fichas ("longa" não é Longactil);
   - erro de digitação: mesma inicial e 1 letra de diferença (2 a partir de 9 letras), nunca o nome de um fármaco que o guia não tem;
   - fármaco clínico ou procedimento: sigla, nome completo ou primeira palavra do nome. */
const BT_GERAL=new Set('sodio goma gota gotas manipulado manipulada manipulados manipuladas formula generico genericos liberacao liberado liberada prolongada mensal trimestral semanal semestral anti inibidor inibidores inibidoras agonista agonistas antagonista antagonistas suco sucos relaxante bomba erva alfa beta direto direta total sono fase outro outra outros outras vitamina complexo solucao adesivo pastilha oral uso retirado retirados registrado registro registros suplemento dragea drageas procedimento procedimentos seguranca localizacao azul acetil associado associada'.split(' '));
let BT_TX=null; const btCorrente=w=>{ if(!BT_TX) BT_TX=BQ.pad(F.map(f=>JSON.stringify([f.indicacoes,f.prescricao,f.efeitos_adversos,f.precaucoes,f.populacoes,f.suspensao,f.pratica,f.farmacocinetica,f.farmacodinamica])).join(' ')); return BT_TX.includes(' '+w+' '); };
let BT_CL=null; const btClinicos=()=>BT_CL||(BT_CL=CLIN.map(c=>{ const T=[c.nome].concat(arr(c.sinonimos)), s=new Set(); T.forEach(t=>{ const k=BQ.tok(t); if(k.length===1||!c.procedimento) s.add(k[0]); (String(t).match(/\b[A-Z][A-Za-z]*[A-Z]\b/g)||[]).forEach(x=>s.add(norm(x))); String(t).split(/[,/()]| e | ou /).forEach(x=>{ const y=BQ.tok(x); if(y.length===1) s.add(y[0]); }); }); return {id:c.id,s}; }));
function btCandidatos(w,A){
  if(BT_GERAL.has(w)) return [];
  const g=A.grupos.find(x=>x.w===w)||{w,alts:[w],int:[]}, pl=w.replace(/s$/,'');
  const inteiro=a=>BQ.FD.filter(d=>BQ.nivel(d.txt[0]+d.txt[1]+d.txt[2],a)===0).map(d=>d.f.id);
  const ex=inteiro(w); if(ex.length) return ex;
  if(g.exato===false&&w.length>=5&&!BQ.foraDoGuia.has(w)&&!btCorrente(w)){ const c=(g.int||[]).filter(a=>!a.includes(' ')&&!BT_GERAL.has(a)&&a[0]===w[0]&&BQ.dist(w,a,2)<=(w.length>=9?2:1)), nomes=a=>BQ.FD.filter(d=>(d.txt[0]+d.txt[1]).includes(' '+a+' ')).map(d=>d.f.id); const l=[...new Set(c.flatMap(nomes))]; if(l.length) return l; }
  if(w.length>=5&&!(g.int||[]).length&&!BQ.foraDoGuia.has(w)&&!btCorrente(w)){ const ini=BQ.FD.filter(d=>BQ.nivel(d.txt[0]+d.txt[1],w)===1).map(d=>d.f.id); if(ini.length) return ini; }
  if(w.length>=3&&!BT_CONDW().has(w)){ const c=btClinicos().filter(c=>c.s.has(w)||(pl.length>3&&c.s.has(pl))).map(c=>c.id); if(c.length) return c; }
  return [];
}
/* entre os candidatos: o de nome igual à palavra, sem forma de depósito, e o mais usado */
function btEscolhe(ids,forma){
  const nota=id=>{ const d=BQ.FD.find(x=>x.f.id===id); if(!d) return 500; const temForma=BQ.tok(d.f.nome).some(t=>BT_FORMA.has(t))||arr(d.f.marcadores).includes('lai'); return (temForma!==!!forma?1000:0)+BQ.freq(d.f); };
  return ids.slice().sort((a,b)=>nota(a)-nota(b))[0];
}
function btMencoes(marcado,A,doses){
  const out=[]; let atual=null, solta=null, usadas=new Set(), seps=[], sep=null, espera=null, ult=null;
  const fecha=()=>{ if(!atual) return; const id=btEscolhe(atual.ids,atual.forma), i=out.findIndex(m=>m.id===id); if(i<0){ out.push({id,d:atual.d}); seps.push(atual.sep); } else if(!out[i].d) out[i].d=atual.d; ult=out[i<0?out.length-1:i]; atual=null; };
  const ws=BQ.tok(marcado);
  ws.forEach((w,k)=>{
    if(/^qqd\d+$/.test(w)){ const d=doses[+w.slice(3)]; if(atual&&!atual.d) atual.d=d; else if(!atual&&ult&&!ult.d&&!sep&&!d.semUn) ult.d=d;
      /* segunda dose do mesmo fármaco ("0,5 mg de manhã e 2 mg à noite"): soma do dia, dita na resposta */
      else if((atual||(ult&&(sep===null||sep==='e')))&&!ws.slice(k+1).some(x=>btCandidatos(x,A).length)&&!d.semUn&&!d.gotas){ const alvo=atual||ult, p=alvo.d; if(p&&!p.gotas&&!p.semUn){ const l=x=>x.partes||Array(x.vezes||1).fill(x.v); alvo.d={v:l(p).concat(l(d)).reduce((a,b)=>a+b,0),partes:l(p).concat(l(d))}; } } else if(!d.semUn) espera=d; return; }
    if(BT_SEPARA.has(w)){ fecha(); sep=w; return; }
    if(BT_FORMA.has(w)){ usadas.add(w); if(atual){ const c=btCandidatos(w,A).filter(id=>atual.ids.includes(id)); if(c.length) atual.ids=c; atual.forma=true; } else solta=w; return; }
    if(w.length<3||/^\d/.test(w)) return;
    let c=btCandidatos(w,A);
    /* segundo nome ainda pela metade, no fim da frase: vale quando só um fármaco cabe */
    if(!c.length&&k===ws.length-1&&(atual||out.length)){ const ja=(atual?atual.ids:[]).concat(out.map(m=>m.id)), ini=BQ.FD.filter(d=>BQ.nivel(d.txt[0],w)===1&&!ja.includes(d.f.id)).map(d=>d.f.id), mesma=ini.filter(id=>ja.some(x=>eqTabela(x,id))); if(mesma.length===1) c=mesma; else if(w.length>=4&&ini.length===1) c=ini; }
    if(!c.length) return; usadas.add(w);
    const comum=atual?atual.ids.filter(id=>c.includes(id)):[];
    if(comum.length){ atual.ids=comum; return; }
    fecha(); atual={ids:c,forma:!!solta,sep,d:espera}; sep=null; espera=null;
    if(solta){ const d=btCandidatos(solta,A).filter(id=>c.includes(id)); if(d.length) atual.ids=d; solta=null; }
  });
  fecha();
  return {ids:out.map(m=>m.id),seps,usadas,fim:ws.length&&BT_SEPARA.has(ws[ws.length-1])?sep:null,bruta:out.map(m=>m.d||null),dose:out.map(m=>m.d&&!(m.id==='litio'&&m.d.semUn&&m.d.v<3)?brDose(m.d,m.id):null)};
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

/* tarefas sugeridas no topo, já com a resposta. A ordem segue o que foi escrito: "para" pede troca ou equivalência; "vs", comparação;
   "com", interação. Sem palavra de ligação, dois fármacos da mesma tabela mostram antes a equivalência. Associação contraindicada
   vem sempre primeiro, exceto quando se pediu a troca. */
function btTarefas(q,A,M){
  const ids=M.ids, ws=BQ.tok(q), out=[]; if(!ids.length) return out;
  const tem=t=>A.grupos.some(g=>g.tarefa===t), troca=ws.some(w=>BT_TROCA.has(w)), dir=['para','pra','pro','por','pelo','pela'];
  if(ids.length===1){
    const id=ids[0], d=M.dose[0]; if(!btCatalogo(id)) return out;
    if(tem('equivalencia')||d||(dir.includes(M.fim)&&!trAba(id))){ const e=brEquivTodas(id,d); if(e) out.push(e); }
    if((troca||dir.includes(M.fim))&&trAba(id)) out.push({k:'tr',t:`Guia de trocas a partir de ${lc(btNome(id))}`,s:'Escolha o destino para ver o esquema',href:`#trocas?de=${id}`});
    if(tem('comparar')||['vs','versus','x'].includes(M.fim)) out.push({k:'cmp',t:`Comparar ${lc(btNome(id))} com outros fármacos`,s:'Abre a comparação com este fármaco',acao:'cmp:'+id});
    return out;
  }
  const itx=brInter(ids), cmp=brCompara(ids), l=x=>x.filter(Boolean).slice(0,4);
  if(ids.length>2){ const so=brSoma(ids,M.dose); return l(tem('comparar')?[cmp,itx,so]:[so,itx,cmp]); }
  const [a,b]=ids, ok=btCatalogo(a)&&btCatalogo(b), sep=M.seps[1], para=dir.includes(sep)||/→|->|=>|>/.test(q)||troca, assoc=['com','e'].includes(sep)||/[a-z)]\s*\+\s*[a-z]/i.test(q)||A.grupos.some(g=>g.sec==='interacoes'), temDose=!!(M.dose[0]||M.dose[1]);
  const eq=ok?brEquivPar(a,b,M.dose[0],M.dose[1],!para):null, tr=ok?brTroca(a,b):null;
  if(tem('equivalencia')||(para&&(temDose&&eq))) return l([eq,tr,itx]);
  if(para) return l([tr,eq,itx]);
  if(itx.g==='contraindicada') return l([itx,eq,tr,cmp]);
  if(tem('comparar')||['vs','versus','x','ou'].includes(sep)) return l([cmp,eq,itx,tr]);
  if(assoc&&!temDose) return l([itx,eq,cmp,tr]);
  return l([eq,itx,tr,cmp]);
}

/* trechos da ficha: cada um com a seção onde está, o rótulo e o texto */
const BT_CACHE=new Map();
function btTrechos(f){
  if(BT_CACHE.has(f.id)) return BT_CACHE.get(f.id);
  const o=[], pr=f.prescricao||{}, ea=f.efeitos_adversos||{}, fk=f.farmacocinetica||{}, su=f.suspensao||{}, od=f.superdosagem||{}, pt=f.pratica||{}, fd=f.farmacodinamica||{};
  const ad=(sec,rot,x,extra)=>{ if(x) o.push({sec,rot,x:String(x).replace(/\*\*/g,''),chave:extra||''}); };
  arr(f.indicacoes).forEach(u=>{ ad('indicacoes','Indicação',u.condicao+(u.dose?': '+u.dose:''),u.grupo); if(u.papel) o[o.length-1].antes=PAPEL_T[u.papel]+': '; });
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
  const l=[]; btTrechos(f).forEach(t=>{ let v=0; for(const g of termos){ const lit=BQ.nivelG(t.p,{...g,int:g.exato===false?g.int:[]},true); if(lit>=0){ v+=lit; continue; } if(g.exato!==false&&BQ.nivelG(t.p,g,true)>=0){ v+=3; continue; } return; } const rot=BQ.pad(t.rot); l.push({t,v:v-(termos.every(g=>BQ.nivelG(rot,g,true)===0)?20:0)}); });
  l.sort((a,b)=>a.v-b.v||a.t.i-b.t.i);
  const vistas=new Set(); return l.filter(({t})=>{ if(vistas.has(t.sec)) return false; vistas.add(t.sec); return true; }).slice(0,n)
    .map(({t})=>({t:`${f.nome} · ${t.rot}`,sub:(t.antes||'')+(t.x.length>150?t.x.slice(0,150).replace(/\s+\S*$/,'')+'…':t.x),href:`#ficha-${f.id}~${t.sec}~${btAlvo(t.x)}`}));
}

/* resultados finais. Se nada tem todas as palavras, sai uma por vez, da última para a primeira, e a lista diz qual ficou de fora */
let BT_ULT=new Map();
function buscaPlano(q){
  if(BT_ULT.has(q)) return BT_ULT.get(q);
  let P=btPlano(q); const tem=x=>x.total||x.topo.length||x.secs.length;
  if(!tem(P)){ const ws=q.trim().split(/\s+/), n=ws.length; if(n>1&&n<=9){
    const nome=new Set(P.M.usadas), livre=i=>!BQ.tok(ws[i]).some(w=>nome.has(w)); /* o nome do fármaco é o último a sair */
    const sem=k=>{ const rest=ws.filter((_,i)=>!k.includes(i)).join(' '); if(!brConteudo(brPrepara(rest).texto).some(w=>/[a-z]/.test(w)&&!/^(mg|mcg|ml|g)$/.test(w))) return null; const x=btPlano(rest); return tem(x)?{...x,fora:k.map(i=>ws[i])}:null; }; let r=null;
    for(const f of [true,false]){ for(let i=n-1;i>=0&&!r;i--) if(livre(i)===f&&BQ.tok(ws[i]).join('').length>2) r=sem([i]);
      for(let i=n-1;i>0&&!r&&n>2;i--) for(let j=i-1;j>=0&&!r;j--) if((livre(i)&&livre(j))===f) r=sem([j,i]); }
    if(r) P=r; } }
  if(BT_ULT.size>60) BT_ULT.clear(); BT_ULT.set(q,P); return P;
}
function btPlano(q){
  const pr=brPrepara(q), temTx=brConteudo(pr.texto).length, qx=temTx?BQ.tok(pr.texto).filter(w=>!BR_ENCHE.has(w)).join(' ')||pr.texto:q;
  const A=BQ.analisa(qx), M=btMencoes(temTx?pr.marcado:q,A,pr.doses), cat=M.ids.filter(btCatalogo);
  const X=M.ids.length?null:brFiltro(qx,A), RF=X?brFiltroResposta(X):null;
  const assocX=['com','e'].includes(M.seps[0])||M.fim==='com'||/\b(com|e)\b|\+/.test(pr.texto)||A.grupos.some(g=>g.sec==='interacoes'), cx=M.ids.length===1&&assocX?BR_CLASSES.find(x=>x[0].test(' '+pr.texto+' ')):null, ci=cx?brClasseInter(cx[1],M.ids[0]):null, XI=ci?[ci]:null;
  const nucleo=A.grupos.filter(g=>!g.mod), mods=A.grupos.filter(g=>g.sec||g.pop);
  const termos=nucleo.filter(g=>!M.usadas.has(g.w)&&!g.w.split(' ').some(w=>M.usadas.has(w))&&g.w.length>=3&&!BT_SEPARA.has(g.w));
  let R=BQ.farmacos(qx); const daFicha=(id,i)=>({f:byId[id],v:i,score:1000-i,why:null,nome:true,campo:0,nivel:0});
  if(M.ids.length>=2) R={A,res:cat.map(daFicha)};
  /* um fármaco citado mais outra palavra ("lítio renal"): ficam só as fichas com esse nome */
  else if(cat.length===1&&(A.grupos.length>1||M.fim)) R={...R,res:R.res.filter(r=>r.f.id===cat[0]||r.campo<=1)};
  if(RF&&RF.res) R={A,res:RF.res};
  /* seção pedida por palavra (renal, dose, desmame), trecho com os outros termos e nível de um efeito */
  let dosar=null; const secs=[], por=s=>{ if(s&&!secs.some(x=>x.href===s.href&&x.t===s.t)) secs.push(s); };
  if(cat.length===1&&M.ids.length===1){ const f=byId[cat[0]], d=M.dose[0], b=M.bruta[0];
    if(b&&!d&&f.id==='litio'){ const t=btTrechos(f).find(x=>x.rot==='Nível sérico'); if(t) por({t:`${f.nome} · Nível sérico`,sub:t.x,href:`#ficha-${f.id}~${t.sec}~${btAlvo(t.x)}`}); }
    else if(d){ const s=bgSecao(f,'dose'), mx=brMaxima(f), gt=/\bgotas?\b/.test(pr.texto)?brGota(f):null; if(gt) por({t:`${f.nome} · ${brPt(d.mg)} mg são ${brPt(Math.round(d.mg/gt*10)/10)} gotas`,sub:`1 gota = ${brPt(gt)} mg, pela apresentação em gotas da ficha.`,href:`#ficha-${f.id}~identificacao`}); if(s) dosar=({...s,sub:(mx!=null&&d.mg>mx?`${d.tx} passa da maior dose citada na ficha. `:'')+(d.nota?d.nota+' ':'')+s.sub}); } }
  const doseAntes=!!dosar;
  if(!(RF&&RF.res)&&(nucleo.length||cat.length)&&(M.ids.length<2||termos.length||mods.length)){
    const nm=R.res.filter(r=>r.nome); const base=(cat.length?cat.slice(0,4).map(id=>byId[id]):(nm.length?nm:R.res).slice(0,6).map(r=>r.f));
    if(cat.length&&termos.length){ const tx=termos.map(g=>g.alts.concat(g.int).join(' ')).join(' '); cat.slice(0,4).forEach(id=>{ if(termos.length===1) por(brPerfil(byId[id],tx)); btAcha(byId[id],termos,M.ids.length>1?1:3).forEach(por); }); }
    if(M.ids.length<2||!mods.every(g=>g.sec==='interacoes'||g.sec==='suspensao')) base.forEach(f=>mods.forEach(g=>por(bgSecao(f,g.sec,g.pop))));
    if(secs.length&&cat.length===1&&!R.res.length) R={A,res:[daFicha(cat[0],0)]};
  }
  const pedidas=secs.length; if(doseAntes) por(dosar);
  /* demais resultados */
  const O=M.ids.length>=2?{}:BQ.outros(X&&X.cond?X.cond:qx);
  const comecoDeNome=A.grupos.length===1&&R.res.some(r=>r.campo<=1&&r.nivel<=1)&&!(O.cond||[]).some(x=>x.campo===0);
  if(comecoDeNome) Object.keys(O).forEach(k=>{ O[k]=O[k].filter(x=>x.campo===0||x.nivel===0); if(!O[k].length) delete O[k]; });
  /* começo do nome de um fármaco (e não de uma condição): sai quem casou só por outro campo */
  if(comecoDeNome) R={...R,res:R.res.filter(r=>r.campo<=2)};
  const topo=RF?RF.topo:XI||btTarefas(/\+/.test(q)?q:qx,A,M);
  if(O.fer&&topo.some(x=>x.k==='eq')){ O.fer=O.fer.filter(x=>x.d.href!=='#equivalencias'); if(!O.fer.length) delete O.fer; }
  const total=R.res.length+BT_TIPOS.reduce((s,k)=>s+(O[k]||[]).length,0);
  return {q,qx,A,M,R,O,secs,filtro:!!(RF&&RF.res),topo,
    /* "meia-vida diazepam clonazepam": os trechos pedidos vêm antes das ferramentas */
    secsAntes:M.ids.length===1&&doseAntes?pedidas>0&&!A.grupos.some(g=>g.tarefa==='equivalencia'):M.ids.length>=2&&secs.length>0&&!M.dose.some(Boolean)&&!['vs','versus','para','por'].includes(M.seps[1]),total};
}
const BT_TIPOS=['fer','cond','psi','tec','iv','esc','pe','mat'];
/* abre um atalho: verificador ou comparação já preenchidos */
function buscaAcao(acao){
  const [k,l]=[acao.slice(0,acao.indexOf(':')),acao.slice(acao.indexOf(':')+1).split(',')];
  if(k==='cmp'){ S.cmp=l.filter(id=>byId[id]).slice(0,4); saveSets(); counters(); if(location.hash==='#comparar') render(); else location.hash='comparar'; return; }
  S.itx=l.filter(id=>byAny[id]); itxF={g:new Set(),canal:new Set(),par:null}; saveSets(); counters(); if(location.hash==='#interacoes') render(); else location.hash='interacoes';
}

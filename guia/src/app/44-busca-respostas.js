/* ---------- BUSCA: O QUE FOI ESCRITO E A RESPOSTA NA PRÓPRIA SUGESTÃO ----------
   brPrepara(q) separa a frase em texto e doses: "clonazepam 2mg 2x ao dia" vira clonazepam + 4 mg por dia.
   Depois, cada resposta sai dos dados e das regras que o guia já usa: tabela de equivalência, motor de interações,
   guia de trocas, perfil de efeitos e populações das fichas. Nada aqui guarda conteúdo clínico próprio. */
const BR_NUM='((?:[1-9]\\d{0,2}(?:\\.\\d{3})+)|\\d+(?:[.,]\\d+)?)';
const brValor=t=>/^[1-9]\d{0,2}(\.\d{3})+$/.test(t)?parseFloat(t.replace(/\./g,'')):parseFloat(t.replace(',','.'));
const BR_VEZES={uma:1,duas:2,tres:3,quatro:4};
/* palavras de pergunta, que não descrevem o assunto */
const BR_ENCHE=new Set('posso pode podem poderia devo deve tomar dar fazer existe tem ha melhor melhores qual quais quanto quanta quantos quantas remedio remedios medicamento medicamentos medicacao medicacoes farmaco farmacos paciente pacientes junto juntos juntas seguro segura usar usado usada usados indicado indicada indicados tratar tratamento tratamentos causa causam causar causem'.split(' '));
const BR_LINHA=/\b(primeira linha|1a? linha|primeira escolha|1a? escolha)\b/;
const BR_NEG=/\b(sem|nao|menos|pouco|pouca|poucos|poucas|evitar|baixo|baixa|menor)\b/;
const BR_PSI=/\b(psicoterapias?|psicoterapicos?|terapias?)\b/, BR_IV=/\b(intervencao|intervencoes|neuromodulacao)\b/;
const brSiglas=()=>(D.busca||{}).siglas||{};
function brPrepara(q){
  const doses=[]; const S=brSiglas();
  const poe=d=>` qqd${doses.push(d)-1} `;
  let s=' '+norm(q).replace(/[µμ]/g,'u').split(/(\s+|\/(?=[a-z]{3}))/).map(w=>S[w]?norm(S[w]):w).join('')+' ';
  /* "0,5-0-2 mg": tomadas do dia, somadas */
  s=s.replace(new RegExp(`(^| )${BR_NUM} ?[-+] ?${BR_NUM} ?[-+] ?${BR_NUM}(?: ?[-+] ?${BR_NUM})? ?mg(?![a-z])`,'g'),(m,a,...r)=>{ const l=r.slice(0,4).filter(x=>typeof x==='string').map(brValor), v=l.reduce((x,y)=>x+y,0); return v>0?a+poe({v,partes:l}):m; });
  s=s.replace(new RegExp(`(^|[^\\w.,])${BR_NUM}\\s*(mg|miligramas?|mcg|ug|g|gramas?|gotas?|gts)(?![a-z])(?!\\s*\\/\\s*(?:kg|ml|l)\\b)`,'g'),(m,a,n,u)=>{ const v=brValor(n); if(!(v>0)) return m;
    return a+poe(/^g(ota|ts)/.test(u)?{gotas:v}:{v:/^m(g|il)/.test(u)?v:/^(mcg|ug)/.test(u)?v/1000:v*1000}); });
  /* vezes por dia, só depois de uma dose */
  const vezes=(re,f)=>{ s=s.replace(new RegExp('(qqd(\\d+)) *,? *(?:de +)?'+re,'g'),(m,t,i,...r)=>{ const n=f(r); if(!(n>0&&n<=12)) return m; doses[+i].vezes=n; return t+' '; }); };
  const NDIA='(?: *(?:ao|por|\\/) *d(?:ia)?)?(?![a-z])';
  vezes('(\\d)(?: *cp| *comprimidos?)? *[-+] *(\\d) *[-+] *(\\d)(?: *[-+] *(\\d))?(?!\\d)',r=>r.slice(0,4).reduce((a,x)=>a+(typeof x==='string'&&/^\d$/.test(x)?+x:0),0));
  vezes('(\\d+) *\\/ *\\d+ *(?:h|hs|horas)?(?![a-z])',r=>[4,6,8,12,24].includes(+r[0])?24/+r[0]:0);
  vezes('a cada (\\d+) *(?:h|hs|horas)(?![a-z])',r=>[4,6,8,12,24].includes(+r[0])?24/+r[0]:0);
  vezes('(\\d+) *x'+NDIA,r=>+r[0]);
  vezes('(\\d+|uma|duas|tres|quatro) *vez(?:es)?'+NDIA,r=>BR_VEZES[r[0]]||+r[0]);
  s=s.replace(/(qqd(\d+)) *(?:ao dia|por dia|\/ *dia|\/ *d(?![a-z])|dia(?:ri[oa]s?)?(?![a-z]))/g,(m,t,i)=>{ doses[+i].dia=true; return t+' '; })
     .replace(/(qqd\d+) *(?:a noite|de noite|pela manha|de manha|cedo|noite|manha)(?![a-z])/g,'$1 ');
  /* número sem unidade logo depois do nome: a unidade só é suposta se o fármaco tiver dose em mg (btMencoes decide) */
  s=s.replace(new RegExp(`([a-z]{3,}) +${BR_NUM}(?= )(?! *(?:x|mg|mcg|ug|g(?![a-z])|vez|sem|dias?|anos?|mes|h(?![a-z])|horas|%|linha|meq))`,'g'),(m,a,n)=>{ const v=brValor(n); return v>0?`${a}${poe({v,semUn:true,bruto:n})}`:m; });
  const marcado=s.replace(/\s+/g,' ').trim();
  const texto=marcado.replace(/qqd(\d+)/g,(m,i)=>doses[+i].semUn?doses[+i].bruto:' ').replace(/\s+/g,' ').trim();
  return {marcado,texto,doses};
}
const brPt=v=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:3});
/* mg por gota, quando a ficha informa um só valor */
function brGota(f){ const v=[...new Set(arr(f&&f.apresentacoes).flatMap(a=>arr(a.doses)).map(t=>(String(t).match(/1 gota\s*[=≈]\s*([\d.,]+)\s*mg/)||[])[1]).filter(Boolean).map(brValor))]; return v.length===1?v[0]:null; }
/* dose escrita junto de um fármaco: {mg por tomada, total por dia, texto} */
function brDose(d,id){
  if(!d) return null; let mg=d.v, tx;
  if(d.gotas){ const g=brGota(byId[id]); if(!g) return null; mg=Math.round(d.gotas*g*1000)/1000; tx=`${brPt(d.gotas)} ${d.gotas===1?'gota':'gotas'} (${brPt(mg)} mg)`; }
  if(!(mg>0)) return null; const n=d.vezes||1, tot=Math.round(mg*n*1000)/1000;
  if(d.partes) return {mg:tot,dia:true,tx:`${brPt(tot)} mg/dia`,nota:`${d.partes.map(brPt).join(' + ')} mg somam ${brPt(tot)} mg por dia.`};
  if(n>1) return {mg:tot,dia:true,tx:`${brPt(tot)} mg/dia`,nota:`${tx||brPt(mg)+' mg'}${/mg/.test(tx||' mg')?'':' mg'}, ${n} vezes ao dia, somam ${brPt(tot)} mg por dia.`};
  return {mg,dia:!!d.dia,tx:tx||`${brPt(mg)} mg`,nota:''};
}
/* maior dose citada no campo "dose máxima" da ficha, em mg; nulo quando a unidade é outra (por peso, semana ou aplicação) */
function brMaxima(f){
  const t=String(((f||{}).prescricao||{}).dose_maxima||''); if(!t||/\/kg|seman|aplica|mensa|trimestr|ciclo|sess[aã]o|µg|litemia|individual|por hora/i.test(t)) return null;
  const v=[...t.matchAll(new RegExp(BR_NUM+'(?:\\s*a\\s*'+BR_NUM+')?\\s*(mg|g)\\b','g'))].map(m=>brValor(m[2]||m[1])*(m[3]==='g'?1000:1)); return v.length?Math.max(...v):null;
}

/* ---------- equivalências ---------- */
const eqTexto=(v,T)=>`${brPt(v)} ${T.unidade}`;
/* equivalentes de uma dose em toda a tabela: subclasse do fármaco primeiro, depois os mais usados; fora do mercado no fim */
function eqLinhas(T,id,dose){
  const x=T.itens.find(i=>i.id===id), o=byId[id]; if(!x) return [];
  const peso=f=>(f.comercializacao==='nao_comercializado'?1e5:0)+(subBase(f)===subBase(o)?0:1e4)+BQ.freq(f);
  return T.itens.filter(i=>i.id!==id&&byId[i.id]).map(i=>{ const v=eqArredonda(dose*i.dose/x.dose), mx=brMaxima(byId[i.id]); return {id:i.id,nome:byId[i.id].nome,v,mx,acima:mx!=null&&v>mx}; }).sort((a,b)=>peso(byId[a.id])-peso(byId[b.id])||a.nome.localeCompare(b.nome,'pt'));
}
const eqPlural=T=>({benzodiazepinicos:'benzodiazepínicos e drogas Z',antidepressivos:'antidepressivos',antipsicoticos:'antipsicóticos orais'})[T.id]||String(T.titulo||'').toLowerCase();
function brEquivTodas(id,d){
  const T=eqTabela(id); if(!T) return null; const x=T.itens.find(i=>i.id===id), dose=d?d.mg:x.dose, L=eqLinhas(T,id,dose), n=L.length>12?9:L.length, un=T.unidade;
  const mx=brMaxima(byId[id]), alto=mx!=null&&dose>mx;
  return {k:'eq',t:`${d&&d.dia===true&&un==='mg'?d.tx:d&&/gota/.test(d.tx)?d.tx:brPt(dose)+' '+un} de ${lc(btNome(id))} equivalem a cerca de:`,
    s:[d&&d.nota,alto?`A dose escrita passa da maior dose citada na ficha (${brPt(mx)} mg).`:'','Aproximação para uso oral; na troca, iniciar abaixo do valor calculado.'].filter(Boolean).join(' '),
    href:`#equivalencias?de=${id}&dose=${dose}`,
    cel:L.slice(0,n).map(l=>({...l,un,href:`#equivalencias?de=${id}&para=${l.id}&dose=${dose}`})),mais:L.length-n,rot:eqPlural(T)};
}
function brEquivPar(a,b,da,db,soma){
  const T=eqTabela(a,b); if(!T) return null; let de=a, para=b, d=da;
  if(!da&&db){ de=b; para=a; d=db; }
  const it=id=>T.itens.find(i=>i.id===id), conv=(o,p,v)=>eqArredonda(v*it(p).dose/it(o).dose), dose=d?d.mg:it(de).dose, v=conv(de,para,dose), mx=brMaxima(byId[para]), un=T.unidade;
  const s=[]; if(d&&d.nota) s.push(d.nota);
  if(da&&db&&soma){ s.push(`${eqTexto(db.mg,T)} de ${lc(btNome(b))} ≈ ${eqTexto(conv(b,a,db.mg),T)} de ${lc(btNome(a))}. Juntos, cerca de ${eqTexto(eqArredonda(da.mg+db.mg*it(a).dose/it(b).dose),T)} de ${lc(btNome(a))}.`); }
  if(mx!=null&&v>mx) s.push(`Passa da maior dose de ${lc(btNome(para))} citada na ficha (${brPt(mx)} mg).`);
  s.push('Equivalência aproximada para uso oral.');
  return {k:'eq',t:`${eqTexto(dose,T)} de ${lc(btNome(de))} ≈ ${eqTexto(v,T)} de ${lc(btNome(para))}`,s:s.join(' '),href:`#equivalencias?de=${de}&para=${para}&dose=${dose}`};
}
/* três ou mais fármacos da mesma tabela, todos com dose: carga total no fármaco de referência */
function brSoma(ids,ds){
  const T=arr((D.equivalencias||{}).tabelas).find(t=>ids.every(i=>t.itens.some(x=>x.id===i))); if(!T||!ids.every((_,k)=>ds[k])) return null;
  const ref=T.itens.reduce((a,b)=>T.coluna.toLowerCase().includes(norm(btNome(b.id)))?b:a,T.itens[0]), c=ids.map((id,k)=>ds[k].mg*ref.dose/T.itens.find(i=>i.id===id).dose);
  return {k:'eq',t:`Somados, equivalem a cerca de ${eqTexto(eqArredonda(c.reduce((a,b)=>a+b,0)),T)} de ${lc(btNome(ref.id))}`,s:ids.map((id,k)=>`${btNome(id)} ${brPt(ds[k].mg)} mg ≈ ${brPt(eqArredonda(c[k]))} mg`).join('; ')+'. Aproximação para uso oral.',href:`#equivalencias?de=${ids[0]}&para=${ref.id===ids[0]?ids[1]:ref.id}&dose=${ds[0].mg}`};
}

/* ---------- interações, trocas e comparação ---------- */
/* o que a própria ficha diz do par, pelo nome: há pares descritos na ficha que as regras do verificador não alcançam */
const brPrincipal=n=>BQ.tok(String(n).replace(/\(.*?\)/g,'')).find(w=>w.length>=4&&!/^(acido|carbonato|palmitato|terapia|reposicao)$/.test(w)&&!BT_FORMA.has(w))||'';
function brFichaCita(a,b){
  const l=[]; [[a,b],[b,a]].forEach(([f,o])=>{ const n=brPrincipal(o.nome); if(!n||!byId[f.id]) return; arr(f.interacoes).forEach(i=>{ if(GRAV.includes(i.gravidade)&&BQ.pad(i.com).includes(' '+n+' ')) l.push({f,i,g:i.gravidade}); }); });
  return l.sort((x,y)=>gRank(x.g)-gRank(y.g))[0]||null;
}
/* classe com um fármaco ("ISRS com tramadol"): gravidade em cada integrante da classe */
function brClasseInter(v,id){
  const o=byAny[id], por={}; const L=F.filter(f=>classeTem(f,v)&&f.id!==id&&f.comercializacao!=='nao_comercializado').sort((a,b)=>BQ.freq(a)-BQ.freq(b)); if(!L.length) return null;
  L.forEach(f=>{ const r=interacoesPar(f,o).map(x=>x.g), c=brFichaCita(f,o); if(c) r.push(c.g); r.sort((a,b)=>gRank(a)-gRank(b)); (por[r[0]||'nada']=por[r[0]||'nada']||[]).push(f); });
  const gs=GRAV.filter(g=>por[g]), nm=l=>l.slice(0,5).map(f=>lc(f.nome)).join(', ')+(l.length>5?` e mais ${l.length-5}`:''), pr=gs.length?por[gs[0]][0]:L[0];
  return {k:'itx',g:gs[0],t:`${classeNome(v)} com ${lc(o.nome)}`,s:[...gs.map(g=>`${g.replace(/^./,c=>c.toUpperCase())}: ${nm(por[g])}.`),por.nada?`Sem alerta: ${nm(por.nada)}.`:'',`Abre o verificador com ${lc(pr.nome)}.`].filter(Boolean).join(' '),acao:`itx:${pr.id},${id}`};
}
const BR_GPL={contraindicada:'contraindicadas',grave:'graves',moderada:'moderadas',leve:'leves'};
function brInter(ids){
  const fs=ids.map(i=>byAny[i]), l=[]; for(let i=0;i<fs.length;i++) for(let j=i+1;j<fs.length;j++) interacoesPar(fs[i],fs[j]).forEach(x=>l.push({...x,a:fs[i],b:fs[j]}));
  l.sort((x,y)=>gRank(x.g)-gRank(y.g)); const nomes=juntaE(ids.map((x,i)=>i?lc(btNome(x)):btNome(x))), acao='itx:'+ids.join(',');
  const ci=ids.length===2?brFichaCita(fs[0],fs[1]):null;
  if(!l.length) return ci?{k:'itx',g:ci.g,t:`${nomes}: interação ${ci.g}, pela ficha`,s:`Ficha de ${lc(ci.f.nome)}, com ${lc(ci.i.com)}: ${lc(ci.i.efeito||'ver ficha')}`,href:`#ficha-${ci.f.id}~interacoes~${btAlvo(ci.i.com+': '+(ci.i.efeito||''))}`}
    :{k:'itx',t:`${nomes}: nenhum alerta pelas regras do guia`,s:'Abre o verificador de interações',acao};
  const cont=GRAV.map(g=>[g,l.filter(x=>x.g===g).length]).filter(x=>x[1]), p=l[0];
  return {k:'itx',g:p.g,t:ids.length===2?`${nomes}: interação ${p.g}`:`${nomes}: ${juntaE(cont.map(([g,n],i)=>`${n} ${i?'':n===1?'interação ':'interações '}${n===1?g:BR_GPL[g]}`))}`,
    s:`${ids.length>2?`${p.a.nome} e ${lc(p.b.nome)}: ${lc(p.t)}`:p.t}${l.length>1&&ids.length===2?`. E mais ${l.length-1} ${l.length===2?'alerta':'alertas'}`:''}.${ci&&gRank(ci.g)<gRank(p.g)?` A ficha de ${lc(ci.f.nome)} classifica como ${ci.g}: ${lc(ci.i.com)}.`:''}`,acao};
}
function brTroca(a,b){
  const aba=trAba(a,b); if(!aba) return null; const o=byId[a], d=byId[b]; let tipo='Esquema de troca passo a passo'; try{ tipo=(aba==='deposito'?planoLAI(o,d):planoTroca(o,d,aba)).tipo; }catch(e){}
  return {k:'tr',t:`Trocar ${lc(btNome(a))} por ${lc(btNome(b))}`,s:`${tipo}. Abre o passo a passo.`,href:`#trocas?de=${a}&para=${b}`};
}
const brCompara=ids=>ids.every(btCatalogo)&&ids.length<=4?{k:'cmp',t:`Comparar ${juntaE(ids.map(x=>lc(btNome(x))))}`,s:'Dose, meia-vida, efeitos e populações lado a lado',acao:'cmp:'+ids.join(',')}:null;

/* ---------- classe, condição, população e efeito a evitar ---------- */
const BR_CLASSES=[
  [/\b(benzodiazep\w*|bzds?|benzos?)\b/,'ansioliticos|Benzodiazepínico','Benzodiazepínicos'],[/\bdrogas? z\b/,'ansioliticos|Droga Z','Drogas Z'],
  [/\bisrss?\b/,'antidepressivos|ISRS','ISRS'],[/\birsns?\b/,'antidepressivos|IRSN','IRSN'],[/\btriciclicos?\b/,'antidepressivos|Tricíclico','Tricíclicos'],[/\bimaos?\b/,'antidepressivos|IMAO','IMAO'],
  [/\b(antipsicoticos? |neurolepticos? )?atipicos?\b/,'antipsicoticos|Atípico','Antipsicóticos atípicos'],[/\b((antipsicoticos?|neurolepticos?) (de |injetave(l|is) )?)?(deposito|lais?|longa acao)\b/,'antipsicoticos|Depósito','Antipsicóticos de depósito'],
  [/\bantidepress\w*/,'antidepressivos','Antidepressivos'],[/\b(antipsic\w*|neurolep\w*)/,'antipsicoticos','Antipsicóticos'],[/\bestabilizador\w*( d[eo] humor)?/,'estabilizadores','Estabilizadores do humor'],
  [/\banticonvulsiv\w*/,'estabilizadores|Anticonvulsivante','Anticonvulsivantes'],[/\bgabapentinoides?\b/,'estabilizadores|Gabapentinoide','Gabapentinoides'],
  [/\b(ansiolit\w*|hipnotic\w*)/,'ansioliticos','Ansiolíticos e hipnóticos'],[/\b(psico)?estimulantes?\b/,'tdah|Estimulante','Estimulantes']];
const classeTem=(f,v)=>{ const [c,s]=String(v).split('|'); return s?f.classe===c&&subBase(f)===s:f.classe===c||arr(f.classes_secundarias).includes(c); };
const classeNome=v=>{ const x=BR_CLASSES.find(c=>c[1]===v); return String(v).includes('|')?(x?x[2]:v.split('|')[1]):clsName(v); };
const indTem=(f,g)=>arr(f.indicacoes).some(i=>i.papel!=='X'&&[i.grupo||i.condicao].concat(arr(i.tambem)).some(x=>norm(x)===norm(g)));
const popTem=(f,k)=>['preferencial','aceitavel'].includes(((f.populacoes||{})[k]||{}).nivel);
const BR_EFEITOS=[['peso',/ganho de peso|engord|\bpeso\b|aumento de peso/,'ganho de peso'],['sedacao',/sedac|sedativ|sonolen/,'sedação'],['sexual',/sexual|libido|erecao|orgasm|impotencia/,'disfunção sexual'],['anticolinergico',/anticolinerg/,'efeito anticolinérgico'],['qt',/\bqtc?\b|torsade/,'prolongamento de QT'],
  ['eps',/\beps\b|extrapiram|parkinsonismo|impregnacao/,'sintomas extrapiramidais'],['prolactina',/prolactin|galactorr/,'hiperprolactinemia'],['metabolico',/metabolic|dislipidem/,'risco metabólico'],['hipotensao',/hipotens/,'hipotensão'],['convulsao',/convuls/,'redução do limiar convulsivo'],['sangramento',/sangramento/,'risco de sangramento']];
const BR_POP={gestacao:'na gestação',lactacao:'na lactação',idosos:'em idosos',pediatria:'em crianças e adolescentes',renal:'na insuficiência renal',hepatica:'na insuficiência hepática',cardiopatas:'em cardiopatas'};
const BR_NV=['ausente','baixo','moderado','alto'];
const brConteudo=t=>BQ.tok(t).filter(w=>!BR_ENCHE.has(w)&&!/^(de|da|do|das|dos|e|em|na|no|nas|nos|para|por|com|a|o|as|os|que|ao|se|como|pra|pro|sem|nao|menos|pouco|pouca|poucos|poucas|evitar|baixo|baixa|menor)$/.test(w));
/* condição cujo nome contém tudo o que foi escrito, por palavra inteira ou sinônimo */
function brCondicao(t){
  const w=brConteudo(t).join(' '); if(!w) return null; const g=BQ.analisa(w).grupos; if(!g.length) return null;
  const l=((BQ.outros(w).cond)||[]).map(x=>x.d).filter(d=>COND[d.t]&&g.every(x=>BQ.nivelG(BQ.pad(d.t),x)===0));
  return (l.find(d=>norm(d.t)===w)||l.sort((a,b)=>(b.peso||0)-(a.peso||0)||a.t.length-b.t.length)[0]||{}).t||null;
}
function brFiltro(texto,A){
  let t=' '+texto+' '; A.corr.forEach(([a,b])=>{ t=t.replace(` ${a} `,` ${norm(b)} `); });
  const linha=BR_LINHA.test(t); if(linha) t=t.replace(BR_LINHA,' ');
  const inteira=brCondicao(t); let classe=null, ef=null, pop=null, psi=null;
  if(!inteira||brConteudo(t).length===1){ const c=BR_CLASSES.find(x=>x[0].test(t)); if(c){ classe=c[1]; t=t.replace(c[0],' '); } }
  if(!classe){ psi=BR_PSI.test(t)?'psi':BR_IV.test(t)?'iv':null; if(psi) t=t.replace(BR_PSI,' ').replace(BR_IV,' '); }
  if(BR_NEG.test(t)){ const e=BR_EFEITOS.find(x=>x[1].test(t)); if(e){ ef=e[0]; t=t.replace(new RegExp('(?:'+e[1].source+')\\w*','g'),' ').replace(/\bdisfuncao\b/,' '); } }
  let mv=null; if(classe&&/\b(meia vida|vida media)\b/.test(t)){ mv=/\blonga\b/.test(t)?'longa':'curta'; t=t.replace(/\b(meia vida|vida media|mais|curta|longa|ate|horas?)\b/g,' '); }
  const gp=A.grupos.find(g=>g.pop); if(gp){ pop=gp.pop; BQ.tok(gp.w).forEach(w=>{ t=t.replace(new RegExp(`\\b${w}\\b`),' '); }); }
  const cond=brCondicao(t); if(!cond&&brConteudo(t).length) return null;
  if(!(classe||(cond&&(pop||ef||linha||psi))||(pop&&ef))) return null;
  return {classe,cond,pop,ef,linha,psi,mv};
}
function brFiltroResposta(X){
  const {classe,cond,pop,ef,linha,psi,mv}=X, efs=ef?BR_EFEITOS.find(x=>x[0]===ef):null;
  if(psi&&cond){ const iv=psi==='iv', M=iv?(typeof IVM!=='undefined'?IVM:[]):PSM, L=M.map(m=>({m,i:arr(m.indicacoes).filter(i=>i.condicao===cond&&i.papel!=='X').sort((a,b)=>PAPEL_ORD.indexOf(a.papel)-PAPEL_ORD.indexOf(b.papel)||String(a.evidencia).localeCompare(b.evidencia))[0]})).filter(x=>x.i).sort((a,b)=>PAPEL_ORD.indexOf(a.i.papel)-PAPEL_ORD.indexOf(b.i.papel)||String(a.i.evidencia).localeCompare(b.i.evidencia));
    if(!L.length) return null; const nm=m=>m.nome;
    return {topo:[{k:iv?'iv':'psi',t:`${cond}: ${L.length} ${iv?(L.length===1?'intervenção':'intervenções'):(L.length===1?'psicoterapia':'psicoterapias')}`,s:`${L.slice(0,3).map(x=>`${nm(x.m)} (${PAPEL_T[x.i.papel].toLowerCase()})`).join('; ')}${L.length>3?`; e mais ${L.length-3}`:''}.`,href:`#${iv?'intervencoes':'psicoterapias'}?cond=${encodeURIComponent('c:'+cond)}`}],res:null}; }
  const uso=f=>arr(f.indicacoes).filter(i=>i.papel!=='X'&&[i.grupo||i.condicao].concat(arr(i.tambem)).includes(cond)).sort(uOrd)[0], pv=f=>(f.perfil||{})[ef]||0, NVO=['preferencial','aceitavel'];
  const base=F.filter(f=>(!classe||classeTem(f,classe))&&(!cond||indTem(f,cond))&&(!ef||(f.perfil&&pv(f)<=1)));
  let L=base.filter(f=>(!pop||popTem(f,pop))&&(!linha||!cond||(uso(f)||{}).papel==='1'));
  const nota=f=>(f.comercializacao==='nao_comercializado'?1e5:0)+(pop?NVO.indexOf(f.populacoes[pop].nivel)*1e4:0)+(cond&&uso(f)?PAPEL_ORD.indexOf(uso(f).papel||'A')*1e3+(uso(f).evidencia||'D').charCodeAt(0)*10:0)+pv(f)*100+BQ.freq(f)/1000;
  const vida=f=>((f.farmacocinetica||{}).meia_vida)||'', horas=f=>{ const m=vida(f).match(/(\d+(?:,\d+)?)(?:\s*a\s*(\d+(?:,\d+)?))?\s*(horas?|minutos?|dias?)/); if(!m) return null; const a=brValor(m[1]), b=m[2]?brValor(m[2]):a; return (a+b)/2*(m[3][0]==='m'?1/60:m[3][0]==='d'?24:1); };
  if(mv) L=L.filter(f=>horas(f)!=null).sort((a,b)=>(horas(a)-horas(b))*(mv==='longa'?-1:1)); else
  L=L.sort((a,b)=>nota(a)-nota(b)||a.nome.localeCompare(b.nome,'pt'));
  const nomes=(l,n)=>l.slice(0,n).map((f,i)=>i?lc(f.nome):f.nome).join(', ')+(l.length>n?` e mais ${l.length-n}`:'');
  const tit=[cond&&!classe?cond:classe?classeNome(classe)+(cond?` em ${/^[A-Z]{2}/.test(cond)?cond:cond.toLowerCase()}`:''):'Fármacos',linha?(cond?', primeira linha':''):'',ef?` com pouco ou nenhum ${efs[2]}`.replace(/pouco ou nenhum (?=sed|disf|hiperp|redu|hipot)/,'pouca ou nenhuma ').replace('nenhum sintomas','nenhum dos sintomas'):'',pop?` ${BR_POP[pop]}`:'',mv?`, da meia-vida mais ${mv} para a mais ${mv==='curta'?'longa':'curta'}`:''].join('');
  const partes=[]; if(pop){ NVO.forEach(n=>{ const l=L.filter(f=>f.populacoes[pop].nivel===n); if(l.length) partes.push(`${n==='preferencial'?'Preferencial':'Aceitável'}: ${nomes(l,5)}.`); }); const ev=base.filter(f=>['evitar','contraindicado'].includes(((f.populacoes||{})[pop]||{}).nivel)); if(ev.length) partes.push(`Evitar ou contraindicado: ${nomes(ev.sort((a,b)=>BQ.freq(a)-BQ.freq(b)),4)}.`); if(!L.length) partes.unshift('Nenhum com orientação preferencial ou aceitável.'); }
  else if(mv) partes.push(L.slice(0,5).map((f,i)=>`${i?lc(f.nome):f.nome}: ${lc(vida(f)).split(/[;(]/)[0].trim().replace(/\.$/,'')}`).join('; ')+(L.length>5?`; e mais ${L.length-5}.`:'.'));
  else if(L.length) partes.push(nomes(L,6)+'.');
  if(!partes.length) return null;
  const p=new URLSearchParams(); if(classe) p.set('classe',classe); if(cond) p.set('ind',cond); if(pop) p.set('pop',pop); if(ef) p.set('perfil',ef);
  const topo=[{k:cond&&!classe?'cond':'farm',t:tit,s:partes.join(' '),href:cond&&linha&&!classe&&!pop&&!ef?`#condicao-${slugCond(cond)}~p-1`:'#lista?'+p}];
  if(classe&&!cond&&!pop&&!ef&&!mv){ const T=arr((D.equivalencias||{}).tabelas).find(t=>L.filter(f=>t.itens.some(i=>i.id===f.id)).length>=2); if(T){ const id=L.find(f=>T.itens.some(i=>i.id===f.id)).id; topo.push({k:'eq',t:`Equivalência entre ${eqPlural(T)}`,s:`Escreva um fármaco e a dose, como “${lc(btNome(id))} ${brPt(T.itens.find(i=>i.id===id).dose)} mg”`,href:`#equivalencias?de=${id}`}); } }
  const why=f=>[mv?`Meia-vida: ${lc(vida(f)).replace(/\.$/,'')}`:'',cond&&uso(f)?[PAPEL_T[uso(f).papel||'A'],uso(f).dose].filter(Boolean).join(', '):'',ef?`${PERFIL_L[ef]}: ${BR_NV[pv(f)]}`:'',pop?`${(POPS.find(x=>x[0]===pop)||[])[1]}: ${NV_TX[f.populacoes[pop].nivel]}. ${btCorta(f.populacoes[pop].texto,90)}`:''].filter(Boolean).join('. ')||null;
  return {topo,res:L.map((f,i)=>({f,v:20+i,score:900-i,why:why(f),nome:false,campo:3,nivel:0,alvo:pop?'populacoes~'+pop:null}))};
}
/* fármacos de primeira linha, para o subtítulo da condição na lista de sugestões */
function brPrimeira(g){ const l=[...new Map(arr(COND[g]).filter(x=>x.u.papel==='1').map(x=>[x.f.id,x.f])).values()].sort((a,b)=>BQ.freq(a)-BQ.freq(b)); return l.length?`Primeira linha: ${l.slice(0,4).map((f,i)=>i?lc(f.nome):f.nome).join(', ')}${l.length>4?` e mais ${l.length-4}`:''}`:''; }

/* ---------- fármaco e efeito: o nível registrado no perfil ---------- */
function brPerfil(f,t){ const e=BR_EFEITOS.find(x=>x[1].test(t)); const v=e&&(f.perfil||{})[e[0]]; return v==null?null:{t:`${f.nome} · ${PERFIL_L[e[0]]}: ${BR_NV[v]}`,sub:'Intensidade no perfil de efeitos da ficha, de ausente a alto.',href:`#ficha-${f.id}~adversos`}; }

/* ---------- completar: o que mais dá para pedir com o que já foi escrito ---------- */
const brCurto=id=>{ const f=byId[id], w=BQ.tok(f.nome).filter(x=>!/^(de|do|da|e|carbonato|acido|deposito)$/.test(x)&&!BT_FORMA.has(x)); if(w.length>1&&/^[a-z]+$/.test(id)&&!w.includes(id)) return id; return f.nome.toLowerCase().split(/\s+/).find(x=>norm(x)===w[0])||f.nome.toLowerCase(); };
function brCompleta(q,P){
  const cat=P.M.ids.filter(btCatalogo), ws=BQ.tok(P.M.ids.length?P.qx:q), ult=ws[ws.length-1]||'', out=[], add=x=>{ if(!out.includes(x)&&norm(x)!==norm(q).trim()) out.push(x); };
  if(P.filtro) return [];
  if(!cat.length) return BQ.completar(P.qx,(P.R.res.find(r=>r.nome)||{}).f);
  if(P.M.ids.length>1||P.M.dose[0]) return [];
  const id=cat[0], nm=brCurto(id), T=eqTabela(id), sep=BT_SEPARA.has(ult), f=byId[id];
  const par=l=>l.filter(x=>x.id!==id).sort((a,b)=>(T&&T.itens.some(i=>i.id===b.id)?1:0)-(T&&T.itens.some(i=>i.id===a.id)?1:0)||BQ.freq(a)-BQ.freq(b)).slice(0,4);
  if(sep){ const aba=trAba(id); const L=['e','com'].includes(ult)?F:F.filter(x=>eqTabela(id,x.id)||trAba(id,x.id)); par(L).forEach(x=>add(q.trim()+' '+brCurto(x.id))); return out; }
  if(P.M.usadas.has(ult)){ if(ws.filter(w=>!P.M.usadas.has(w)).length) return [];
    if(T){ add(`${nm} ${brPt(T.itens.find(i=>i.id===id).dose)} mg`); const o=par(F.filter(x=>eqTabela(id,x.id)))[0]; if(o) add(`${nm} para ${brCurto(o.id)}`); } else add(`${nm} dose`);
    if((f.populacoes||{}).gestacao) add(`${nm} na gravidez`); if((f.populacoes||{}).renal) add(`${nm} renal`); return out.slice(0,4); }
  if(ult.length>=2){ const antes=q.trim().replace(/\S+$/,''); par(F.filter(x=>BQ.nivel(BQ.FD.find(d=>d.f===x).txt[0],ult)===1)).forEach(x=>add(antes+brCurto(x.id))); }
  BQ.completar(P.qx,f).filter(c=>{ const p=buscaPlano(c); return p.secs.length&&!p.fora; }).forEach(add); return out.slice(0,4);
}

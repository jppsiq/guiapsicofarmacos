/* ---------- BUSCA: início de palavra a partir de 2 letras, siglas, sinônimos, populações e erros de digitação ----------
   O dicionário (sinônimos, populações, seções, atalhos e fármacos mais usados) fica em dados/busca.json.
   Regras:
   - consulta e índice sem acento, sem pontuação e em minúsculas;
   - cada palavra da consulta casa com o início de uma palavra do texto (2 letras bastam); com 3 letras ou mais,
     também casa no meio da palavra, com peso menor;
   - siglas exatas (QT, TOC, TAG, ECT...) vêm primeiro quando a consulta é a própria sigla, sem bloquear o prefixo;
   - palavras vazias (de, que, para...) só saem quando há outras palavras na consulta;
   - erro de digitação corrigido a partir de 4 letras;
   - ordem: nome genérico, nome comercial, sinônimo, condição, psicoterapia ou intervenção, psicoeducação, ferramenta;
     dentro de cada grupo, exato, depois início de palavra, depois meio de palavra; empate pelos fármacos mais usados
     e, depois, em ordem alfabética. */
const BQ=(()=>{
  const B=D.busca||{};
  const STOP=new Set('de da do das dos e em na no nas nos para por com a o as os um uma que ao aos se sem como qual quais pra pro'.split(' '));
  const tok=s=>norm(s).replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
  const pad=s=>' '+tok(s).join(' ')+' ';
  const frase=s=>tok(s).join(' ');
  const SIN=arr(B.sinonimos).map(g=>g.map(frase));
  const semStop=p=>p.split(' ').filter(w=>!STOP.has(w)).join(' ');
  const FR=[]; SIN.forEach((g,i)=>g.forEach(p=>{ const k=semStop(p); if(k&&k.includes(' ')) FR.push([k,i]); })); FR.sort((a,b)=>b[0].length-a[0].length);
  const SINW=new Map(); SIN.forEach((g,i)=>g.forEach(p=>{ if(!p.includes(' ')) SINW.set(p,i); }));
  const POPW=Object.fromEntries(Object.entries(B.populacoes||{}).map(([k,l])=>[k,l.map(frase)]));
  const SECW=Object.fromEntries(Object.entries(B.secoes||{}).map(([k,o])=>[k,arr(o.palavras).map(frase)]));
  const FREQ=new Map(arr(B.frequentes).map((id,i)=>[id,i]));
  /* siglas conhecidas: escritas em maiúsculas nos nomes, siglas dos módulos e palavras curtas dos atalhos */
  const SIGLAS=new Set();
  /* palavras que pedem uma tarefa e não descrevem o fármaco; números e unidades de dose ficam fora do casamento */
  const TAREFA=w=>/^(equival|conver[st])/.test(w)?'equivalencia':/^(compar|versus$|vs$|diferenca)/.test(w)?'comparar':null;
  const DOSE_TX=/^(\d+(mg|mcg|ml|g)?|mg|mcg|ml)$/;
  const addSig=s=>String(s||'').split(/[^A-Za-zÀ-ÿ0-9]+/).forEach(w=>{ if(w.length>=2&&w.length<=6&&w===w.toUpperCase()&&/[A-Z]/.test(w)) SIGLAS.add(norm(w)); });
  /* casamento de uma palavra: 0 exato (palavra inteira, aceitando plural), 1 início de palavra, 2 meio de palavra, -1 não casa */
  const nivel=(txt,w)=>{ if(txt.includes(' '+w+' ')||txt.includes(' '+w+'s ')||txt.includes(' '+w+'es ')) return 0; if(txt.includes(' '+w)) return 1; if(w.length>=3&&txt.includes(w)) return 2; return -1; };
  const inteira=(txt,alt)=>txt.includes(' '+alt+' ')||txt.includes(' '+alt+'s ')||txt.includes(' '+alt+'es ');
  /* compatibilidade com o código antigo */
  const casa=(txt,alt)=>nivel(txt,alt)>=0&&nivel(txt,alt)<2;
  const PERFIL_W={sedacao:'sedação sonolência',peso:'ganho de peso',qt:'prolongamento do QT',sexual:'disfunção sexual',anticolinergico:'efeito anticolinérgico',hipotensao:'hipotensão ortostática',convulsao:'convulsão limiar convulsivo',metabolico:'síndrome metabólica',eps:'sintomas extrapiramidais EPS',prolactina:'hiperprolactinemia prolactina',serotoninergico:'síndrome serotoninérgica',sangramento:'sangramento',depressao_respiratoria:'depressão respiratória',dependencia:'dependência',insonia:'insônia'};
  /* fármacos: campos em ordem de prioridade */
  const ROT=['Nome','Nome comercial','Sinônimo','Classe','Indicação','Efeito adverso','Resumo'];
  /* nome principal: o nome sem sal nem forma (Carbonato de lítio → lítio; Aripiprazol de depósito → aripiprazol) */
  const FORMA=new Set('de do da e carbonato acido decanoato enantato acetato palmitato pamoato liberacao prolongada deposito terapia reposicao'.split(' '));
  const principal=n=>tok(n).filter(w=>!FORMA.has(w)).join(' ');
  const FORMA_COM=new Set('depot retard xr lp cr sr er od odt ud xl la mr gotas solucao injetavel sublingual'.split(' '));
  const comercial=l=>arr(l).map(n=>tok(n).filter(w=>!FORMA_COM.has(w)).join(' ')).join(' · ');
  const FD=F.map(f=>{ const ea=f.efeitos_adversos||{};
    const campos=[principal(f.nome), comercial(f.nomes_comerciais), arr(f.sinonimos).join(' ')+' · '+f.nome+' · '+arr(f.nomes_comerciais).join(' · '), clsName(f.classe)+' '+(f.subclasse||''),
      arr(f.indicacoes).map(i=>i.condicao+(i.grupo?' ('+i.grupo+')':'')).join(' · '),
      [].concat(...['muito_comuns','comuns','raros_graves'].map(k=>arr(ea[k]))).concat(Object.entries(f.perfil||{}).filter(([,v])=>v>=2).map(([k])=>PERFIL_W[k]||'')).join(' · '),
      arr((f.clinica||{}).resumo).join(' ')];
    addSig(f.nome); arr(f.sinonimos).forEach(addSig);
    return {f,raw:campos,txt:campos.map(pad)}; });
  /* demais tipos (o primeiro campo é o título) */
  const DOCS=[];
  const doc=(tipo,t,sub,href,campos,extra)=>{ const d={tipo,t,sub,href,raw:campos,txt:campos.map(pad),...(extra||{})}; DOCS.push(d); return d; };
  const DC=D.condicoes||{};
  Object.keys(COND).forEach(g=>{ addSig(g); doc('cond',g,`${COND[g].length} ${COND[g].length===1?'fármaco':'fármacos'}`+((DC[g]||{}).area?' · '+DC[g].area:''),'#condicao-'+slugCond(g),[g,(DC[g]||{}).area||'','',''],{peso:COND[g].length}); });
  (typeof PSM!=='undefined'?PSM:[]).forEach(m=>{ arr(m.siglas).forEach(s=>SIGLAS.add(norm(s)));
    doc('psi',m.nome,arr(m.siglas).join(', ')||'Psicoterapia','#psicoterapia-'+m.id,[m.nome+' '+arr(m.siglas).join(' '),arr(m.sinonimos).join(' '),arr(m.indicacoes).map(i=>i.condicao).join(' · '),'']);
    arr(m.tecnicas).forEach(t=>doc('tec',t.nome,'Técnica · '+(arr(m.siglas)[0]||m.nome),'#psicoterapia-'+m.id+'--t-'+t.id,[t.nome,arr(t.tambem_chamada).join(' '),'','']));
    arr(m.materiais).forEach(x=>doc('mat',x.titulo||x.nome,(PS_PUB[x.publico]||'')+' · '+(arr(m.siglas)[0]||m.nome),'#material-'+m.id+'--'+x.id,[x.titulo||x.nome||'',x.subtitulo||'','',''],{imprime:x.modelo!=='indicacao-externa'})); });
  (typeof IVM!=='undefined'?IVM:[]).forEach(m=>{ arr(m.siglas).forEach(s=>SIGLAS.add(norm(s)));
    doc('iv',m.nome,arr(m.siglas).join(', ')||'Intervenção','#intervencao-'+m.id,[m.nome+' '+arr(m.siglas).join(' '),arr(m.sinonimos).join(' '),arr(m.indicacoes).map(i=>i.condicao).join(' · '),'']);
    arr(m.materiais).forEach(x=>doc('mat',x.titulo||x.nome,(PS_PUB[x.publico]||'')+' · '+(m.nome_curto||m.nome),'#material-'+m.id+'--'+x.id,[x.titulo||x.nome||'',x.subtitulo||'','',''],{imprime:true})); });
  Object.entries(typeof ESC_NOMES!=='undefined'?ESC_NOMES:{}).forEach(([id,n])=>{ addSig(n); doc('esc',n,'Escala','#escalas-'+id,[n+' '+id,'','','']); });
  Object.entries(typeof PE!=='undefined'?PE:{}).forEach(([g,l])=>arr(l).forEach(s=>doc('pe',s.titulo,(s.publico||'Paciente e família')+' · '+g,'#material-psico-'+slugCond(g)+'--'+s.id,[s.titulo,s.subtitulo||'',g,''],{imprime:true})));
  arr(B.ferramentas).forEach(x=>{ arr(x.palavras).forEach(addSig); doc('fer',x.t,x.d,x.href,[x.t,arr(x.palavras).join(' · '),'','']); });
  (typeof CLIN!=='undefined'?CLIN:[]).forEach(c=>doc('cli',c.nome,c.grupo||'Fármaco clínico','',[c.nome,arr(c.sinonimos).join(' '),'',''],{cid:c.id}));
  ['qt','qtc','toc','tag','tept','ect','emt','tcc','dbt','tdah','tpb','tea','snm','imao','isrs','irsn'].forEach(s=>SIGLAS.add(s));
  /* vocabulário para correção de digitação e para completar */
  const VS=new Set(), EXIBE=new Map();
  const addV=raw=>String(raw||'').toLowerCase().split(/[^0-9a-zà-öø-ÿ]+/).forEach(w=>{ const n=norm(w); if(n.length>=3&&!/^\d+$/.test(n)){ VS.add(n); if(!EXIBE.has(n)||w!==n) EXIBE.set(n,w); } });
  FD.forEach(d=>d.raw.slice(0,6).forEach(addV)); DOCS.forEach(d=>d.raw.forEach(addV)); arr(B.sinonimos).forEach(g=>g.forEach(addV));
  Object.values(B.secoes||{}).forEach(o=>arr(o.palavras).forEach(addV)); Object.values(B.populacoes||{}).forEach(l=>l.forEach(addV));
  const VOC=[...VS].sort();
  const iniVoc=w=>{ let lo=0,hi=VOC.length; while(lo<hi){ const m=(lo+hi)>>1; if(VOC[m]<w) lo=m+1; else hi=m; } return lo; };
  const temPrefixo=w=>{ const i=iniVoc(w); return i<VOC.length&&VOC[i].startsWith(w); };
  const comPrefixo=(w,n)=>{ const o=[]; for(let i=iniVoc(w);i<VOC.length&&VOC[i].startsWith(w)&&o.length<n;i++) o.push(VOC[i]); return o; };
  const dist=(a,b,max)=>{ const m=a.length,n=b.length; if(Math.abs(m-n)>max) return max+1; let p2=null,p=Array.from({length:n+1},(_,j)=>j);
    for(let i=1;i<=m;i++){ const c=[i]; let mn=i; for(let j=1;j<=n;j++){ let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) v=Math.min(v,p2[j-2]+1); c.push(v); if(v<mn) mn=v; } if(mn>max) return max+1; p2=p; p=c; } return p[n]; };
  const corrige=w=>{ const max=w.length>=8?2:w.length>=4?1:0; if(!max) return []; let best=max+1, l=[];
    for(const v of VOC){ if(Math.abs(v.length-w.length)>max) continue; const d=dist(w,v,max); if(d<best){ best=d; l=[v]; } else if(d===best&&l.length<4) l.push(v); }
    return best<=max?l:[]; };
  /* fármacos que existem mas não têm ficha: não são erro de digitação de outro nome */
  const foraDoGuia=new Set(arr(B.fora_do_guia).map(norm));
  const cache=new Map();
  /* grupos da consulta: cada um é uma palavra ou uma expressão de sinônimos; cada grupo precisa casar */
  function analisa(q){
    if(cache.has(q)) return cache.get(q);
    const ws=tok(q); const temConteudo=ws.some(w=>!STOP.has(w));
    const soDose=ws.every(w=>DOSE_TX.test(w)||STOP.has(w));
    let s=' '+ws.filter(w=>(!temConteudo||!STOP.has(w))&&(soDose||!DOSE_TX.test(w))).join(' ')+' ';
    const grupos=[], corr=[];
    for(const [p,i] of FR){ const k=' '+p+' '; if(s.includes(k)){ grupos.push({w:p,alts:[p],int:SIN[i],exato:true,frase:true}); s=s.split(k).join(' '); } }
    s.trim().split(' ').filter(Boolean).forEach(w=>{
      if(w.length<2&&ws.length>1) return;
      const g={w,alts:[w],int:[],exato:true,sigla:SIGLAS.has(w)};
      if(SINW.has(w)) g.int=SIN[SINW.get(w)].filter(x=>x!==w);
      if(w.length>=4&&!temPrefixo(w)&&!foraDoGuia.has(w)){ const c=corrige(w);
        if(c.length){ g.alts=[]; g.exato=false; const al=new Set(c); c.forEach(x=>{ if(SINW.has(x)) SIN[SINW.get(x)].forEach(y=>al.add(y)); }); g.int=[...al]; corr.push([w,EXIBE.get(c[0])||c[0]]); } }
      grupos.push(g);
    });
    grupos.forEach(g=>{ const tod=g.alts.concat(g.int); g.pop=Object.keys(POPW).find(k=>tod.some(a=>POPW[k].includes(a)))||null; g.sec=Object.keys(SECW).find(k=>tod.some(a=>SECW[k].includes(a)))||null; g.tarefa=grupos.length>1?TAREFA(g.w):null; g.mod=!!(g.pop||g.sec||g.tarefa); });
    const r={grupos,corr,q}; cache.set(q,r); if(cache.size>80) cache.delete(cache.keys().next().value); return r;
  }
  /* melhor casamento de um grupo num texto: nível 0, 1 ou 2; -1 se não casa */
  /* restrito: em campos longos (indicações, efeitos, resumo), palavras de 2 letras e o meio de palavra não contam */
  const nivelG=(txt,g,restrito)=>{ let best=-1; for(const a of g.alts){ let n=g.frase?(inteira(txt,a)?0:-1):nivel(txt,a); if(restrito&&(n===2||(n===1&&a.length<=2))) n=-1; if(n>=0&&(best<0||n<best)) best=n; if(best===0) return 0; }
    for(const a of g.int){ if(inteira(txt,a)) return 0; } return best; };
  /* posto de um item: campo*3 + nível (quanto menor, melhor); siglas exatas primeiro */
  const posto=(txts,gs,curtos,meio)=>{ let tot=0, primeiro=null;
    for(const g of gs){ let b=null; for(let i=0;i<txts.length;i++){ let n=nivelG(txts[i],g,i>curtos); if(n===2&&g.w.length<(meio||3)) n=nivelG(txts[i],g,true); if(n<0) continue; const v=i*3+n; if(b===null||v<b.v) b={v,i,n}; }
      if(!b) return null; if(g.sigla&&b.n===0) b.v-=100; tot+=b.v; if(!primeiro) primeiro=b; }
    return {v:tot,campo:primeiro?primeiro.i:9,nivel:primeiro?primeiro.n:9}; };
  const freq=f=>FREQ.has(f.id)?FREQ.get(f.id):999;
  const ordF=(a,b)=>a.v-b.v||freq(a.f)-freq(b.f)||a.f.nome.localeCompare(b.f.nome,'pt');
  function farmacos(q){
    const A=analisa(q); const gs=A.grupos; if(!gs.length) return {res:F.map(f=>({f,score:0})),A};
    const nucleo=gs.filter(g=>!g.mod);
    if(!nucleo.length){ /* só população ou seção: todos os fármacos com essa orientação */
      const pk=(gs.find(g=>g.pop)||{}).pop;
      if(pk){ const ORD={preferencial:0,aceitavel:1,cautela:2,evitar:3,contraindicado:4}; const rot=(POPS.find(p=>p[0]===pk)||[])[1]||pk;
        const res=F.filter(f=>(f.populacoes||{})[pk]).map(f=>{ const p=f.populacoes[pk]; const o=typeof p==='string'?{texto:p}:p; return {f,score:100-(ORD[o.nivel]??5),why:`${rot}: ${o.nivel==='aceitavel'?'aceitável':(o.nivel||'ver ficha')}${o.texto?'. '+String(o.texto).slice(0,90):''}`,alvo:'populacoes~'+pk}; });
        return {res:res.sort((a,b)=>b.score-a.score||a.f.nome.localeCompare(b.f.nome,'pt')),A,pop:pk}; }
      return {res:[],A};
    }
    const res=[];
    FD.forEach(({f,raw,txt})=>{ const p=posto(txt,nucleo,2); if(!p) return;
      let why=null; if(p.campo>=3&&p.campo<6){ const g=nucleo[0]; const hit=raw[p.campo].split(' · ').find(x=>nivelG(pad(x),g)>=0); why=ROT[p.campo]+': '+(hit||raw[p.campo]).slice(0,90); }
      res.push({f,v:p.v,score:1000-p.v,why,nome:p.campo<=2,campo:p.campo,nivel:p.nivel}); });
    return {res:res.sort(ordF),A};
  }
  function outros(q){
    const A=analisa(q); const nuc=A.grupos.filter(g=>!g.mod), gs=nuc.length?nuc:A.grupos; const out={}; if(!gs.length) return out;
    /* só palavra de seção ("desmame"): em técnicas, terapias e materiais vale a palavra escrita, sem os sinônimos */
    const lit=nuc.length?gs:gs.map(g=>g.exato===false?g:{...g,int:[]}), LIT=new Set(['tec','psi','iv','mat']);
    DOCS.forEach(d=>{ const p=posto(d.txt,LIT.has(d.tipo)?lit:gs,1,4); if(p) (out[d.tipo]=out[d.tipo]||[]).push({d,v:p.v,score:1000-p.v,campo:p.campo,nivel:p.nivel}); });
    Object.values(out).forEach(l=>l.sort((a,b)=>a.v-b.v||(b.d.peso||0)-(a.d.peso||0)||a.d.t.localeCompare(b.d.t,'pt')));
    return out;
  }
  /* sugestões para completar: palavras do índice e combinações do fármaco com populações e seções */
  const POP_FRASE={gestacao:'na gravidez',lactacao:'na amamentação',idosos:'em idosos',pediatria:'em crianças',renal:'renal',hepatica:'hepático',cardiopatas:'em cardiopatas'};
  function completar(q,top){
    const A=analisa(q); const ws=tok(q); if(!ws.length) return [];
    const ult=ws[ws.length-1], antes=ws.slice(0,-1).join(' ');
    const out=[]; const add=s=>{ s=s.trim(); if(s&&norm(s)!==norm(q)&&!out.some(x=>norm(x)===norm(s))) out.push(s); };
    if(top&&ws.length===1&&A.grupos.length===1&&!A.grupos[0].mod){
      const nm=(tok(top.nome).find(w=>w.startsWith(ult))&&EXIBE.get(tok(top.nome).find(w=>w.startsWith(ult))))||top.nome.toLowerCase();
      ['renal','gestacao','idosos','hepatica','lactacao','pediatria','cardiopatas'].filter(k=>(top.populacoes||{})[k]).slice(0,2).forEach(k=>add(nm+' '+POP_FRASE[k]));
    }
    const doNome=top?tok(top.nome):[];
    if(ult.length>=2) comPrefixo(ult,12).filter(v=>v!==ult&&v.length>ult.length+1&&!doNome.includes(v)).forEach(v=>{ if(out.length<4) add((antes?antes+' ':'')+(EXIBE.get(v)||v)); });
    return out.slice(0,4);
  }
  return {analisa,farmacos,outros,completar,pad,casa,tok,nivel,nivelG,dist,foraDoGuia,freq,FD,cliId:d=>d.cid,SIGLAS};
})();

/* lista de fármacos (página de resultados e seletores das ferramentas) */
function buscar(q){ return norm(q).trim()?buscaPlano(q).R.res.slice():BQ.farmacos(q).res; }

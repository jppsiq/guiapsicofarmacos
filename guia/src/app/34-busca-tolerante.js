/* ---------- BUSCA: tolerante a erro de digitação, com sinônimos, populações e resultados por tipo ----------
   O dicionário (sinônimos, populações, seções e atalhos) fica em dados/guia/busca.json. */
const BQ=(()=>{
  const B=D.busca||{};
  const STOP=new Set('de da do das dos e em na no nas nos para por com a o as os um uma que ao aos se sem como qual quais pra pro'.split(' '));
  const tok=s=>norm(s).replace(/[^a-z0-9]+/g,' ').trim().split(' ').filter(Boolean);
  const pad=s=>' '+tok(s).join(' ')+' ';
  const frase=s=>tok(s).join(' ');
  const SIN=arr(B.sinonimos).map(g=>g.map(frase));
  const semStop=p=>p.split(' ').filter(w=>!STOP.has(w)).join(' ');
  const FR=[]; SIN.forEach((g,i)=>g.forEach(p=>{ const k=semStop(p); if(k) FR.push([k,i]); })); FR.sort((a,b)=>b[0].length-a[0].length);
  const POPW=Object.fromEntries(Object.entries(B.populacoes||{}).map(([k,l])=>[k,l.map(frase)]));
  const SECW=Object.fromEntries(Object.entries(B.secoes||{}).map(([k,o])=>[k,arr(o.palavras).map(frase)]));
  /* uma alternativa casa com o texto como palavra inteira (siglas curtas) ou como início de palavra */
  const casa=(txt,alt)=>alt.length<=3?txt.includes(' '+alt+' '):txt.includes(' '+alt);
  /* sinônimos e correções casam só com a palavra inteira (aceitando plural), para 'grávida' não achar 'gravidade' */
  const inteira=(txt,alt)=>txt.includes(' '+alt+' ')||txt.includes(' '+alt+'s ')||txt.includes(' '+alt+'es ');
  const casaG=(txt,g)=>g.alts.some(a=>casa(txt,a))||g.int.some(a=>inteira(txt,a));
  const PERFIL_W={sedacao:'sedação sonolência',peso:'ganho de peso',qt:'prolongamento do QT',sexual:'disfunção sexual',anticolinergico:'efeito anticolinérgico',hipotensao:'hipotensão ortostática',convulsao:'convulsão limiar convulsivo',metabolico:'síndrome metabólica',eps:'sintomas extrapiramidais EPS',prolactina:'hiperprolactinemia prolactina',dependencia:'dependência',serotoninergico:'efeito serotoninérgico',insonia:'insônia',sangramento:'sangramento',depressao_respiratoria:'depressão respiratória'};
  const W=[100,80,60,40,30,20,8];
  /* fármacos: campos com peso decrescente */
  const FD=F.map(f=>{ const ea=f.efeitos_adversos||{};
    const campos=[f.nome, arr(f.nomes_comerciais).join(' · '), arr(f.sinonimos).join(' '), clsName(f.classe)+' '+(f.subclasse||''),
      arr(f.indicacoes).map(i=>i.condicao+(i.grupo?' ('+i.grupo+')':'')).join(' · '),
      [].concat(...['muito_comuns','comuns','raros_graves'].map(k=>arr(ea[k]))).concat(Object.entries(f.perfil||{}).filter(([,v])=>v>=2).map(([k])=>PERFIL_W[k]||'')).join(' · '),
      arr((f.clinica||{}).resumo).join(' ')];
    return {f,raw:campos,txt:campos.map(pad)}; });
  const ROT=['Nome','Nome comercial','Sinônimo','Classe','Indicação','Efeito adverso','Resumo'];
  /* demais tipos: documentos genéricos */
  const DOCS=[];
  const doc=(tipo,t,sub,href,campos)=>DOCS.push({tipo,t,sub,href,raw:campos,txt:campos.map(pad)});
  const DC=D.condicoes||{};
  Object.keys(COND).forEach(g=>doc('cond',g,`${COND[g].length} fármacos`+((DC[g]||{}).area?' · '+DC[g].area:''),'#condicao-'+slugCond(g),[g,'',(DC[g]||{}).area||'','']));
  (typeof PSM!=='undefined'?PSM:[]).forEach(m=>{ doc('psi',m.nome,arr(m.siglas).join(', '),'#psicoterapia-'+m.id,[m.nome,arr(m.siglas).join(' '),arr(m.sinonimos).join(' '),arr(m.indicacoes).map(i=>i.condicao).join(' · ')]);
    arr(m.tecnicas).forEach(t=>doc('tec',t.nome,arr(m.siglas)[0]||m.nome,'#psicoterapia-'+m.id+'--t-'+t.id,[t.nome,'',arr(t.tambem_chamada).join(' '),''])); });
  (typeof IVM!=='undefined'?IVM:[]).forEach(m=>doc('iv',m.nome,arr(m.siglas).join(', '),'#intervencao-'+m.id,[m.nome,arr(m.siglas).join(' '),arr(m.sinonimos).join(' '),arr(m.indicacoes).map(i=>i.condicao).join(' · ')]));
  Object.entries(typeof ESC_NOMES!=='undefined'?ESC_NOMES:{}).forEach(([id,n])=>doc('esc',n,'Escala','#escalas-'+id,[n+' '+id,'','','']));
  Object.entries(typeof PE!=='undefined'?PE:{}).forEach(([g,l])=>arr(l).forEach(s=>doc('pe',s.titulo,g+(s.publico?' · '+s.publico:''),'#psico-'+slugCond(g)+'--'+s.id,[s.titulo,s.subtitulo||'',g,''])));
  arr(B.ferramentas).forEach(x=>doc('fer',x.t,x.d,x.href,[x.t,arr(x.palavras).join(' · '),'','']));
  (typeof CLIN!=='undefined'?CLIN:[]).forEach(c=>doc('cli',c.nome,c.grupo||'Fármaco clínico','',[c.nome,'',arr(c.sinonimos).join(' '),'']));
  const DOCID=new Map(); DOCS.forEach((d,i)=>{ if(d.tipo==='cli') DOCID.set(d,(CLIN.find(c=>c.nome===d.t)||{}).id); });
  /* vocabulário para correção de digitação */
  const VS=new Set(), EXIBE=new Map();
  const addV=raw=>String(raw||'').toLowerCase().split(/[^0-9a-zà-öø-ÿ]+/).forEach(w=>{ const n=norm(w); if(n.length>=3&&!/^\d+$/.test(n)){ VS.add(n); if(!EXIBE.has(n)||w!==n) EXIBE.set(n,w); } });
  FD.forEach(d=>d.raw.slice(0,6).forEach(addV)); DOCS.forEach(d=>d.raw.forEach(addV)); arr(B.sinonimos).forEach(g=>g.forEach(addV));
  const VOC=[...VS].sort();
  const temPrefixo=w=>{ let lo=0,hi=VOC.length; while(lo<hi){ const m=(lo+hi)>>1; if(VOC[m]<w) lo=m+1; else hi=m; } return lo<VOC.length&&VOC[lo].startsWith(w); };
  const dist=(a,b,max)=>{ const m=a.length,n=b.length; if(Math.abs(m-n)>max) return max+1; let p2=null,p=Array.from({length:n+1},(_,j)=>j);
    for(let i=1;i<=m;i++){ const c=[i]; let mn=i; for(let j=1;j<=n;j++){ let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) v=Math.min(v,p2[j-2]+1); c.push(v); if(v<mn) mn=v; } if(mn>max) return max+1; p2=p; p=c; } return p[n]; };
  const corrige=w=>{ const max=w.length>=8?2:w.length>=4?1:0; if(!max) return []; let best=max+1, l=[];
    for(const v of VOC){ if(Math.abs(v.length-w.length)>max) continue; const d=dist(w,v,max); if(d<best){ best=d; l=[v]; } else if(d===best&&l.length<4) l.push(v); }
    return best<=max?l:[]; };
  const cache=new Map();
  function analisa(q){
    if(cache.has(q)) return cache.get(q);
    let s=' '+tok(q).filter(w=>!STOP.has(w)).join(' ')+' ';
    const grupos=[], corr=[];
    for(const [p,i] of FR){ const k=' '+p+' '; if(s.includes(k)){ grupos.push({alts:[p],int:SIN[i],orig:p,exato:true}); s=s.split(k).join(' '); } }
    s.trim().split(' ').filter(Boolean).forEach(w=>{
      if(temPrefixo(w)||w.length<4) { grupos.push({alts:[w],int:[],orig:w,exato:true}); return; }
      const c=corrige(w);
      if(!c.length){ grupos.push({alts:[w],int:[],orig:w,exato:true}); return; }
      const alts=new Set(c); c.forEach(x=>FR.forEach(([p,i])=>{ if(p===x) SIN[i].forEach(y=>alts.add(y)); }));
      grupos.push({alts:[],int:[...alts],orig:w,exato:false}); corr.push([w,EXIBE.get(c[0])||c[0]]);
    });
    grupos.forEach(g=>{ const tod=g.alts.concat(g.int); g.pop=Object.keys(POPW).find(k=>tod.some(a=>POPW[k].includes(a)))||null; g.sec=Object.keys(SECW).find(k=>tod.some(a=>SECW[k].includes(a)))||null; g.mod=!!(g.pop||g.sec); });
    const r={grupos,corr}; cache.set(q,r); if(cache.size>60) cache.delete(cache.keys().next().value); return r;
  }
  const melhor=(txts,g)=>{ for(let i=0;i<txts.length;i++){ if(casaG(txts[i],g)) return i; } return -1; };
  function farmacos(q){
    const A=analisa(q); const gs=A.grupos; if(!gs.length) return {res:F.map(f=>({f,score:0})),A};
    const nucleo=gs.filter(g=>!g.mod); const usa=nucleo.length?nucleo:[];
    if(!usa.length){ /* só população ou seção: todos os fármacos com essa orientação */
      const pk=(gs.find(g=>g.pop)||{}).pop;
      if(pk){ const ORD={preferencial:0,aceitavel:1,cautela:2,evitar:3,contraindicado:4}; const rot=(POPS.find(p=>p[0]===pk)||[])[1]||pk;
        const res=F.filter(f=>(f.populacoes||{})[pk]).map(f=>{ const p=f.populacoes[pk]; const o=typeof p==='string'?{texto:p}:p; return {f,score:100-(ORD[o.nivel]??5),why:`${rot}: ${o.nivel==='aceitavel'?'aceitável':(o.nivel||'ver ficha')}${o.texto?'. '+String(o.texto).slice(0,90):''}`,alvo:'populacoes~'+pk}; });
        return {res:res.sort((a,b)=>b.score-a.score||a.f.nome.localeCompare(b.f.nome,'pt')),A,pop:pk}; }
      return {res:[],A};
    }
    const res=[];
    FD.forEach(({f,raw,txt})=>{ let score=0, why=null, ok=true, nome=true;
      usa.forEach((g,gi)=>{ const i=melhor(txt,g); if(i<0){ ok=false; return; } if(i>2) nome=false; score+=W[i]*(g.exato?1:.85);
        if(gi===0&&i>=3&&i<6){ const hit=raw[i].split(' · ').find(p=>casaG(pad(p),g)); why=ROT[i]+': '+(hit||raw[i]).slice(0,90); } });
      if(!ok) return;
      const nq=frase(q); if(txt[0].startsWith(' '+nq)) score+=40;
      res.push({f,score,why,nome});
    });
    return {res:res.sort((a,b)=>b.score-a.score||a.f.nome.localeCompare(b.f.nome,'pt')),A};
  }
  function outros(q){
    const A=analisa(q); const gs=A.grupos; const out={}; if(!gs.length) return out;
    DOCS.forEach(d=>{ let score=0, ok=true; gs.forEach(g=>{ const i=melhor(d.txt,g); if(i<0) ok=false; else score+=W[i]*(g.exato?1:.85); }); if(ok) (out[d.tipo]=out[d.tipo]||[]).push({d,score}); });
    Object.values(out).forEach(l=>l.sort((a,b)=>b.score-a.score||a.d.t.localeCompare(b.d.t,'pt')));
    return out;
  }
  /* itens citados pelo nome, para o atalho de interação */
  function porNome(q){
    const A=analisa(q); const ids=[];
    A.grupos.filter(g=>!g.mod).forEach(g=>{ const f=F.find(f=>{ const t=pad(f.nome+' '+arr(f.nomes_comerciais).join(' ')+' '+arr(f.sinonimos).join(' ')); return g.alts.some(a=>a.length>=4&&casa(t,a))||g.int.some(a=>a.length>=4&&inteira(t,a)); })
      || (typeof CLIN!=='undefined'?CLIN:[]).find(c=>{ const t=pad(c.nome+' '+arr(c.sinonimos).join(' ')); return g.alts.some(a=>a.length>=4&&casa(t,a))||g.int.some(a=>a.length>=4&&inteira(t,a)); });
      if(f&&!ids.includes(f.id)) ids.push(f.id); });
    return ids;
  }
  return {analisa,farmacos,outros,porNome,pad,casa,cliId:d=>DOCID.get(d)};
})();

/* substitui a busca antiga: mesma forma de retorno ({f,score,why}) */
function buscar(q){ return BQ.farmacos(q).res; }


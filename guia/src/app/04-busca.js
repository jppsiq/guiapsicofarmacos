/* ---------- BUSCA ---------- */
const IDX = F.map(f=>{
  const campos = [
    ['Nome', f.nome], ['Nome comercial', arr(f.nomes_comerciais).join(' · ')], ['Classe', clsName(f.classe)+' '+(f.subclasse||'')],
    ['Indicação', arr(f.indicacoes).map(i=>i.condicao+(i.grupo&&norm(i.grupo)!==norm(i.condicao)?' ('+i.grupo+')':'')).join(' · ')],
    ['Efeito adverso', [].concat(...['muito_comuns','comuns','raros_graves'].map(k=>arr((f.efeitos_adversos||{})[k]))).join(' · ')],
    ['Sinônimo', arr(f.sinonimos).join(' ')]
  ];
  return {f, campos: campos.map(([l,v])=>[l,String(v||''),norm(v)])};
});
function buscarBase(q){
  const nq=norm(q).trim(); if(!nq) return F.map(f=>({f,score:0}));
  const terms=nq.split(/\s+/);
  const res=[];
  IDX.forEach(({f,campos})=>{
    let score=0, why=null;
    const ok = terms.every(t=>campos.some(c=>c[2].includes(t)));
    if(!ok) return;
    campos.forEach(([l,v,n],i)=>{ if(n.includes(nq)){ const w=[100,80,40,30,20,60][i]+(n.startsWith(nq)?20:0); if(w>score){score=w; if(i>=2&&i!==5){ const parts=v.split(' · '); const hit=parts.find(p=>norm(p).includes(nq)); why=l+': '+(hit||v).slice(0,90);} else why=null; } } });
    if(!score) score=10;
    res.push({f,score,why});
  });
  return res.sort((a,b)=>b.score-a.score||a.f.nome.localeCompare(b.f.nome,'pt'));
}


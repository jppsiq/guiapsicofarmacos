/* =====================================================================
   FIGURAS EM PÉ
   Cada figura conceitual sai em duas versões: a do computador, em SVG, e a do celular, em blocos de texto
   com letra de leitura. A segunda usa as mesmas chamadas (FG.box, FG.ciclo, FG.hub...), que em modo celular
   guardam o conteúdo em vez de desenhar. Curvas são redesenhadas em 350 de largura; o rótulo que não cabe
   desce para a legenda, com a cor da linha.
   ===================================================================== */
function fgCabe(x,t,c,anc,fs){
  const G=FG.G, W=G.w; if(!W){ G.s.push({k:'t',x,t,c}); return true; }
  const w=String(t).length*fs*.53, e=anc==='start'?x:anc==='end'?x-w:x-w/2;
  if(e>=1&&e+w<=W-1&&w<=W*.68) return true;
  G.leg.push([t,c]); return false;
}
const fpTx=t=>Array.isArray(t)?`<b>${esc(t[0])}</b>${t[1]?`<span>${esc(t[1])}</span>`:''}`:`<b>${esc(t)}</b>`;
const fpCx=(t,c,n)=>`<div class="fp-b ${c||''}">${n!=null?`<i>${n}</i>`:''}<div>${fpTx(t)}</div></div>`;
const FP_SETA='<div class="fp-s" aria-hidden="true"></div>';
const fpNota=t=>`<p class="fp-nota">${esc(t)}</p>`;
const FP={
  ciclo:({it,o})=>`<div class="fp-ciclo">${it.map((t,i)=>fpCx(t,i===0?(o.c0||'a'):(o.cs||''))).join(FP_SETA)}<div class="fp-volta">e o ciclo recomeça</div></div>`,
  hub:({centro,it,o})=>`<div class="fp-hub">${fpCx(centro,'f')}<div class="fp-raios">${it.map((t,i)=>fpCx(t,o.cls?o.cls[i]:'a')).join('')}</div></div>`,
  passos:({it,o})=>`<div class="fp-passos">${it.map((t,i)=>fpCx(t,o.cls?o.cls[i]:(i===0?'a':''),i+1)).join('')}</div>${o.pe?fpNota(o.pe):''}`,
  lista:({it,c,pe,hora})=>`<div class="fp-lista${hora?' hora':''}">${it.map((t,i)=>fpCx(t,(c||{})[i]||'')).join('')}</div>${pe?fpNota(pe):''}`,
  cols:({cols})=>cols.map(([t,c,it])=>`<div class="fp-grupo ${c}"><b>${esc(t)}</b><ul>${it.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join(''),
  desenho:({vb,s})=>`<svg viewBox="${vb}" class="fg" role="presentation">${s}</svg>`,
  escada:({itens,o})=>`<div class="fp-esc">${itens.slice().reverse().map(([t,v],i)=>`<div class="fp-d" style="--i:${i}"><i>${v<10&&(o.esc===' ')?itens.length-i:v}</i><span>${esc(t)}</span></div>`).join('')}</div>${fpNota(o.rod||'comece pelo degrau de baixo e suba quando a ansiedade cair pela metade')}`,
  gantt:({linhas,o})=>{ const lo=o.log?Math.log10(o.min):o.min, hi=o.log?Math.log10(o.max):o.max, X=v=>Math.max(0,Math.min(100,((o.log?Math.log10(v):v)-lo)/(hi-lo)*100));
    const tk=o.ticks||[], dist=100/tk.length<16?16:12; let ult=-99; const eixo=tk.filter(([v],i)=>{ const x=X(v); if(x-ult<dist&&i!==tk.length-1) return false; if(i===tk.length-1&&x-ult<dist) return false; ult=x; return true; });
    return `<div class="fp-tempo">${linhas.map(([t,a,b,c,n])=>`<div class="fp-l"><b>${esc(t)}</b>${n?`<span>${esc(n)}</span>`:''}<div class="fp-tr"><i class="${c||'a'}" style="left:${X(a).toFixed(1)}%;width:${Math.max(2.5,X(b)-X(a)).toFixed(1)}%"></i></div></div>`).join('')}<div class="fp-eixo">${eixo.map(([v,t])=>{ const x=X(v); return `<span style="left:${x.toFixed(1)}%" class="${x<4?'i':x>94?'f':''}">${esc(t)}</span>`; }).join('')}</div>${o.eixo?fpNota(o.eixo):''}</div>`; }
};
/* caixas e setas soltas: segue a ordem em que a figura foi escrita, que é a ordem de leitura */
function fpCaixas(l){
  const N=l.filter(x=>x.k==='box'), dist=(n,x,y)=>Math.hypot(Math.max(n.x-x,0,x-n.x-n.w),Math.max(n.y-y,0,y-n.y-n.h)), perto=(x,y)=>{ let b=null,m=34; N.forEach((n,i)=>{ const d=dist(n,x,y); if(d<m){ m=d; b=i; } }); return b; };
  const E=l.filter(x=>x.k==='seta').map(s=>[perto(s.x1,s.y1),perto(s.x2,s.y2)]).filter(([a,b])=>a!=null&&b!=null&&a!==b), pais=j=>E.filter(e=>e[1]===j&&e[0]<j).map(e=>e[0]);
  let h='', i=-1;
  l.forEach(x=>{
    if(x.k==='t'){ h+=fpNota(x.t); return; }
    if(x.k!=='box') return;
    i++; const p=pais(i), irmao=i>0&&p.length&&pais(i-1).some(q=>p.includes(q));
    if(i&&p.length&&!irmao) h+=FP_SETA;
    const volta=E.filter(e=>e[0]===i&&e[1]<i).map(e=>[].concat(N[e[1]].t)[0]);
    h+=fpCx(x.t,(x.c||'')+(irmao?' ir':''))+(volta.length?`<p class="fp-nota">age sobre: ${esc(volta.join(' e '))}</p>`:'');
  });
  return `<div class="fp-cx">${h}</div>`;
}
function fgEmPe(W,H,body,label){
  const G=FG.G; FG.G={s:[],leg:[],w:0};
  if(G.w){ const m=FG.svgPc(G.w,H,body,label).replace(/fg-ar/g,'fg-cl');
    return m+(G.leg.length?`<ul class="fp-leg">${G.leg.map(([t,c])=>`<li class="${c||'n'}">${esc(t)}</li>`).join('')}</ul>`:''); }
  const s=G.s, gr=s.filter(x=>FP[x.k]); if(!gr.length&&s.filter(x=>x.k==='box').length<2) return '';
  /* títulos escritos antes de grupos lado a lado: um para cada */
  const p0=s.findIndex(x=>FP[x.k]), tit=s.slice(0,p0<0?0:p0).filter(x=>x.k==='t'), par=gr.length>1&&tit.length===gr.length;
  let h='', solto=[], ig=0; const fecha=()=>{ if(solto.some(x=>x.k==='box')||solto.length) h+=fpCaixas(solto); solto=[]; };
  s.forEach(x=>{ if(FP[x.k]){ if(par){ solto=solto.filter(y=>y.k!=='t'); } fecha(); if(par) h+=`<p class="fp-tit">${esc(tit[ig].t)}</p>`; ig++; h+=FP[x.k](x); } else solto.push(x); });
  fecha();
  return `<div class="fp" role="group" aria-label="${esc(label||'')}">${h}</div>`;
}
/* roda a figura nos dois modos e junta as versões */
function fgDuas(fn){
  if(FG.cel) return fn();
  const pc=fn(); if(!pc||pc.includes('class="fg-cel"')) return pc;
  let cel=''; FG.cel=true; FG.G={s:[],leg:[],w:0};
  try{ cel=fn()||''; }catch(e){ console.warn('figura em pé',e); cel=''; } FG.cel=false; FG.G=null;
  if(!cel||cel===pc) return pc;
  const v=x=>`<div class="fg-pc">${x}</div><div class="fg-cel">${cel}</div>`, a='<div class="il-fig-s">', i=pc.indexOf(a);
  if(i<0) return v(pc);
  const f=pc.indexOf('</svg></div>',i); return f<0?pc:pc.slice(0,i+a.length)+v(pc.slice(i+a.length,f+6))+pc.slice(f+6);
}
/* no material do paciente, listas de passos e raios ficam em blocos também no papel: a letra não encolhe */
function fgBlocos(fn){ if(FG.cel) return fn(); let cel=''; FG.cel=true; FG.G={s:[],leg:[],w:0}; try{ cel=fn()||''; }catch(e){ cel=''; } FG.cel=false; FG.G=null;
  return cel.startsWith('<div class="fp"')&&!cel.includes('fp-ciclo')?cel:fgDuas(fn); }
Object.keys(PE_FIG).forEach(k=>{ const f=PE_FIG[k]; PE_FIG[k]=()=>fgBlocos(f); });
[FIG_PS,FIG_TEC,FIG_COND].forEach(o=>Object.keys(o).forEach(k=>{ const f=o[k]; o[k]=()=>fgDuas(f); }));

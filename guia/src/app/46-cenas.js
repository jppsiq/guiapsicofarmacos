/* ---------- CENAS DESENHADAS ----------
   Pessoas, cérebro e neurônio vêm de dados/figuras/cenas.json: contornos traçados de modelos anatômicos.
   A página guarda só as medidas; o traço chega em arquivo à parte e é encaixado quando está pronto.
   Em cima do desenho entram marcas (números com fio até o ponto) e a legenda fica em texto, ao lado ou embaixo. */
const CN=D.cenas||{};
const cnFmt=v=>+(+v).toFixed(1);
/* traço de uma cena; t = transformação, para compor duas cenas num mesmo desenho */
function cnG(n,t){ const c=CN[n]; return `<g data-cena="${n}"${c&&c.s?'':' data-falta="1"'}${t?` transform="${t}"`:''}>${c&&c.s||''}</g>`; }
/* cena com marcas. o: {alt, max, corte:[x,y,w,h], borda:[cima,direita,baixo,esquerda], antes, extra, marcas:[{p,d,n}], cls} */
function cena(n,o){ o=o||{}; const c=CN[n]; if(!c) return ''; const b=o.borda||[2,2,2,2];
  const [vx,vy,vw,vh]=o.corte||[-b[3],-b[0],c.w+b[1]+b[3],c.h+b[0]+b[2]];
  return cnQuadro([vx,vy,vw,vh],(o.antes||'')+cnG(n)+(typeof o.extra==='function'?o.extra(c.p):o.extra||''),{...o,pts:c.p}); }
function cnQuadro([vx,vy,vw,vh],dentro,o){ o=o||{}; const P=o.pts||{}; let fios='', num='';
  arr(o.marcas).forEach((m,i)=>{ const [x,y]=Array.isArray(m.p)?m.p:P[m.p]||[0,0], [dx,dy]=m.d||[0,0], X=x+dx, Y=y+dy, t=m.n!==undefined?m.n:i+1;
    if(dx||dy) fios+=`<path class="cn-fio" d="M${cnFmt(x)} ${cnFmt(y)}L${cnFmt(X)} ${cnFmt(Y)}"/><circle class="cn-pt" cx="${cnFmt(x)}" cy="${cnFmt(y)}" r="${cnFmt(vw/110)}"/>`;
    num+=`<i class="${m.c||''}" style="left:${cnFmt((X-vx)/vw*100)}%;top:${cnFmt((Y-vy)/vh*100)}%">${t}</i>`; });
  return `<div class="cena ${o.cls||''}" style="max-width:${o.max||Math.round(vw*1.35)}px"><svg viewBox="${[vx,vy,vw,vh].map(cnFmt).join(' ')}" ${o.alt?`role="img" aria-label="${esc(o.alt)}"`:'aria-hidden="true"'} focusable="false">${dentro}${fios}</svg>${num?`<span class="cn-n" aria-hidden="true">${num}</span>`:''}</div>`; }
/* legenda numerada: [título, texto] ou [título, texto, símbolo] */
const cnLeg=(l,cls)=>`<ol class="cn-l ${cls||''}">${l.map((x,i)=>`<li><i aria-hidden="true">${x[2]!==undefined?x[2]:i+1}</i><span>${x[0]?`<b>${x[0]}</b>${/^[:,;]/.test(x[1]||'')?'':' '}`:''}${x[1]||''}</span></li>`).join('')}</ol>`;
/* desenho de um lado, legenda do outro (embaixo no celular) */
const cnDuo=(desenho,lado,cls)=>`<div class="cn ${cls||''}">${desenho}<div class="cn-t">${lado}</div></div>`;
/* cartões lado a lado, cada um com desenho e texto */
const cnCols=(l,cls)=>`<div class="cn-cols ${cls||''}" style="--n:${l.length}">${l.map(c=>`<div class="cn-col">${c.t?`<p class="cn-tit">${c.t}</p>`:''}${c.d||''}${c.x?`<p>${c.x}</p>`:''}${arr(c.l).length?`<ul>${c.l.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${c.fim||''}</div>`).join('')}</div>`;
/* etapas em sequência: em linha no computador, em coluna no celular */
const cnPassos=l=>`<ol class="cn-passos" style="--n:${l.length}">${l.map(x=>`<li class="${x[2]||''}"><b>${x[0]}</b>${x[1]?`<span>${x[1]}</span>`:''}</li>`).join('')}</ol>`;
/* cadeia de caixas ligadas por setas, de cima para baixo */
const cnCadeia=l=>`<div class="fp cn-cad">${l.map(x=>`<div class="fp-b ${x[2]||''}"><div><b>${x[0]}</b>${x[1]?`<span>${x[1]}</span>`:''}</div></div>`).join('<div class="fp-s" aria-hidden="true"></div>')}</div>`;
/* barras no tempo ou em escala: linhas [rótulo, início, fim, texto, classe], eixo [[valor, rótulo]] */
const cnBarras=(l,max,eixo,o)=>{ o=o||{}; const p=v=>cnFmt(v/max*100); return `<div class="fp cn-bar">${l.map(x=>`<div class="fp-l"><b>${x[0]}</b>${x[3]?`<span>${x[3]}</span>`:''}<div class="fp-tr">${(Array.isArray(x[1])?x[1]:[[x[1],x[2],x[4]]]).map(([a,b,c])=>`<i class="${c||''}" style="left:${p(a)}%;width:${p(b-a)}%"></i>`).join('')}</div></div>`).join('')}<div class="fp-eixo">${eixo.map(([v,t],i)=>`<span class="${v<=max*.03?'i':v>=max*.97?'f':''}" style="left:${p(v)}%">${t}</span>`).join('')}</div>${o.nota?`<p class="fp-nota">${o.nota}</p>`:''}</div>`; };
/* gráfico desenhado em duas larguras */
const cnDuas=fn=>`<div class="fg-pc">${fn(640,false)}</div><div class="fg-cel">${fn(350,true)}</div>`;
const cnNota=t=>`<p class="cn-nota">${t}</p>`;
const cnCurva=(f,n)=>{ let s=''; for(let i=0;i<=(n||80);i++){ const [x,y]=f(i/(n||80)); s+=(i?'L':'M')+cnFmt(x)+' '+cnFmt(y); } return s; };
/* seta curva entre dois pontos, com ponta própria */
function cnSeta(x1,y1,x2,y2,k,cls){ const mx=(x1+x2)/2-(y2-y1)*(k||0), my=(y1+y2)/2+(x2-x1)*(k||0), a=Math.atan2(y2-my,x2-mx), h=7;
  return `<path class="cn-s ${cls||''}" d="M${cnFmt(x1)} ${cnFmt(y1)}Q${cnFmt(mx)} ${cnFmt(my)} ${cnFmt(x2-Math.cos(a)*4)} ${cnFmt(y2-Math.sin(a)*4)}"/><path class="cn-sp ${cls||''}" d="M${cnFmt(x2)} ${cnFmt(y2)}L${cnFmt(x2-h*Math.cos(a-.45))} ${cnFmt(y2-h*Math.sin(a-.45))}L${cnFmt(x2-h*Math.cos(a+.45))} ${cnFmt(y2-h*Math.sin(a+.45))}Z"/>`; }
/* encaixa o traço nas cenas que já estão na tela */
function cnPreenche(){ document.querySelectorAll('g[data-falta]').forEach(g=>{ const c=CN[g.dataset.cena]; if(c&&c.s){ g.innerHTML=c.s; g.removeAttribute('data-falta'); } }); }
(function(){ if(typeof MutationObserver==='undefined') return; let fila=0;
  const ve=()=>{ fila=0; if(!document.querySelector('g[data-falta]')) return; if(areaPronta('figuras')) cnPreenche(); else carregaArea('figuras').then(cnPreenche).catch(()=>{}); };
  const pede=()=>{ if(!fila) fila=requestAnimationFrame(ve); };
  const liga=()=>{ new MutationObserver(pede).observe(document.body,{childList:true,subtree:true}); pede(); };
  if(document.body) liga(); else document.addEventListener('DOMContentLoaded',liga);
})();

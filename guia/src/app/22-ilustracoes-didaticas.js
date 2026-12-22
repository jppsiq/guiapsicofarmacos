/* =====================================================================
   ILUSTRAÇÕES DIDÁTICAS GERADAS DOS DADOS
   fármacos: sinapse automática, curva de concentração, perfil de efeitos com média da classe, mapa do metabolismo
   condições: mapa da conduta, linha do tempo das fases, escolha por perfil
   psicoterapias: formato em números, linha do tempo do roteiro, consulta em minutos, mapa de evidência
   ===================================================================== */
const ilFig=(svg,cap,cls)=>svg?`<figure class="il-fig ${cls||''}"><div class="il-fig-s">${svg}</div>${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`:'';

/* ---------- fármacos: sinapse a partir do perfil de afinidade ---------- */
const IL_PRE=/^(SERT|NET|DAT|SERT\/NET|NET\/DAT|NET \(|α2|5-HT1B|5-HT1D|Canal)/;
const IL_INT=/^(VMAT2|MAO|GABA transaminase|Dopamina β)/;
const IL_FORA=/^(ALDH|AMPK|GLP-1R|GIPR|Aβ|Protofibrilas|Receptor nuclear|RyR1|HDAC|GSK|IMPase|NOS|Anidrase|hERG|Trocador|Dopamina$|Glutamato$|5-HT\/α)/;
function ilNT(al){
  const t=al.join(' '), out=[];
  if(/SERT|5-HT/.test(t)) out.push('serotonina');
  if(/\bD[1-4]\b|DAT|Dopamina/.test(t)) out.push('dopamina');
  if(/NET|α1|α2|β1|β2/.test(t)) out.push('noradrenalina');
  if(/GABA/.test(t)) out.push('GABA');
  if(/NMDA|AMPA|mGlu|Glutamato/.test(t)) out.push('glutamato');
  if(/AChE|BuChE|nicot|M1/.test(t)) out.push('acetilcolina');
  if(/OX[12]R/.test(t)) out.push('orexina');
  if(/MT[12]/.test(t)) out.push('melatonina');
  if(/μ|κ|δ/.test(t)) out.push('opioides endógenos');
  if(/H1/.test(t)&&out.length<2) out.push('histamina');
  return out.slice(0,3).join(', ').replace(/^./,c=>c.toUpperCase());
}
function diagAuto(f){
  const af=arr((f.farmacodinamica||{}).afinidade).filter(a=>a&&a.alvo&&!IL_FORA.test(a.alvo));
  if(!af.length) return null;
  let sel=af.filter(a=>(+a.intensidade||0)>=2); if(sel.length<2) sel=af.slice().sort((a,b)=>(b.intensidade||0)-(a.intensidade||0)).slice(0,3);
  sel=sel.slice().sort((a,b)=>(b.intensidade||0)-(a.intensidade||0));
  const curto=e=>String(e||'').replace('modulação alostérica positiva','modulação positiva').replace('inibição pseudoirreversível','inibição').replace(/inibição (reversível|irreversível)/,'inibição');
  const alvos=[]; let np=0, ni=0, nq=0;
  sel.forEach(a=>{ const local=IL_PRE.test(a.alvo)?'pre':IL_INT.test(a.alvo)?'pre-interno':'pos';
    if(local==='pre'&&np++>=3) return; if(local==='pre-interno'&&ni++>=2) return; if(local==='pos'&&nq++>=5) return;
    alvos.push({alvo:a.alvo.replace(/ \(.*\)$/,''),efeito:curto(a.acao),local}); });
  if(!alvos.length) return null;
  return {nt:ilNT(alvos.map(a=>a.alvo)),alvos,legenda:'Esquema dos principais alvos, gerado do perfil de afinidade desta ficha. Alvos de neurotransmissores diferentes aparecem reunidos numa mesma sinapse para fins didáticos; hexágonos marcam o fármaco no alvo e a cor indica o tipo de ação.'};
}

/* ---------- fármacos: curva de concentração ---------- */
function ilHoras(s){
  s=String(s||'').replace(/(\d),(\d)/g,'$1.$2');
  const m=s.match(/(\d+(?:\.\d+)?)(?:\s*(?:a|-|–|e)\s*(\d+(?:\.\d+)?))?\s*(minutos?|min\b|horas?|h\b|dias?|semanas?|mes(?:es)?)/i);
  if(!m) return null; const v=m[2]?(+m[1]+ +m[2])/2:+m[1]; const u=m[3].toLowerCase();
  return v*(u.startsWith('min')?1/60:u.startsWith('h')?1:u.startsWith('d')?24:u.startsWith('sem')?168:720);
}
function ilDur(h){
  const r=x=>{ const v=x>=10?Math.round(x):Math.round(x*10)/10; return String(v).replace('.',','); };
  if(h<1) return r(h*60)+' min'; if(h<48) return r(h)+' h'; if(h<24*21) return r(h/24)+' dias'; return r(h/168)+' semanas';
}
const IL_DEPOT=/pamoato|palmitato|decanoato|enantato|-lp$|depot|deposito/;
function pkCurva(f){
  const fk=f.farmacocinetica||{}; if(IL_DEPOT.test(f.id)) return '';
  const th0=ilHoras(fk.meia_vida); if(!th0||th0>24*10||th0<.2) return '';
  const eqh=ilHoras(fk.equilibrio), efetiva=!!(eqh&&eqh>7.5*th0); const th=efetiva?eqh/5:th0;
  let tmax=ilHoras(fk.pico); const ke=Math.LN2/th;
  let ka=ke*6;
  if(tmax&&tmax<th/Math.LN2*.98){ let lo=ke*1.0001, hi=400; const T=k=>Math.log(k/ke)/(k-ke);
    for(let i=0;i<80;i++){ const mid=(lo+hi)/2; if(T(mid)>tmax) lo=mid; else hi=mid; } ka=(lo+hi)/2; }
  const unica=/não se aplica|nao se aplica/i.test(fk.equilibrio||'');
  const tau=24, ndoses=unica?1:Math.max(3,Math.ceil(5*th/tau)+1), tStop=(ndoses-1)*tau, T=unica?Math.max(5*th,tmax*3||0):tStop+tau+5*th;
  const C=t=>{ let c=0; for(let n=0;n<ndoses;n++){ const d=t-n*tau; if(d>0) c+=(Math.exp(-ke*d)-Math.exp(-ka*d)); } return c; };
  const N=320, pts=[]; let max=0; for(let i=0;i<=N;i++){ const t=T*i/N, c=C(t); pts.push([t,c]); if(c>max) max=c; }
  const W=640,H=unica?220:250,l=44,r=16,tp=unica?24:58,b=40, X=t=>l+(W-l-r)*t/T, Y=c=>H-b-(H-b-tp)*c/max;
  const div=T<=96?{u:1,n:'horas'}:T<=24*70?{u:24,n:'dias'}:{u:168,n:'semanas'};
  let passo=div.u, nTicks=T/div.u; const alvo=8; const mult=[1,2,3,4,6,7,10,12,14,20,24,30,48,50,100]; for(const m of mult){ if(nTicks/m<=alvo){ passo=div.u*m; break; } }
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Curva de concentração plasmática de ${esc(f.nome)}"><defs><marker id="il-b1" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M5 0V10" class="il-tick"/></marker></defs>`;
  for(let t=0;t<=T+1e-6;t+=passo){ const x=X(t); s+=`<line x1="${x}" y1="${tp}" x2="${x}" y2="${H-b}" class="il-grade"/><text x="${x}" y="${H-b+16}" text-anchor="middle" class="il-eixo">${Math.round(t/div.u)}</text>`; }
  s+=`<text x="${(l+W-r)/2}" y="${H-6}" text-anchor="middle" class="il-eixo">${div.n}</text>`;
  s+=`<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="il-base"/><text x="${l-8}" y="${tp+4}" text-anchor="end" class="il-eixo">alto</text><text x="${l-8}" y="${H-b}" text-anchor="end" class="il-eixo">0</text>`;
  const chave=(x1,x2,y,txt,cls)=>{ const w=x2-x1, mid=(x1+x2)/2; const anc=w<150?(mid<W/2?'start':'end'):'middle'; const tx=anc==='middle'?mid:anc==='start'?x1:x2;
    return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="il-chave ${cls||''}" marker-start="url(#il-b1)" marker-end="url(#il-b1)"/><text x="${tx}" y="${y-6}" text-anchor="${anc}" class="il-rot">${txt}</text>`; };
  if(!unica){ const ss=pts.filter(([t])=>t>tStop-tau&&t<=tStop); const cm=ss.reduce((a,[,c])=>a+c,0)/Math.max(1,ss.length);
    const tE=Math.min(5*th,tStop);
    s+=`<rect x="${X(tE)}" y="${tp}" width="${Math.max(0,X(tStop)-X(tE))}" height="${H-b-tp}" class="il-faixa"/>`;
    s+=`<line x1="${X(0)}" y1="${Y(cm)}" x2="${X(tStop)}" y2="${Y(cm)}" class="il-media"/>`;
    s+=`<line x1="${X(tStop)}" y1="${tp-4}" x2="${X(tStop)}" y2="${H-b}" class="il-marco"/>`;
    s+=chave(X(0),X(tE),20,`até o equilíbrio: ≈ ${ilDur(5*th)}`,'');
    s+=chave(X(tStop),X(Math.min(T,tStop+5*th)),44,`eliminação após a última dose: ≈ ${ilDur(5*th)}`,'b'); }
  s+=`<path d="${pts.map(([t,c],i)=>(i?'L':'M')+X(t).toFixed(1)+' '+Y(c).toFixed(1)).join(' ')}" class="il-linha"/>`;
  if(tmax){ const c1=C(tmax); s+=`<line x1="${X(tmax)}" y1="${Y(c1)}" x2="${X(tmax)}" y2="${H-b}" class="il-marco"/><circle cx="${X(tmax)}" cy="${Y(c1)}" r="4" class="il-pt"/>`; const tw=70, baixo=pts.filter(([t])=>X(t)>=X(tmax)&&X(t)<=X(tmax)+tw).some(([,c])=>Y(c)>H-b-22); s+=baixo?`<text x="${l+6}" y="${tp+14}" class="il-rot2 il-halo">pico de cada dose: ${ilDur(tmax)}</text>`:`<text x="${X(tmax)+5}" y="${H-b-6}" class="il-rot2 il-halo">pico ${ilDur(tmax)}</text>`; }
  if(unica){ const t2=(tmax||0)+th, perto=tmax&&X(t2)-X(tmax)<100; s+=`<line x1="${X(t2)}" y1="${Y(C(t2))}" x2="${X(t2)}" y2="${H-b}" class="il-marco"/><text x="${X(t2)+5}" y="${H-b-(perto?24:6)}" class="il-rot2 il-halo">meia-vida ${ilDur(th)}</text>`; }
  s+='</svg>';
  const cap=unica?`<b>Uma dose.</b> Subida até o pico e queda pela meia-vida (${ilDur(th)}). Esquema calculado a partir do pico e da meia-vida desta ficha; não substitui dados de bula.`
    :`<b>Do início ao equilíbrio e à suspensão.</b> Uma dose a cada 24 horas: os níveis sobem e se estabilizam em cerca de 5 meias-vidas; após a última dose, caem no mesmo intervalo. ${efetiva?`Meia-vida efetiva usada: ${ilDur(th)}, para refletir o equilíbrio informado na ficha (${esc(fk.equilibrio.replace(/\.$/,''))}), prolongado por metabólito ativo`:`Meia-vida usada: ${ilDur(th)}`}${!efetiva&&fk.metabolitos_ativos&&!/^n[aã]o|nenhum/i.test(fk.metabolitos_ativos)?'; metabólitos ativos podem prolongar o efeito':''}. Esquema ilustrativo, sem escala de concentração.`;
  return ilFig(s,cap,'il-pk');
}

/* ---------- fármacos: mapa do metabolismo ---------- */
function metabSVG(f){
  const c=((f.farmacocinetica||{}).cyp)||{}; const sub=arr(c.substrato), subm=arr(c.substrato_menor), inb=c.inibe||{}, ind=c.induz||{};
  const E=[...sub.map(e=>[e,'p']),...subm.filter(e=>!sub.includes(e)).map(e=>[e,'m'])].slice(0,6);
  const A=[...Object.entries(inb).map(([e,v])=>[e,'i',v]),...Object.entries(ind).map(([e,v])=>[e,'d',v])].slice(0,6);
  if(!E.length&&!A.length) return '';
  const F={fraco:'fraco',fraca:'fraco',w:'fraco',moderado:'moderado',moderada:'moderado',m:'moderado',forte:'forte',s:'forte'};
  const rows=Math.max(E.length,A.length,1), W=640, H=Math.max(150,rows*44+60), cx=W/2, cy=H/2+8, PW=150;
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa do metabolismo de ${esc(f.nome)}"><defs><marker id="il-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="il-ponta"/></marker><marker id="il-bar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M5 0V10" class="il-trava"/></marker></defs>`;
  s+=`<text x="${20+PW/2}" y="20" text-anchor="middle" class="il-tit">metabolizado por</text><text x="${W-20-PW/2}" y="20" text-anchor="middle" class="il-tit">age sobre</text>`;
  s+=`<rect x="${cx-74}" y="${cy-24}" width="148" height="48" rx="24" class="il-cent"/><text x="${cx}" y="${cy+5}" text-anchor="middle" class="il-cent-t">${esc(f.nome.length>18?f.nome.slice(0,17)+'…':f.nome)}</text>`;
  const yE=i=>cy-((E.length-1)*44)/2+i*44, yA=i=>cy-((A.length-1)*44)/2+i*44;
  E.forEach(([e,t],i)=>{ const y=yE(i); s+=`<rect x="20" y="${y-16}" width="${PW}" height="32" rx="16" class="il-enz ${t}"/><text x="${20+PW/2}" y="${y+4.5}" text-anchor="middle" class="il-enz-t">${esc(e)} <tspan class="il-enz-s">· ${t==='p'?'principal':'menor'}</tspan></text>`;
    s+=`<path d="M${cx-76} ${cy+(y-cy)*.25} C ${cx-120} ${cy+(y-cy)*.25}, ${20+PW+44} ${y}, ${20+PW+4} ${y}" class="il-seta ${t}" marker-end="url(#il-ar)"/>`; });
  A.forEach(([e,t,v],i)=>{ const y=yA(i); s+=`<rect x="${W-20-PW}" y="${y-16}" width="${PW}" height="32" rx="16" class="il-enz ${t==='i'?'inb':'ind'}"/><text x="${W-20-PW/2}" y="${y+4.5}" text-anchor="middle" class="il-enz-t">${esc(e)} <tspan class="il-enz-s">· ${t==='i'?'inibe':'induz'}${F[v]?' '+F[v]:''}</tspan></text>`;
    s+=`<path d="M${cx+76} ${cy+(y-cy)*.25} C ${cx+120} ${cy+(y-cy)*.25}, ${W-20-PW-44} ${y}, ${W-20-PW-6} ${y}" class="il-seta ${t==='i'?'inb':'ind'}" marker-end="url(#${t==='i'?'il-bar':'il-ar'})"/>`; });
  if(!E.length) s+=`<text x="${20+PW/2}" y="${cy+4}" text-anchor="middle" class="il-mini">sem via CYP relevante</text>`;
  if(!A.length) s+=`<text x="${W-20-PW/2}" y="${cy+4}" text-anchor="middle" class="il-mini">sem inibição ou indução relevante</text>`;
  s+='</svg>';
  return ilFig(s,'<b>Como ler.</b> À esquerda, as enzimas que eliminam o fármaco: inibidores delas aumentam os níveis dele; indutores reduzem. À direita, as enzimas que ele inibe ou induz: muda os níveis de outros fármacos que usam essas vias.','il-metab');
}

/* ---------- fármacos: perfil de efeitos com média da classe ---------- */
const IL_MEDIA={};
function ilMediaClasse(cl){
  if(IL_MEDIA[cl]) return IL_MEDIA[cl];
  const fs=F.filter(x=>x.classe===cl&&x.perfil), m={};
  PERFIL.forEach(([k])=>{ const v=fs.map(x=>x.perfil[k]).filter(v=>v!=null); m[k]=v.length?v.reduce((a,b)=>a+b,0)/v.length:null; });
  return IL_MEDIA[cl]=m;
}
function perfilFicha(f){
  const p=f.perfil||{}; const ks=PERFIL.filter(([k])=>p[k]!=null); if(!ks.length) return '';
  const md_=ilMediaClasse(f.classe), cn=clsName(f.classe).toLowerCase();
  const ord=ks.slice().sort((a,b)=>(p[b[0]]-p[a[0]])||((md_[b[0]]||0)-(md_[a[0]]||0)));
  const NV=['ausente','baixo','moderado','alto'];
  return `<figure class="il-fig il-perfil"><div class="il-fig-s"><div class="ilp-h"><span>Efeito</span><span>Intensidade</span><span class="ilp-lg"><i></i>média dos ${esc(cn)}</span></div>${ord.map(([k,l])=>{ const v=p[k], m=md_[k];
    return `<div class="ilp-r n${v}"><span class="ilp-l">${esc(l)}</span><span class="ilp-t" title="${esc(l)}: ${NV[v]||v}${m!=null?' · média da classe '+m.toFixed(1).replace('.',','):''}">${[1,2,3].map(i=>`<i class="${i<=v?'f':''}"></i>`).join('')}${m!=null?`<b class="ilp-m" style="--m:${(m/3*100).toFixed(1)}%"></b>`:''}</span><span class="ilp-v">${NV[v]||''}</span></div>`; }).join('')}</div>
    <figcaption><b>Perfil de efeitos adversos.</b> Escala de 0 a 3 registrada nesta ficha; o traço vertical marca a média dos ${esc(cn)} do guia, para comparar com a classe.</figcaption></figure>`;
}

/* ---------- condições: mapa da conduta ---------- */
const IL_EVD={A:3,B:2,C:1,D:0};
function condMapa(porPapel,slug){
  const cols=porPapel.filter(([p])=>p!=='X'); if(!cols.length) return '';
  return `<figure class="il-fig il-mapa"><div class="ilm-g" style="--n:${Math.min(cols.length,4)}">${cols.map(([p,x])=>{ const vis=new Set(); const it=x.filter(({f})=>!vis.has(f.id)&&vis.add(f.id));
    return `<div class="ilm-c p${p}"><div class="ilm-h"><b>${esc(PAPEL_T[p])}</b><span>${it.length}</span></div><div class="ilm-l">${it.map(({f,u})=>`<a href="#ficha-${f.id}" class="ilm-f" style="--cc:${clsColor(f.classe)}" title="${esc(f.nome)} · ${esc(clsName(f.classe))} · ${esc(EVID_T[u.evidencia]||'')}"><i></i>${esc(f.nome)}<span class="ilm-e" aria-label="${esc(EVID_T[u.evidencia]||'')}">${'●'.repeat(IL_EVD[u.evidencia]||0)}${'○'.repeat(3-(IL_EVD[u.evidencia]||0))}</span></a>`).join('')}</div></div>`; }).join('')}</div>
    <figcaption><b>Mapa da conduta.</b> Onde cada fármaco entra no tratamento desta condição. A cor indica a classe; as bolinhas, o grau de evidência (●●● alta, ●●○ moderada, ●○○ baixa). Toque no nome para abrir a ficha.</figcaption></figure>`;
}

/* ---------- condições: linha do tempo das fases ---------- */
function fasesSVG(fases){
  fases=arr(fases); const n=fases.length; if(n<2) return '';
  const W=640,H=180,l=16,r=16,top=22,base=112, w=(W-l-r)/n;
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Linha do tempo das fases do tratamento">`;
  fases.forEach((f,i)=>{ const x=l+i*w; s+=`<rect x="${x+1}" y="${top}" width="${w-2}" height="${base-top}" rx="10" class="ilf-b" style="--o:${.05+i*.05}"/>`;
    FG.wrap(String(f.fase||''),Math.floor((w-18)/6.8)).slice(0,2).forEach((t,k)=>{ s+=`<text x="${x+10}" y="${top+18+k*14}" class="ilf-n">${esc(t)}</text>`; }); });
  // curva de sintomas: alta no início, cai na fase aguda e se mantém baixa
  const x0=l, x1=l+w, xe=W-r, yA=top+48, yB=base-14;
  s+=`<path d="M${x0+6} ${yA} C ${x0+w*.45} ${yA}, ${x0+w*.55} ${yB}, ${x1} ${yB} S ${xe-40} ${yB+3}, ${xe-6} ${yB}" class="ilf-c"/>`;
  s+=`<text x="${xe-10}" y="${yB-8}" text-anchor="end" class="il-mini">sintomas</text>`;
  fases.forEach((f,i)=>{ const x=l+i*w, n=Math.floor((w-12)/6.2); let L=FG.wrap(String(f.duracao||''),n); if(L.length>2){ L=L.slice(0,2); L[1]=L[1].replace(/\s*\S*$/,'')+'…'; } L.forEach((t,k)=>{ s+=`<text x="${x+w/2}" y="${base+18+k*13}" text-anchor="middle" class="ilf-d">${esc(t)}</text>`; }); });
  s+=`<line x1="${l}" y1="${base+46}" x2="${W-r-6}" y2="${base+46}" class="il-base" marker-end="url(#ilf-ar)"/><defs><marker id="ilf-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="il-ponta"/></marker></defs><text x="${W-r-10}" y="${base+60}" text-anchor="end" class="il-mini">tempo</text>`;
  s+='</svg>';
  return ilFig(s,'<b>Fases do tratamento.</b> O que se busca em cada etapa está descrito logo abaixo. Esquema sem escala de tempo.','il-fases');
}

/* ---------- condições: escolha por perfil ---------- */
const IL_NOMES=(()=>{ const m=[]; F.forEach(f=>{ m.push([norm(f.nome),f.id]); }); return m.sort((a,b)=>b[0].length-a[0].length); })();
function ilChip(t,cls){
  const n=norm(t); const hit=IL_NOMES.find(([nm])=>n===nm||n.startsWith(nm+' '));
  return hit?`<a class="ile-c ${cls}" href="#ficha-${hit[1]}">${esc(t)}</a>`:`<span class="ile-c ${cls}">${esc(t)}</span>`;
}
function escolhaHTML(es){
  const sp=x=>String(x||'').split(/,\s*|;\s*/).map(t=>t.trim()).filter(t=>t&&t!=='-'&&t!=='·');
  return `<div class="il-esc">${arr(es).map(e=>{ const p=sp(e.preferir), v=sp(e.evitar);
    return `<div class="ile-r"><div class="ile-se"><span>Se</span><b>${esc(e.se)}</b></div><div class="ile-o"><div class="ile-g ok"><span class="ile-ic" aria-label="Preferir">✓</span>${p.map(t=>ilChip(t,'ok')).join('')}</div>${v.length?`<div class="ile-g no"><span class="ile-ic" aria-label="Evitar">✕</span>${v.map(t=>ilChip(t,'no')).join('')}</div>`:''}</div></div>`; }).join('')}</div>`;
}

/* ---------- psicoterapias ---------- */
const IL_IC={
  ses:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  dur:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  freq:'<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg>',
  tarefa:'<svg viewBox="0 0 24 24"><path d="M9 4h6v3H9z"/><path d="M15 5h3v16H6V5h3"/><path d="m9 13 2 2 4-4"/></svg>',
  ind:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
  grp:'<svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c.8-3 3-4.5 6-4.5s5.2 1.5 6 4.5M12 20c.8-3 3-4.5 6-4.5 1.5 0 2.8.4 3.8 1.2"/></svg>',
  dig:'<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>',
  fam:'<svg viewBox="0 0 24 24"><circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="12" cy="14" r="2.5"/><path d="M2 20c.5-3 2.5-5 5-5M22 20c-.5-3-2.5-5-5-5M8 21c.5-2 2-3 4-3s3.5 1 4 3"/></svg>'
};
function psFormatoFig(m){
  const c=m.comparador||{}; if(!c.n_sessoes&&!c.duracao_sessao) return '';
  const t=(ic,k,v)=>v?`<div class="ilps-t"><span class="ilps-ic">${IL_IC[ic]}</span><span class="ilps-k">${k}</span><b>${esc(String(v).split(/[;(]/)[0].trim())}</b></div>`:'';
  const fm={individual:['ind','Individual'],grupo:['grp','Grupo'],digital:['dig','Digital'],familia:['fam','Família'],casal:['fam','Casal']};
  return `<div class="ilps">${t('ses','Sessões',c.n_sessoes)}${t('dur','Duração',c.duracao_sessao)}${t('freq','Frequência',c.frequencia)}${t('tarefa','Tarefa de casa',c.tarefa_de_casa?'Sim, entre as sessões':'Não é central')}
    ${arr(c.formatos).length?`<div class="ilps-t ilps-f"><span class="ilps-k">Formatos</span><div>${arr(c.formatos).map(x=>{ const z=fm[x]||['ind',PS_FMT[x]||x]; return `<span class="ilps-fm"><span class="ilps-ic s">${IL_IC[z[0]]}</span>${esc(PS_FMT[x]||z[1])}</span>`; }).join('')}</div></div>`:''}</div>`;
}
function psRoteiroLinha(m){
  const r=arr(m.roteiro); if(r.length<2) return '';
  return `<figure class="il-fig il-rot"><div class="ilr">${r.map((x,i)=>{ const mm=String(x.etapa||'').match(/^([^:]+):\s*(.*)$/); const ses=mm?mm[1]:'Etapa '+(i+1), tt=mm?mm[2]:x.etapa;
    return `<div class="ilr-i"><span class="ilr-n">${i+1}</span><span class="ilr-s">${esc(ses)}</span><b>${esc(tt)}</b></div>`; }).join('')}</div>
    <figcaption><b>O tratamento em etapas.</b> Visão geral do caminho; os detalhes de cada etapa estão logo abaixo.</figcaption></figure>`;
}
function psConsultaBarra(m){
  const r=arr((m.na_consulta||{}).roteiro); if(r.length<2) return '';
  const mins=r.map(x=>ilHoras(x.tempo)); if(mins.some(v=>!v)) return '';
  const tot=mins.reduce((a,b)=>a+b,0)*60; const cores=['var(--s1)','var(--s2)','var(--s3)','var(--s4)','var(--area-texto)','var(--c-dep)'];
  return `<figure class="il-fig il-cons"><div class="ilc-bar">${r.map((x,i)=>`<span style="flex:${(mins[i]*60).toFixed(2)};--c:${cores[i%cores.length]}" title="${esc(x.tempo)}: ${esc(x.acao)}"><b>${esc(x.tempo)}</b></span>`).join('')}</div>
    <ol class="ilc-l">${r.map((x,i)=>`<li style="--c:${cores[i%cores.length]}"><i></i><b>${esc(x.tempo)}</b> ${esc(psCurto?psCurto(x.acao,90):x.acao)}</li>`).join('')}</ol>
    <figcaption><b>A consulta em ${Math.round(tot)} minutos.</b> Proporção do tempo de cada passo.</figcaption></figure>`;
}
function psEvidMapa(m){
  const l=arr(m.indicacoes).filter(i=>i.papel!=='X'); if(l.length<2) return '';
  const vis=new Set(), it=l.filter(i=>{ const k=i.condicao+'|'+(i.populacao||''); if(vis.has(k)) return false; vis.add(k); return true; })
    .sort((a,b)=>(IL_EVD[b.evidencia]||0)-(IL_EVD[a.evidencia]||0)||PAPEL_ORD.indexOf(a.papel)-PAPEL_ORD.indexOf(b.papel));
  return `<figure class="il-fig il-evm"><div class="ilv">${it.map(i=>{ const v=IL_EVD[i.evidencia]||0; return `<div class="ilv-r"><span class="ilv-c">${esc(i.condicao)}${i.populacao?`<small>${esc(i.populacao)}</small>`:''}</span><span class="ilv-b e${i.evidencia}"><i style="width:${(v/3*100).toFixed(0)}%"></i></span><span class="ilv-p p${i.papel}">${esc(PAPEL_T[i.papel]||'')}</span></div>`; }).join('')}</div>
    <figcaption><b>Mapa da evidência.</b> Comprimento da barra pelo grau de evidência (alta, moderada, baixa) em cada transtorno; à direita, o papel da abordagem na conduta.</figcaption></figure>`;
}
/* encaixa as figuras nas seções das psicoterapias sem mexer no conteúdo */
(()=>{ if(typeof PS_B==='undefined') return;
  const w=(k,fn,antes)=>{ const o=PS_B[k]; if(!o) return; PS_B[k]=m=>{ let fig=''; try{ fig=fn(m)||''; }catch(e){} return antes?fig+o(m):o(m)+fig; }; };
  w('indicacoes',psEvidMapa,true); w('formato',psFormatoFig,true); w('roteiro',psRoteiroLinha,true); w('consulta',psConsultaBarra,true);
})();

/* ---------- fármacos: radar de risco das interações ---------- */
const IL_GRAV=['contraindicada','grave','moderada','leve'];
function radarInter(f){
  if(typeof TODOS==='undefined'||typeof interacoesPar!=='function') return '';
  const por={}; const piorDe={};
  TODOS.forEach(o=>{ if(o.id===f.id||o.ficha_ligada===f.id||f.ficha_ligada===o.id) return;
    let r=[]; try{ r=interacoesPar(f,o)||[]; }catch(e){ return; }
    r.forEach(i=>{ const k=i.canal||'Outros'; const gi=IL_GRAV.indexOf(i.g); if(gi<0) return;
      const m=(por[k]=por[k]||{}); if(m[o.id]==null||gi<m[o.id].g) m[o.id]={o,g:gi};
      if(piorDe[o.id]==null||gi<piorDe[o.id]) piorDe[o.id]=gi; }); });
  const ks=Object.keys(por); if(!ks.length) return '';
  const tot=IL_GRAV.map((g,i)=>Object.values(piorDe).filter(v=>v===i).length);
  const grupos=ks.map(k=>{ const l=Object.values(por[k]).sort((a,b)=>a.g-b.g||a.o.nome.localeCompare(b.o.nome,'pt')); return {k,l,p:l[0].g}; })
    .sort((a,b)=>a.p-b.p||b.l.length-a.l.length);
  const chip=x=>{ const nm=esc(x.o.nome.length>24?x.o.nome.slice(0,23)+'…':x.o.nome); return x.o.clinico?`<span class="irc g${x.g}" title="${esc(x.o.nome)}: ${IL_GRAV[x.g]}">${nm}</span>`:`<a class="irc g${x.g}" href="#ficha-${x.o.id}" title="${esc(x.o.nome)}: ${IL_GRAV[x.g]}">${nm}</a>`; };
  const nTot=Object.keys(piorDe).length;
  /* o nome da gravidade só entra se couber na faixa (barra de 240 px, a mais estreita); a legenda abaixo traz todos */
  const larg=n=>Math.max(n,nTot*.07), soma=tot.reduce((a,n)=>a+(n?larg(n):0),0), cabe=(i,n)=>larg(n)/soma*240>=IL_GRAV[i].length*6.6+String(n).length*7+18;
  return `<figure class="il-fig il-radar"><div class="irr-top"><div class="irr-n"><b>${nTot}</b><span>fármacos e substâncias com algum alerta</span></div><div class="irr-bw"><div class="irr-bar">${tot.map((n,i)=>n?`<span class="g${i}" style="flex:${Math.max(n,nTot*.07)}" title="${n} ${IL_GRAV[i]}"><b>${n}</b>${cabe(i,n)?' '+IL_GRAV[i]:''}</span>`:'').join('')}</div><div class="irr-lg">${IL_GRAV.map((g,i)=>tot[i]?`<span><i class="g${i}"></i>${g}</span>`:'').join('')}</div></div></div>
    <div class="irr-g">${grupos.slice(0,9).map(g=>{ const mx=g.l.filter(x=>x.g<=1), resto=g.l.length; const mostra=(mx.length?mx:g.l).slice(0,7);
      return `<div class="irr-c p${g.p}"><div class="irr-h"><i class="g${g.p}"></i><b>${esc(g.k.charAt(0).toUpperCase()+g.k.slice(1))}</b><span>${g.l.length}</span></div><div class="irr-l">${mostra.map(chip).join('')}${resto>mostra.length?`<span class="irc mais">+${resto-mostra.length}</span>`:''}</div></div>`; }).join('')}</div>
    <figcaption><b>Radar de risco.</b> Cruzamento automático com o catálogo do guia, agrupado pelo mecanismo da interação; cada cartão mostra primeiro os parceiros mais graves. A cor indica a gravidade. Detalhes e conduta na tabela e no cruzamento abaixo.</figcaption></figure>`;
}


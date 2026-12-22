/* ---------- ILUSTRAÇÕES ---------- */
const COR = {branco:'#FAFAF7',amarelo:'#F2D35B','amarelo-claro':'#F6E7A1',laranja:'#EE9A4D',rosa:'#F2A7BE','rosa-claro':'#F7CFDB',vermelho:'#D6534B',vinho:'#8E2F3C',azul:'#4C7FD0','azul-claro':'#A9C8EE','azul-escuro':'#274E8C',verde:'#5DAF6E','verde-claro':'#B6DDB4',lilas:'#B9A1DB',roxo:'#7C5AB8',marrom:'#9A6B45',bege:'#E8D9BC',cinza:'#B7BDBA',preto:'#2B2B2B',transparente:'#E9F1F4',incolor:'#E9F1F4',creme:'#F3EBD3',salmao:'#F4B09A',pessego:'#F6C3A0',caramelo:'#C98B4F','verde-agua':'#9FD9CF','amarelo-palido':'#F5EEC0','azul-acinzentado':'#8FA1B5','roxo-claro':'#C3B0E0','laranja-claro':'#F6C08A','laranja-amarronzado':'#C9793A','marrom-claro-avermelhado':'#B9755A','marrom-avermelhado':'#9C4A38'};
const corHex = c => COR[norm(c).replace(/\s+/g,'-')] || COR.branco;
function shade(hex,amt){ const n=parseInt(hex.slice(1),16); let r=(n>>16)+amt,g=(n>>8&255)+amt,b=(n&255)+amt; r=Math.max(0,Math.min(255,r));g=Math.max(0,Math.min(255,g));b=Math.max(0,Math.min(255,b)); return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1); }
let gid=0;
// apresentação que representa o fármaco na lista: a primeira com cor descrita; senão, a primeira
function apPrincipal(f){
  const l=arr(f.apresentacoes); if(!l.length) return null;
  return l.find(a=>a.aparencia&&a.aparencia.cor) || l[0];
}
function pillSVG(ap,mini){
  const a = (ap && ap.aparencia) || {};
  const fmt = norm(a.formato||'');
  const gen = !a.cor;
  const c1 = gen?'#E3E6E4':corHex(a.cor), c2 = gen?'#E3E6E4':corHex(a.cor2||a.cor);
  const st = gen?'#8A948F':shade(c1,-60), st2 = gen?'#8A948F':shade(c2,-60);
  const id='g'+(++gid);
  const grad = (c,i)=>`<linearGradient id="${id}${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c,22)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-22)}"/></linearGradient>`;
  const defs = `<defs>${grad(c1,'a')}${grad(c2,'b')}</defs>`;
  const W=160,H=90,cx=80,cy=45;
  const grav = (a.gravacao && !mini) ? `<text x="${cx}" y="${cy+4}" text-anchor="middle" font-size="10" font-family="monospace" fill="${shade(c1,-80)}" opacity=".75">${esc(String(a.gravacao).slice(0,12))}</text>` : '';
  let body='';
  if(fmt.includes('capsula')){
    body = `<rect x="22" y="27" width="62" height="36" rx="18" fill="url(#${id}a)" stroke="${st}" stroke-width="1.3"/>`+
           `<rect x="76" y="27" width="62" height="36" rx="18" fill="url(#${id}b)" stroke="${st2}" stroke-width="1.3"/>`+
           `<rect x="72" y="27" width="10" height="36" fill="url(#${id}b)"/><line x1="78" y1="28" x2="78" y2="62" stroke="${st2}" stroke-width="1"/>`;
  } else if(fmt.includes('oblong')){
    body = `<rect x="24" y="27" width="112" height="36" rx="18" fill="url(#${id}a)" stroke="${st}" stroke-width="1.3"/>`+(a.sulco?`<line x1="${cx}" y1="29" x2="${cx}" y2="61" stroke="${st}" stroke-width="1.4"/>`:'');
  } else if(fmt.includes('oval')||fmt.includes('eliptic')){
    body = `<ellipse cx="${cx}" cy="${cy}" rx="50" ry="25" fill="url(#${id}a)" stroke="${st}" stroke-width="1.3"/>`+(a.sulco?`<line x1="${cx}" y1="21" x2="${cx}" y2="69" stroke="${st}" stroke-width="1.4"/>`:'');
  } else if(fmt.includes('losango')){
    body = `<path d="M${cx} 12 L${cx+44} ${cy} L${cx} 78 L${cx-44} ${cy} Z" fill="url(#${id}a)" stroke="${st}" stroke-width="1.3" stroke-linejoin="round"/>`;
  } else if(fmt.includes('triang')){
    body = `<path d="M${cx} 12 L${cx+38} 74 L${cx-38} 74 Z" fill="url(#${id}a)" stroke="${st}" stroke-width="1.3" stroke-linejoin="round"/>`;
  } else if(fmt.includes('pentag')){
    const p=[...Array(5)].map((_,i)=>{const t=-Math.PI/2+i*2*Math.PI/5;return (cx+34*Math.cos(t)).toFixed(1)+' '+(cy+34*Math.sin(t)+3).toFixed(1)}).join(' L');
    body = `<path d="M${p} Z" fill="url(#${id}a)" stroke="${st}" stroke-width="1.3" stroke-linejoin="round"/>`;
  } else if(fmt.includes('quadrad')||fmt.includes('retang')){
    body = `<rect x="${cx-30}" y="${cy-30}" width="60" height="60" rx="10" fill="url(#${id}a)" stroke="${st}" stroke-width="1.3"/>`;
  } else if(fmt.includes('gota')||fmt.includes('solucao')||fmt.includes('frasco')&&!fmt.includes('ampola')||fmt.includes('xarope')){
    const drop = fmt.includes('gota');
    body = `<rect x="58" y="${drop?30:26}" width="44" height="${drop?54:58}" rx="7" fill="#C58E4C" opacity=".85" stroke="#7a5324"/>`+
      `<rect x="62" y="44" width="36" height="26" rx="2" fill="${c1}" stroke="${st}" stroke-width=".8"/>`+
      (drop?`<rect x="67" y="18" width="26" height="13" rx="2" fill="#E9E9E9" stroke="#888"/><path d="M76 18 L80 5 L84 18Z" fill="#E9E9E9" stroke="#888"/>`:`<rect x="64" y="14" width="32" height="13" rx="2" fill="#E9E9E9" stroke="#888"/>`);
  } else if(fmt.includes('ampola')){
    body = `<path d="M66 82 L66 38 Q66 30 74 28 L74 20 Q74 14 80 12 Q86 14 86 20 L86 28 Q94 30 94 38 L94 82 Q94 86 90 86 L70 86 Q66 86 66 82Z" fill="${c1==COR.branco?COR.transparente:c1}" fill-opacity=".8" stroke="#6a7d85" stroke-width="1.3"/><line x1="72" y1="30" x2="88" y2="30" stroke="#6a7d85"/>`;
  } else if(fmt.includes('caneta')){
    body = `<rect x="14" y="34" width="112" height="22" rx="10" fill="${c1}" stroke="${st}" stroke-width="1.3"/>`+
           `<rect x="40" y="38" width="30" height="14" rx="3" fill="#F4F6F3" stroke="${st}" stroke-width=".8"/><line x1="46" y1="45" x2="64" y2="45" stroke="${st}" stroke-width=".8"/>`+
           `<rect x="126" y="38" width="16" height="14" rx="3" fill="${shade(c1,-25)}" stroke="${st}"/><circle cx="148" cy="45" r="5" fill="#DDD" stroke="#888"/>`+
           `<rect x="4" y="40" width="10" height="10" rx="2" fill="#E9E9E9" stroke="#888"/>`;
  } else if(fmt.includes('seringa')){
    body = `<rect x="18" y="37" width="96" height="16" rx="3" fill="${c1}" fill-opacity=".85" stroke="#6a7d85" stroke-width="1.2"/>`+
           `<rect x="114" y="41" width="22" height="8" fill="#DDD" stroke="#888"/><rect x="136" y="33" width="6" height="24" fill="#CCC" stroke="#888"/>`+
           `<line x1="18" y1="45" x2="4" y2="45" stroke="#888" stroke-width="1.5"/>`+
           [30,44,58,72,86,100].map(x=>`<line x1="${x}" y1="37" x2="${x}" y2="42" stroke="#6a7d85"/>`).join('');
  } else if(fmt.includes('adesivo')){
    body = `<rect x="38" y="15" width="84" height="60" rx="12" fill="${c1}" fill-opacity=".9" stroke="${st}" stroke-width="1.3" stroke-dasharray="3 2"/><rect x="50" y="26" width="60" height="38" rx="7" fill="${shade(c1,-12)}" opacity=".6"/>`;
  } else if(fmt.includes('spray')||fmt.includes('nasal')){
    body = `<rect x="62" y="40" width="36" height="44" rx="8" fill="${c1}" stroke="${st}"/><path d="M72 40 L74 12 Q80 6 86 12 L88 40Z" fill="${shade(c1,-10)}" stroke="${st}"/><rect x="56" y="36" width="48" height="8" rx="3" fill="#DDD" stroke="#888"/>`;
  } else if(fmt.includes('goma')||fmt.includes('pastilha')&&!fmt.includes('redond')){
    body = `<rect x="44" y="27" width="72" height="36" rx="6" fill="url(#${id}a)" stroke="${st}" stroke-width="1.3"/>`;
  } else {
    const sub = fmt.includes('sublingual')||fmt.includes('mini');
    const r = sub?20:29;
    body = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}a)" stroke="${st}" stroke-width="1.3"/><circle cx="${cx}" cy="${cy}" r="${r-4}" fill="none" stroke="${shade(c1,-14)}" stroke-width=".8" opacity=".6"/>`+(a.sulco?`<line x1="${cx-r+2}" y1="${cy}" x2="${cx+r-2}" y2="${cy}" stroke="${st}" stroke-width="1.4"/>`:'');
  }
  if(gen && !mini) body=body.replace(/stroke-width="1.3"/g,'stroke-width="1.3" stroke-dasharray="4 3"');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc((a.formato||'')+' '+(a.cor||''))}">${defs}${body}${fmt.includes('seringa')||fmt.includes('caneta')||fmt.includes('ampola')||fmt.includes('gota')?'':grav}</svg>`;
}

/* sinapse esquemática, parametrizada pelo diagrama da classe ou do fármaco */
function sinapseSVG_v1(dg){
  if(!dg) return '';
  const alvos = arr(dg.alvos);
  const W=690,H=362;
  const efCor = e => { e=norm(e); if(e.includes('parcial')) return 'var(--g-mo)'; if(e.includes('agon')&&!e.includes('antag')&&!e.includes('inverso')) return 'var(--c-eh)'; if(e.includes('modul')||e.includes('abert')||e.includes('liber')) return 'var(--c-ad)'; return 'var(--g-ci)'; };
  const pre = alvos.filter(a=>a.local==='pre'), pint = alvos.filter(a=>a.local==='pre-interno'), pos = alvos.filter(a=>a.local==='pos'||!a.local);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagrama de sinapse">`;
  // terminal pré
  s += `<path d="M150 20 Q150 0 190 0 L450 0 Q490 0 490 20 L490 110 Q490 140 460 140 L180 140 Q150 140 150 110Z" fill="var(--papel-2)" stroke="var(--linha-forte)" stroke-width="1.5"/>`;
  s += `<text x="170" y="24" font-size="12" fill="var(--cinza-texto)">Neurônio pré-sináptico</text>`;
  // vesículas
  [[230,60],[270,50],[310,64],[350,52],[390,62]].forEach(([x,y])=>{ s+=`<circle cx="${x}" cy="${y}" r="13" fill="var(--folha)" stroke="var(--linha-forte)"/>`; for(let k=0;k<3;k++) s+=`<circle cx="${x-4+k*4}" cy="${y+(k%2?3:-2)}" r="2" fill="var(--area-texto)"/>`; });
  s += `<text x="310" y="95" font-size="12" text-anchor="middle" fill="var(--grafite)">${esc(dg.nt||'')}</text>`;
  // fenda
  for(let i=0;i<14;i++){ const x=200+i*18, y=196+(i%3)*7; s+=`<circle cx="${x}" cy="${y}" r="2.4" fill="var(--area-texto)" opacity=".75"/>`; }
  s += `<text x="560" y="206" font-size="11" fill="var(--cinza-texto)" text-anchor="middle">fenda</text>`;
  // pós
  s += `<path d="M110 238 L530 238 Q560 238 560 262 L560 ${H} L80 ${H} L80 262 Q80 238 110 238Z" fill="var(--papel-2)" stroke="var(--linha-forte)" stroke-width="1.5"/>`;
  s += `<text x="100" y="${H-10}" font-size="12" fill="var(--cinza-texto)">Neurônio pós-sináptico</text>`;
  const drug = (x,y,c)=>`<path d="M${x} ${y-9} L${x+8} ${y-4.5} L${x+8} ${y+4.5} L${x} ${y+9} L${x-8} ${y+4.5} L${x-8} ${y-4.5}Z" fill="${c}" stroke="var(--folha)" stroke-width="1.5"/>`;
  // pré-membrana (transportadores e autorreceptores), na borda inferior do terminal
  pre.forEach((a,i)=>{ const n=pre.length, x=190+(i+.5)*(260/n), y=140; const c=efCor(a.efeito);
    s+=`<rect x="${x-16}" y="${y-14}" width="32" height="26" rx="6" fill="var(--folha)" stroke="${c}" stroke-width="2"/>`;
    s+=drug(x+18,y+12,c);
    s+=`<text x="${x}" y="${y+34}" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--tinta)">${esc(a.alvo)}</text>`;
    s+=`<text x="${x}" y="${y+47}" text-anchor="middle" font-size="10" fill="var(--cinza-texto)">${esc(a.efeito||'')}</text>`; });
  pint.forEach((a,i)=>{ const x=440-i*60, y=100; const c=efCor(a.efeito);
    s+=`<ellipse cx="${x}" cy="${y}" rx="24" ry="14" fill="var(--folha)" stroke="${c}" stroke-width="2"/>`+drug(x+22,y-10,c)+
       `<text x="${x}" y="${y+4}" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--tinta)">${esc(a.alvo)}</text>`; });
  // receptores pós
  pos.forEach((a,i)=>{ const n=pos.length, x=130+(i+.5)*(390/n), y=238; const c=efCor(a.efeito);
    s+=`<path d="M${x-14} ${y+26} L${x-14} ${y-6} Q${x-14} ${y-14} ${x-6} ${y-14} L${x-6} ${y+2} L${x+6} ${y+2} L${x+6} ${y-14} Q${x+14} ${y-14} ${x+14} ${y-6} L${x+14} ${y+26}Z" fill="var(--folha)" stroke="${c}" stroke-width="2"/>`;
    s+=drug(x,y-18,c);
    s+=`<text x="${x}" y="${y+44}" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--tinta)">${esc(a.alvo)}</text>`;
    s+=`<text x="${x}" y="${y+57}" text-anchor="middle" font-size="10" fill="var(--cinza-texto)">${esc(a.efeito||'')}</text>`; });
  // legenda
  const lg=[['var(--g-ci)','bloqueio / antagonismo'],['var(--g-mo)','agonismo parcial'],['var(--c-eh)','agonismo'],['var(--c-ad)','modulação / liberação']];
  lg.forEach(([c,t],i)=>{ const y=18+i*18; s+=drug(512,y,c)+`<text x="526" y="${y+4}" font-size="10.5" fill="var(--grafite)">${t}</text>`; });
  s += '</svg>';
  return `<figure class="fig" style="margin:0 0 10px">${s}<figcaption>${esc(dg.legenda||'Representação esquemática. Hexágonos indicam o fármaco no alvo; a cor indica o tipo de ação.')}</figcaption></figure>`;
}

/* afinidade: barras de 0 a 4 */
function afinidadeSVG_v1(af){
  af = arr(af); if(!af.length) return '';
  const rowH=26, W=620, lw=190, H=af.length*rowH+34;
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Perfil de afinidade">`;
  const x0=lw, x1=W-110, sc=(x1-x0)/4;
  ['','fraca','moderada','alta','muito alta'].forEach((l,i)=>{ const x=x0+i*sc; s+=`<line x1="${x}" y1="6" x2="${x}" y2="${H-24}" stroke="var(--linha)" stroke-dasharray="${i?'2 3':''}"/>`; if(i) s+=`<text x="${x-sc/2}" y="${H-8}" font-size="10" text-anchor="middle" fill="var(--cinza-texto)">${l}</text>`; });
  af.forEach((a,i)=>{ const y=10+i*rowH; const e=norm(a.acao);
    const c = e.includes('parcial')?'var(--g-mo)':(e.includes('agon')&&!e.includes('antag')&&!e.includes('invers'))?'var(--c-eh)':(e.includes('modul')||e.includes('liber')||e.includes('abert'))?'var(--c-ad)':(e.includes('inib')||e.includes('bloq'))?'var(--area-texto)':'var(--g-ci)';
    s+=`<text x="${lw-10}" y="${y+14}" font-size="12" text-anchor="end" fill="var(--tinta)" font-weight="600">${esc(a.alvo)}</text>`;
    s+=`<rect x="${x0}" y="${y+3}" width="${Math.max(2,(+a.intensidade||0)*sc)}" height="15" rx="3" fill="${c}" opacity=".9"/>`;
    s+=`<text x="${x1+8}" y="${y+14}" font-size="10.5" fill="var(--grafite)">${esc(a.acao||'')}</text>`; });
  s+='</svg>';
  return `<figure class="fig">${s}<figcaption>Afinidade relativa (escala ordinal de 0 a 4, adaptada de Stahl e de dados de Ki do PDSP). Não compara potência entre fármacos diferentes com precisão.</figcaption></figure>`;
}

/* mapa metabólico CYP */
const ENZ = ['1A2','2B6','2C8','2C9','2C19','2D6','3A4','UGT','P-gp'];
function cypHTML(fk){
  const c=(fk&&fk.cyp)||{}; const sub=arr(c.substrato), subm=arr(c.substrato_menor), inb=c.inibe||{}, ind=c.induz||{};
  const enz = ENZ.filter(e=>sub.includes(e)||subm.includes(e)||inb[e]||ind[e]);
  if(!enz.length) return c.nota?`<p class="muted small">${md(c.nota)}</p>`:'<p class="muted small">Sem participação relevante do citocromo P450.</p>';
  let h='<div class="cyp"><div class="h">Enzima</div><div class="h">Substrato</div><div class="h">Inibe</div><div class="h">Induz</div>';
  enz.forEach(e=>{
    const i=inb[e], d=ind[e];
    const icls = i==='forte'?'inF':i==='moderado'?'inm':'inf';
    h+=`<div class="enz">${e}</div><div>${sub.includes(e)?'<span class="m sub">principal</span>':subm.includes(e)?'<span class="m subm">menor</span>':''}</div><div>${i?`<span class="m ${icls}">${esc(i)}</span>`:''}</div><div>${d?`<span class="m ind">${esc(d)}</span>`:''}</div>`;
  });
  h+='</div>'; if(c.nota) h+=`<p class="muted small" style="margin-top:6px">${md(c.nota)}</p>`;
  return h;
}

/* esquema de titulação */
function titulacaoSVG(e){
  if(!e||!arr(e.pontos).length) return '';
  const pts=e.pontos, W=620,H=230, l=52,r=20,t=34,b=40;
  const xmax=Math.max(...pts.map(p=>p[0]))*1.12||1;
  const rawMax=Math.max(...pts.map(p=>p[1]), ...(arr(e.faixa).length?[e.faixa[1]]:[]));
  const nice=v=>{ const m=Math.pow(10,Math.floor(Math.log10(v))); for(const k of [1,2,2.5,5,10]) if(k*m>=v) return k*m; return 10*m; };
  const step=nice(rawMax/4), ymax=Math.ceil(rawMax*1.08/step)*step;
  const X=x=>l+x/xmax*(W-l-r), Y=y=>H-b-y/ymax*(H-t-b);
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Esquema de titulação">`;
  if(arr(e.faixa).length===2) s+=`<rect x="${l}" y="${Y(e.faixa[1])}" width="${W-l-r}" height="${Y(e.faixa[0])-Y(e.faixa[1])}" fill="var(--c-eh)" opacity=".12"/>`;
  for(let v=0;v<=ymax+1e-9;v+=step){ s+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--linha)"/><text x="${l-6}" y="${Y(v)+4}" font-size="10" text-anchor="end" fill="var(--cinza-texto)">${(+v.toFixed(2)).toLocaleString('pt-BR')}</text>`; }
  if(arr(e.faixa).length===2) s+=`<rect x="${W-r-150}" y="10" width="10" height="10" fill="var(--c-eh)" opacity=".3"/><text x="${W-r-136}" y="19" font-size="10.5" fill="var(--grafite)">faixa terapêutica habitual</text>`;
  let d=''; pts.forEach((p,i)=>{ d += i? ` L${X(p[0])} ${Y(pts[i-1][1])} L${X(p[0])} ${Y(p[1])}` : `M${X(p[0])} ${Y(p[1])}`; }); d+=` L${X(xmax)} ${Y(pts[pts.length-1][1])}`;
  s+=`<path d="${d}" fill="none" stroke="var(--area-texto)" stroke-width="2.5"/>`;
  pts.forEach(p=>{ s+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" fill="var(--folha)" stroke="var(--area-texto)" stroke-width="2"/><text x="${X(p[0])+5}" y="${Y(p[1])-8}" font-size="10.5" fill="var(--tinta)" class="il-halo">${Number(p[1]).toLocaleString('pt-BR')}</text>`; });
  pts.forEach(p=>{ s+=`<text x="${X(p[0])}" y="${H-b+16}" font-size="10" text-anchor="middle" fill="var(--cinza-texto)">${p[0]}</text>`; });
  s+=`<text x="${(W+l)/2}" y="${H-6}" font-size="10.5" text-anchor="middle" fill="var(--grafite)">${esc(e.unidade_tempo||'semana')}</text>`;
  s+=`<text x="4" y="18" font-size="10.5" text-anchor="start" fill="var(--grafite)">${esc(e.unidade_dose||'mg/dia')}</text>`;
  s+='</svg>';
  return `<figure class="fig">${s}<figcaption>${md(e.legenda||'Esquema de titulação típico. Ajustar à resposta e à tolerabilidade.')}</figcaption></figure>`;
}

/* troca: curvas de retirada e introdução */
function trocaSVG(p){
  const desenho=cel=>{
  const W=cel?340:620,H=cel?250:236,l=40,r=16,t=cel?58:44,b=38, fx=cel?11.5:10, fl=cel?12:10.5;
  const tot=p.total, X=x=>l+x/tot*(W-l-r), Y=y=>H-b-y*(H-t-b);
  let s=`<svg class="${cel?'tr-cel':'tr-pc'}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Esquema de troca">`;
  for(let i=0;i<=tot;i++){ s+=`<line x1="${X(i)}" x2="${X(i)}" y1="${t}" y2="${H-b}" stroke="var(--linha)" stroke-dasharray="2 3"/><text x="${X(i)}" y="${H-b+15}" font-size="${fx}" text-anchor="middle" fill="var(--cinza-texto)">${i}</text>`; }
  s+=`<line x1="${l}" x2="${W-r}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--linha-forte)"/>`;
  if(p.gap) s+=`<rect x="${X(p.gap[0])}" y="${t}" width="${X(p.gap[1])-X(p.gap[0])}" height="${H-b-t}" fill="var(--g-mo)" opacity=".12"/><text x="${(X(p.gap[0])+X(p.gap[1]))/2}" y="${t+12}" font-size="${fl}" text-anchor="middle" fill="var(--g-mo)">intervalo livre</text>`;
  const path = ps => ps.map((q,i)=>(i?'L':'M')+X(q[0])+' '+Y(q[1])).join(' ');
  s+=`<path d="${path(p.origem)}" fill="none" stroke="var(--cinza-texto)" stroke-width="2.6" stroke-dasharray="7 5"/>`;
  s+=`<path d="${path(p.destino)}" fill="none" stroke="var(--area-texto)" stroke-width="2.6"/>`;
  s+=`<rect x="${l+6}" y="8" width="12" height="4" fill="var(--cinza-texto)"/><text x="${l+22}" y="14" font-size="${fl}" fill="var(--grafite)">${esc(p.nomeO)} (origem)</text>`;
  s+=`<rect x="${cel?l+6:l+246}" y="${cel?28:8}" width="12" height="4" fill="var(--area-texto)"/><text x="${cel?l+22:l+262}" y="${cel?34:14}" font-size="${fl}" fill="var(--grafite)">${esc(p.nomeD)} (destino)</text>`;
  s+=`<text x="${(W+l)/2}" y="${H-6}" font-size="${fl}" text-anchor="middle" fill="var(--grafite)">${esc(p.unidade||'semanas')}</text>`;
  s+=`<text x="${l-6}" y="${Y(1)+4}" font-size="${fx}" text-anchor="end" fill="var(--cinza-texto)">100%</text><text x="${l-6}" y="${Y(.5)+4}" font-size="${fx}" text-anchor="end" fill="var(--cinza-texto)">50%</text>`;
  return s+'</svg>'; };
  return `<figure class="fig">${desenho(false)}${desenho(true)}<figcaption>${p.legenda||'Proporção da dose-alvo ao longo do tempo. Esquema ilustrativo; ajustar à dose de partida, à resposta e aos sintomas de retirada.'}</figcaption></figure>`;
}

/* radar de efeitos adversos */
const PERFIL = [['sedacao','Sedação'],['peso','Ganho de peso'],['metabolico','Metabólico'],['sexual','Disfunção sexual'],['anticolinergico','Anticolinérgico'],['hipotensao','Hipotensão ortostática'],['qt','Prolongamento de QT'],['eps','Sintomas extrapiramidais'],['prolactina','Hiperprolactinemia'],['serotoninergico','Carga serotoninérgica'],['convulsao','Redução do limiar convulsivo'],['sangramento','Risco de sangramento'],['depressao_respiratoria','Depressão respiratória'],['dependencia','Dependência / abuso'],['insonia','Insônia / ativação']];
const PERFIL_L = Object.fromEntries(PERFIL);
const PAL = ['var(--s1)','var(--s2)','var(--s3)','var(--s4)'];
function radarSVG(fs){
  const keys = PERFIL.map(p=>p[0]).filter(k=>fs.some(f=>((f.perfil||{})[k]||0)>0));
  if(keys.length<3) return '';
  const W=640,H=450,cx=320,cy=215,R=140,n=keys.length;
  const pt=(i,v)=>{ const a=-Math.PI/2+i*2*Math.PI/n; return [cx+R*v/3*Math.cos(a), cy+R*v/3*Math.sin(a)]; };
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Radar de efeitos adversos">`;
  [1,2,3].forEach(v=>{ s+=`<polygon points="${keys.map((_,i)=>pt(i,v).join(',')).join(' ')}" fill="none" stroke="var(--linha)"/>`; });
  keys.forEach((k,i)=>{ const [x,y]=pt(i,3); const [lx,ly]=pt(i,3.45); s+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--linha)"/><text x="${lx}" y="${ly+4}" font-size="10.5" text-anchor="${lx<cx-10?'end':lx>cx+10?'start':'middle'}" fill="var(--grafite)">${esc(PERFIL_L[k])}</text>`; });
  fs.forEach((f,j)=>{ const c=PAL[j%4]; s+=`<polygon points="${keys.map((k,i)=>pt(i,(f.perfil||{})[k]||0).join(',')).join(' ')}" fill="${c}" fill-opacity=".12" stroke="${c}" stroke-width="2"/>`; });
  fs.forEach((f,j)=>{ s+=`<rect x="${16}" y="${H-18-(fs.length-1-j)*16}" width="12" height="4" fill="${PAL[j%4]}"/><text x="34" y="${H-13-(fs.length-1-j)*16}" font-size="11" fill="var(--tinta)">${esc(f.nome)}</text>`; });
  s+='</svg>';
  return `<figure class="fig" style="max-width:640px">${s}<figcaption>Intensidade relativa de 0 (ausente) a 3 (alta), segundo o perfil registrado em cada ficha.</figcaption></figure>`;
}
function perfilBars(p){
  p=p||{}; const ks=PERFIL.filter(([k])=>p[k]!=null&&p[k]>0);
  if(!ks.length) return '';
  return '<div class="perfil">'+ks.map(([k,l])=>{ const v=p[k]; const c=v>=3?'var(--g-ci)':v==2?'var(--g-gr)':'var(--g-mo)'; return `<div class="pbar" style="--pc:${c}"><span>${l}</span><span class="seg">${[1,2,3].map(i=>`<i class="${i<=v?'f':''}"></i>`).join('')}</span></div>`; }).join('')+'</div>';
}


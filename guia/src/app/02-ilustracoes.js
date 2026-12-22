/* ---------- ILUSTRAÇÕES ---------- */
/* DESENHO DOS MEDICAMENTOS
   Mesmo traço dos ícones do guia, preenchido com a cor descrita na bula. O contorno, o vidro e as tampas vêm do tema
   (76-medicamentos.css); só a cor do medicamento é fixa. Sem cor descrita, o contorno fica tracejado e vazio. */
const COR = {branco:'#FFFFFF',amarelo:'#EFC04A','amarelo-claro':'#F6E09A','amarelo-palido':'#F8EDC6',laranja:'#E88D3D','laranja-claro':'#F4B87E','laranja-amarronzado':'#C47B3F','laranja-escuro':'#C9652B','laranja-avermelhado':'#DB6B45',pessego:'#F3B592',salmao:'#F0A48C',rosa:'#E791AA','rosa-claro':'#F4C9D4',vermelho:'#C9483E',vinho:'#8A3440',azul:'#4377BA','azul-claro':'#A9C7E8','azul-escuro':'#2B4F88','azul-acinzentado':'#8B9FB5',verde:'#459B6E','verde-claro':'#B2D9B8','verde-agua':'#9CD3C8',lilas:'#B7A0D6',roxo:'#7E5CA6','roxo-claro':'#C1AEDD',marrom:'#94664A','marrom-claro-avermelhado':'#B87C62','marrom-avermelhado':'#994C3A',caramelo:'#C58D52',bege:'#E6D6B6',creme:'#F3E9D0',cinza:'#B3BCB8',preto:'#2F3633'};
const corHex = c => COR[norm(c).replace(/\s+/g,'-')] || COR.branco;
// apresentação que representa o fármaco na lista: a primeira com cor descrita; senão, a primeira
function apPrincipal(f){
  const l=arr(f.apresentacoes); if(!l.length) return null;
  return l.find(a=>a.aparencia&&a.aparencia.cor) || l[0];
}
/* silhuetas centradas em 0,0, numa área de 80 x 80; s é a linha do sulco */
const MED_FORMA=(()=>{ const F={
  redondo:{d:'M-28 0a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z',s:'M-28 0H28',x:'M0 -28V28'},
  sublingual:{d:'M-19 0a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z',s:'M-19 0H19',x:'M0 -19V19'},
  oblongo:{d:'M-22 -15H22a15 15 0 0 1 0 30H-22a15 15 0 0 1 0 -30Z',s:'M0 -15V15'},
  oval:{d:'M-36 0C-36 -13 -20 -20 0 -20S36 -13 36 0S20 20 0 20S-36 13 -36 0Z',s:'M0 -20V20'},
  losango:{d:'M-5.5 -29Q0 -34 5.5 -29L30 -5Q35 0 30 5L5.5 29Q0 34 -5.5 29L-30 5Q-35 0 -30 -5Z',s:'M-32 0H32'},
  pentagonal:{d:'M-3.5 -28.5Q0 -31 3.5 -28.5L26.5 -11.8Q30 -9 28.6 -5L19.8 22Q18.4 26 14 26H-14Q-18.4 26 -19.8 22L-28.6 -5Q-30 -9 -26.5 -11.8Z',s:'M-25 5H25'},
  triangular:{d:'M-4.5 -25Q0 -32 4.5 -25L29 18Q32.5 25 25 25H-25Q-32.5 25 -29 18Z',s:'M0 -28V25'},
  quadrado:{d:'M-18 -26H18a8 8 0 0 1 8 8V18a8 8 0 0 1 -8 8H-18a8 8 0 0 1 -8 -8V-18a8 8 0 0 1 8 -8Z',s:'M0 -26V26'},
  goma:{d:'M-24 -18H24a7 7 0 0 1 7 7V11a7 7 0 0 1 -7 7H-24a7 7 0 0 1 -7 -7V-11a7 7 0 0 1 7 -7Z',s:'M0 -18V18'}}; F.pastilha=F.sublingual; return F; })();
const MED_CAPSULA={corpo:'M2 -15H-20a15 15 0 0 0 0 30H2Z',tampa:'M-2 -16.5H20a16.5 16.5 0 0 1 0 33H-2a2 2 0 0 1 -2 -2V-14.5a2 2 0 0 1 2 -2Z'};
/* recipientes: v vidro, l líquido, t tampa ou êmbolo, e etiqueta, c corpo opaco, g traço solto */
const MED_FRASCO={
  gotas:{p:[['v','M-14 -12H14Q21 -10 21 -3V28a6 6 0 0 1 -6 6H-15a6 6 0 0 1 -6 -6V-3Q-21 -10 -14 -12Z'],['l','M-21 6H21V28a6 6 0 0 1 -6 6H-15a6 6 0 0 1 -6 -6Z'],['t','M-10 -24H10a2.5 2.5 0 0 1 2.5 2.5V-12H-12.5V-21.5A2.5 2.5 0 0 1 -10 -24Z'],['t','M-5 -24V-31Q-5 -37 0 -37T5 -31V-24Z'],['e','M-13 12H13V26H-13Z']]},
  solucao:{p:[['v','M-13 -18H13Q24 -14 24 -3V28a6 6 0 0 1 -6 6H-18a6 6 0 0 1 -6 -6V-3Q-24 -14 -13 -18Z'],['l','M-24 2H24V28a6 6 0 0 1 -6 6H-18a6 6 0 0 1 -6 -6Z'],['t','M-13 -33H13a2.5 2.5 0 0 1 2.5 2.5V-18H-15.5V-30.5A2.5 2.5 0 0 1 -13 -33Z'],['e','M-15 9H15V26H-15Z']]},
  ampola:{p:[['v','M-5 -36Q0 -39 5 -36L4 -18Q4 -14 9 -11Q13 -8 13 -2V30a5 5 0 0 1 -5 5H-8a5 5 0 0 1 -5 -5V-2Q-13 -8 -9 -11Q-4 -14 -4 -18Z'],['l','M-13 2H13V30a5 5 0 0 1 -5 5H-8a5 5 0 0 1 -5 -5Z'],['g','M-4.4 -19H4.4']]},
  seringa:{gira:-38,p:[['v','M-20 -9H18V9H-20a4 4 0 0 1 -4 -4V-5a4 4 0 0 1 4 -4Z'],['l','M-20 -9H4V9H-20a4 4 0 0 1 -4 -4V-5a4 4 0 0 1 4 -4Z'],['t','M4 -8H8V8H4Z'],['t','M8 -2.5H30V2.5H8Z'],['t','M18 -14H22V14H18Z'],['t','M30 -9H34V9H30Z'],['g','M-24 0H-40'],['g','M-14 -9V-3M-7 -9V-3M0 -9V-3']]},
  caneta:{gira:-38,p:[['c','M-20 -8.5H18a4 4 0 0 1 4 4V4.5a4 4 0 0 1 -4 4H-20Z'],['t','M-36 -7H-20V7H-36a3 3 0 0 1 -3 -3V-4a3 3 0 0 1 3 -3Z'],['t','M25 -8H33a3 3 0 0 1 3 3V5a3 3 0 0 1 -3 3H25Z'],['e','M-12 -4.5H6V4.5H-12Z']]},
  adesivo:{p:[['c','M-20 -30H20a10 10 0 0 1 10 10V20a10 10 0 0 1 -10 10H-20a10 10 0 0 1 -10 -10V-20a10 10 0 0 1 10 -10Z'],['m','M-14 -20H14a6 6 0 0 1 6 6V14a6 6 0 0 1 -6 6H-14a6 6 0 0 1 -6 -6V-14a6 6 0 0 1 6 -6Z']]},
  spray:{p:[['c','M-13 -1H13a5 5 0 0 1 5 5V29a5 5 0 0 1 -5 5H-13a5 5 0 0 1 -5 -5V4a5 5 0 0 1 5 -5Z'],['t','M-24 -8H24a3 3 0 0 1 0 7H-24a3 3 0 0 1 0 -7Z'],['c','M-7 -8L-4.5 -32Q0 -38 4.5 -32L7 -8Z'],['e','M-10 10H10V24H-10Z']]}};
/* nome do formato nos dados para o desenho; a ordem importa: "gotas" antes de "solução" */
const MED_NOME=[['capsula','capsula'],['gota','gotas'],['ampola','ampola'],['solucao','solucao'],['frasco','solucao'],['xarope','solucao'],['caneta','caneta'],['seringa','seringa'],['adesivo','adesivo'],['spray','spray'],['nasal','spray'],
  ['oblong','oblongo'],['oval','oval'],['eliptic','oval'],['losango','losango'],['triang','triangular'],['pentag','pentagonal'],['quadrad','quadrado'],['retang','goma'],['goma','goma'],['pastilha','pastilha'],['sublingual','sublingual'],['mini','sublingual']];
const medFormato=t=>{ const f=norm(t||''); return (MED_NOME.find(x=>f.includes(x[0]))||[0,'redondo'])[1]; };
function pillSVG(ap,mini){
  const a=(ap&&ap.aparencia)||{}, fmt=medFormato(a.formato), sem=!a.cor, inc=/^(incolor|transparente)$/.test(norm(a.cor||''));
  const c1=corHex(a.cor), c2=corHex(a.cor2||a.cor), p=(d,cls,cor)=>`<path class="${cls}" d="${d}"${cor?` fill="${cor}"`:''}/>`, tr=sem?' m-sem':'';
  let g='', gira=0; const R=MED_FRASCO[fmt];
  if(R){ gira=R.gira||0; const de=k=>R.p.filter(x=>k.includes(x[0]));
    const cor={l:sem||inc?null:c1,c:sem||inc?null:c1,m:sem?null:c1};
    /* o líquido entra sem contorno; o do vidro é passado por cima, para fechar a borda */
    R.p.forEach(([k,d])=>{ if(k==='e'||k==='g') return; g+=k==='l'||k==='v'?p(d,'m-'+k,cor[k]):p(d,k==='t'?'m-t m-tampa':'m-t m-'+k,cor[k]); });
    g+=de('v').map(x=>p(x[1],'m-t m-vazio')).join('')+de('g').map(x=>p(x[1],'m-t m-vazio')).join('')+de('e').map(x=>p(x[1],'m-t m-e')).join('');
  } else if(fmt==='capsula'){
    g=sem?p(MED_CAPSULA.corpo,'m-t m-vazio m-sem')+p(MED_CAPSULA.tampa,'m-t m-v m-sem'):p(MED_CAPSULA.corpo,'m-t',c1)+p(MED_CAPSULA.tampa,'m-t',c2);
  } else { const s=MED_FORMA[fmt];
    g=p(s.d,'m-t'+(sem?' m-vazio m-sem':''),sem?null:c1);
    if(a.sulco) g+=p(s.s,'m-t m-vazio m-sulco')+(s.x&&/em cruz/.test(a.descricao||'')?p(s.x,'m-t m-vazio m-sulco'):'');
    else if(a.gravacao&&!mini) g+=`<text class="m-grav" y="4" text-anchor="middle">${esc(String(a.gravacao).slice(0,12))}</text>`;
  }
  const nome=[a.formato||'Forma não descrita',sem?'cor não descrita':a.cor+(a.cor2&&a.cor2!==a.cor?' e '+a.cor2:'')].join(', ').replace(/-/g,' ');
  return `<svg class="med" viewBox="0 0 80 80" role="img" aria-label="${esc(nome)}"><g transform="translate(40 ${fmt==='pentagonal'||fmt==='triangular'?42:40})${gira?` rotate(${gira})`:''}">${g}</g></svg>`;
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


/* =====================================================================
   CORREÇÕES DE SOBREPOSIÇÃO NAS FIGURAS
   versões revistas de figuras antigas (sinapse, afinidade, ciclo e figuras da psicoeducação)
   ===================================================================== */

/* ---------- sinapse: enzimas internas em coluna própria, efeitos quebrados em duas linhas ---------- */
const SIN_ALIAS={'Dopamina β-hidroxilase':'DβH','GABA transaminase':'GABA-T','Sinalização intracelular':'sinalização'};
function sinapseSVG(dg){
  if(!dg) return '';
  const alvos=arr(dg.alvos), W=720, H=380;
  const efCor=e=>{ e=norm(e); if(e.includes('parcial')) return 'var(--g-mo)'; if(e.includes('agon')&&!e.includes('antag')&&!e.includes('inverso')) return 'var(--c-eh)'; if(e.includes('modul')||e.includes('abert')||e.includes('liber')) return 'var(--c-ad)'; return 'var(--g-ci)'; };
  const quebra=(t,n)=>{ const w=String(t||'').split(/\s+/); const L=[]; let c=''; w.forEach(x=>{ if((c+' '+x).trim().length>n&&c){ L.push(c); c=x; } else c=(c+' '+x).trim(); }); if(c) L.push(c); return L.slice(0,2); };
  const pre=alvos.filter(a=>a.local==='pre'), pint=alvos.filter(a=>a.local==='pre-interno'), pos=alvos.filter(a=>a.local==='pos'||!a.local);
  const drug=(x,y,c)=>`<path d="M${x} ${y-9} L${x+8} ${y-4.5} L${x+8} ${y+4.5} L${x} ${y+9} L${x-8} ${y+4.5} L${x-8} ${y-4.5}Z" fill="${c}" stroke="var(--folha)" stroke-width="1.5"/>`;
  const txt=(x,y,t,o)=>`<text x="${x}" y="${y}" text-anchor="${(o&&o.a)||'middle'}" font-size="${(o&&o.fs)||11}" ${o&&o.b?'font-weight="600"':''} fill="${(o&&o.c)||'var(--tinta)'}">${esc(t)}</text>`;
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagrama de sinapse">`;
  s+=`<path d="M150 20 Q150 0 190 0 L470 0 Q510 0 510 20 L510 118 Q510 148 480 148 L180 148 Q150 148 150 118Z" fill="var(--papel-2)" stroke="var(--linha-forte)" stroke-width="1.5"/>`;
  s+=txt(170,22,'Neurônio pré-sináptico',{a:'start',fs:11.5,c:'var(--cinza-texto)'});
  [[200,62],[238,50],[276,64],[314,52],[352,62]].forEach(([x,y])=>{ s+=`<circle cx="${x}" cy="${y}" r="13" fill="var(--folha)" stroke="var(--linha-forte)"/>`; for(let k=0;k<3;k++) s+=`<circle cx="${x-4+k*4}" cy="${y+(k%2?3:-2)}" r="2" fill="var(--area-texto)"/>`; });
  s+=txt(276,98,dg.nt||'',{fs:11.5,c:'var(--grafite)'});
  pint.slice(0,2).forEach((a,i)=>{ const nm=SIN_ALIAS[a.alvo]||a.alvo, x=448, y=46+i*48, rx=Math.max(26,nm.length*3.6+10); const c=efCor(a.efeito);
    s+=`<ellipse cx="${x}" cy="${y}" rx="${Math.min(rx,52)}" ry="15" fill="var(--folha)" stroke="${c}" stroke-width="2"/>`+drug(x+Math.min(rx,52)-2,y-12,c)+txt(x,y+4,nm,{fs:10.5,b:1}); });
  for(let i=0;i<14;i++){ const x=200+i*20, y=216+(i%3)*5; s+=`<circle cx="${x}" cy="${y}" r="2.4" fill="var(--area-texto)" opacity=".75"/>`; }
  s+=txt(600,226,'fenda',{fs:11,c:'var(--cinza-texto)'});
  s+=`<path d="M100 252 L560 252 Q590 252 590 276 L590 ${H} L70 ${H} L70 276 Q70 252 100 252Z" fill="var(--papel-2)" stroke="var(--linha-forte)" stroke-width="1.5"/>`;
  s+=txt(90,H-10,'Neurônio pós-sináptico',{a:'start',fs:11.5,c:'var(--cinza-texto)'});
  pre.slice(0,3).forEach((a,i)=>{ const n=Math.min(3,pre.length), x=190+(i+.5)*(300/n), y=148; const c=efCor(a.efeito);
    s+=`<rect x="${x-16}" y="${y-14}" width="32" height="26" rx="6" fill="var(--folha)" stroke="${c}" stroke-width="2"/>`+drug(x+18,y+12,c);
    s+=txt(x,y+30,a.alvo,{b:1}); quebra(a.efeito,16).forEach((l,k)=>{ s+=txt(x,y+45+k*13,l,{fs:10,c:'var(--cinza-texto)'}); }); });
  const np=Math.min(5,pos.length); pos.slice(0,5).forEach((a,i)=>{ const x=100+(i+.5)*(480/np), y=252; const c=efCor(a.efeito);
    s+=`<path d="M${x-14} ${y+26} L${x-14} ${y-6} Q${x-14} ${y-14} ${x-6} ${y-14} L${x-6} ${y+2} L${x+6} ${y+2} L${x+6} ${y-14} Q${x+14} ${y-14} ${x+14} ${y-6} L${x+14} ${y+26}Z" fill="var(--folha)" stroke="${c}" stroke-width="2"/>`+drug(x,y-18,c);
    s+=txt(x,y+44,a.alvo,{b:1}); quebra(a.efeito,np>=4?11:18).forEach((l,k)=>{ s+=txt(x,y+59+k*13,l,{fs:10,c:'var(--cinza-texto)'}); }); });
  [['var(--g-ci)','bloqueio ou antagonismo'],['var(--g-mo)','agonismo parcial'],['var(--c-eh)','agonismo'],['var(--c-ad)','modulação ou liberação']].forEach(([c,t],i)=>{ const y=24+i*20; s+=drug(540,y,c)+txt(556,y+4,t,{a:'start',fs:10.5,c:'var(--grafite)'}); });
  s+='</svg>';
  return `<figure class="fig" style="margin:0 0 10px">${s}<figcaption>${esc(dg.legenda||'Representação esquemática. Hexágonos indicam o fármaco no alvo; a cor indica o tipo de ação.')}</figcaption></figure>`;
}

/* ---------- afinidade: coluna de ação com largura própria ---------- */
function afinidadeSVG(af){
  af=arr(af); if(!af.length) return '';
  const rowH=26, lw=Math.max(110,Math.max(...af.map(a=>String(a.alvo).length))*7+20), cw=Math.max(...af.map(a=>String(a.acao||'').length))*6+20, W=Math.max(620,lw+380+cw), H=af.length*rowH+34;
  let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Perfil de afinidade">`;
  const x0=lw, x1=W-cw, sc=(x1-x0-10)/4;
  ['','fraca','moderada','alta','muito alta'].forEach((l,i)=>{ const x=x0+i*sc; s+=`<line x1="${x}" y1="6" x2="${x}" y2="${H-24}" stroke="var(--linha)" stroke-dasharray="${i?'2 3':''}"/>`; if(i) s+=`<text x="${x-sc/2}" y="${H-8}" font-size="10" text-anchor="middle" fill="var(--cinza-texto)">${l}</text>`; });
  af.forEach((a,i)=>{ const y=10+i*rowH, e=norm(a.acao);
    const c=e.includes('parcial')?'var(--g-mo)':(e.includes('agon')&&!e.includes('antag')&&!e.includes('invers'))?'var(--c-eh)':(e.includes('modul')||e.includes('liber')||e.includes('abert'))?'var(--c-ad)':(e.includes('inib')||e.includes('bloq'))?'var(--area-texto)':'var(--g-ci)';
    s+=`<text x="${lw-10}" y="${y+14}" font-size="12" text-anchor="end" fill="var(--tinta)" font-weight="600">${esc(a.alvo)}</text>`;
    s+=`<rect x="${x0}" y="${y+3}" width="${Math.max(2,(+a.intensidade||0)*sc)}" height="15" rx="3" fill="${c}" opacity=".9"/>`;
    s+=`<text x="${x1+4}" y="${y+14}" font-size="10.5" fill="var(--grafite)">${esc(a.acao||'')}</text>`; });
  s+='</svg>';
  return `<figure class="fig">${s}<figcaption>Afinidade relativa (escala ordinal de 0 a 4, adaptada de Stahl e de dados de Ki do PDSP). Não compara potência entre fármacos diferentes com precisão.</figcaption></figure>`;
}

/* ---------- ciclo da psicoeducação: caixas que não se sobrepõem ---------- */
function cicloSVG(et,tit){
  const n=et.length, R=n<=4?96:n===5?108:118, bh=n>=5?50:48, bw=n>=6?150:168, H=Math.round(2*R+bh+56), cy=Math.round(R+bh/2+12);
  return FG.svg(640,H,FG.ciclo(et.map(t=>[t]),{cy,R,bw,bh,xs:1.4,c:'a',c0:'a'})+`<text x="320" y="${H-8}" text-anchor="middle" class="fg-x m" style="font-size:12px">${esc(tit)}: a saída é quebrar o ciclo em algum ponto</text>`,tit);
}

/* ---------- figuras antigas da psicoeducação, com rótulos reposicionados ---------- */
Object.assign(PE_FIG,{
 'curva-remedio': ()=>{ const X=w=>50+w*55, Y=v=>150-v*110; let s=`<svg viewBox="0 0 520 190" role="img" aria-label="Efeito do remédio ao longo das semanas">`;
   s+=`<line x1="50" y1="150" x2="500" y2="150" stroke="#8a9892"/><line x1="50" y1="30" x2="50" y2="150" stroke="#8a9892"/>`;
   for(let w=0;w<=8;w++) s+=`<text x="${X(w)}" y="168" font-size="12" text-anchor="middle" fill="#55605a">${w}</text>`;
   s+=`<text x="275" y="186" font-size="12" text-anchor="middle" fill="#55605a">semanas de uso</text>`;
   s+=`<path d="M${X(0)} ${Y(0)} C${X(.5)} ${Y(.55)} ${X(1)} ${Y(.5)} ${X(2)} ${Y(.25)} S${X(4)} ${Y(.08)} ${X(8)} ${Y(.05)}" fill="none" stroke="#c0562f" stroke-width="3"/>`;
   s+=`<path d="M${X(0)} ${Y(0)} C${X(1.5)} ${Y(.05)} ${X(2)} ${Y(.2)} ${X(3.5)} ${Y(.55)} S${X(6)} ${Y(.9)} ${X(8)} ${Y(.95)}" fill="none" stroke="currentColor" stroke-width="3"/>`;
   s+=`<text x="${X(.15)}" y="${Y(.78)}" font-size="12" fill="#c0562f" font-weight="700">efeitos colaterais: mais no início</text><text x="${X(8)}" y="${Y(.95)-14}" font-size="12" fill="currentColor" font-weight="700" text-anchor="end">melhora: aparece aos poucos</text></svg>`; return s; },
 'onda-fissura': ()=>{ const X=m=>50+m*14, Y=v=>150-v*110; let s=`<svg viewBox="0 0 520 190" role="img" aria-label="A fissura passa como uma onda">`;
   s+=`<line x1="50" y1="150" x2="500" y2="150" stroke="#8a9892"/>`;[0,10,20,30].forEach(m=>{ s+=`<text x="${X(m)}" y="168" font-size="12" text-anchor="middle" fill="#55605a">${m} min</text>`; });
   s+=`<path d="M${X(0)} ${Y(.1)} C${X(5)} ${Y(.3)} ${X(8)} ${Y(1)} ${X(11)} ${Y(1)} S${X(20)} ${Y(.25)} ${X(30)} ${Y(.1)}" fill="#dbe8f7" stroke="#1f4e8c" stroke-width="3"/>`;
   s+=`<text x="${X(11)}" y="${Y(1)-10}" font-size="12" text-anchor="middle" fill="#1f4e8c" font-weight="700">pico da vontade</text><text x="505" y="48" font-size="12" text-anchor="end" fill="#1d2521">se você não usar,</text><text x="505" y="64" font-size="12" text-anchor="end" fill="#1d2521">ela diminui sozinha</text>`;
   s+=`<text x="275" y="186" font-size="12" text-anchor="middle" fill="#55605a">a maioria das fissuras dura de 15 a 30 minutos</text></svg>`; return s; },
 'semaforo': ()=>{ let s=`<svg viewBox="0 0 520 100" role="img" aria-label="Sinais de alerta em três cores">`; [['Verde','estou bem','#2f8f5b'],['Amarelo','sinais de alerta','#c99a12'],['Vermelho','procurar ajuda já','#c0392b']].forEach(([t,d,c],i)=>{ const x=87+i*173; s+=`<circle cx="${x}" cy="30" r="18" fill="${c}"/><text x="${x}" y="70" font-size="13" font-weight="700" text-anchor="middle" fill="#1d2521">${t}</text><text x="${x}" y="88" font-size="12" text-anchor="middle" fill="#55605a">${d}</text>`; }); return s+'</svg>'; },
 'caminho-recuperacao': ()=>{ const X=t=>40+t*46, Y=v=>180-v*140; let s=`<svg viewBox="0 0 520 220" role="img" aria-label="O caminho da recuperação">`;
   s+=`<line x1="40" y1="180" x2="500" y2="180" stroke="#8a9892"/><path d="M${X(0)} ${Y(.1)} L${X(10)} ${Y(.9)}" stroke="#b9c4be" stroke-width="2" stroke-dasharray="6 5"/>`;
   const p=[[0,.1],[1,.25],[1.7,.18],[2.5,.38],[3.2,.3],[4,.5],[4.6,.35],[5.3,.55],[6.2,.62],[6.8,.5],[7.6,.72],[8.5,.78],[9.2,.72],[10,.9]];
   s+=`<path d="${p.map((q,i)=>(i?'L':'M')+X(q[0])+' '+Y(q[1])).join(' ')}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`;
   s+=`<text x="${X(5.6)}" y="${Y(.18)}" font-size="12" text-anchor="middle" fill="#c0562f">recaídas e dias ruins fazem parte</text><text x="${X(10)}" y="${Y(.9)-14}" font-size="12" text-anchor="end" fill="currentColor" font-weight="700">a tendência é melhorar</text>`;
   return s+`<text x="270" y="205" font-size="12" text-anchor="middle" fill="#55605a">tempo</text></svg>`; },
 'litio-faixa': ()=>{ let s=`<svg viewBox="0 0 520 210" role="img" aria-label="Faixa de lítio no sangue">`; const X=v=>30+v*230;
   s+=`<rect x="${X(0)}" y="34" width="${X(.6)-X(0)}" height="36" fill="#dbe8f7"/><rect x="${X(.6)}" y="34" width="${X(1.2)-X(.6)}" height="36" fill="#cfe8dc"/><rect x="${X(1.2)}" y="34" width="${X(2)-X(1.2)}" height="36" fill="#f6d0c9"/>`;
   [0,.6,.8,1,1.2,1.5,2].forEach(v=>{ s+=`<text x="${X(v)}" y="86" font-size="11" text-anchor="middle" fill="#55605a">${String(v).replace('.',',')}</text>`; });
   s+=`<text x="${(X(0)+X(.6))/2}" y="57" font-size="12" text-anchor="middle" fill="#1f4e8c" font-weight="700">pode ser pouco</text><text x="${(X(.6)+X(1.2))/2}" y="57" font-size="12" text-anchor="middle" fill="currentColor" font-weight="700">faixa usual</text><text x="${(X(1.2)+X(2))/2}" y="57" font-size="12" text-anchor="middle" fill="#c0392b" font-weight="700">risco de intoxicação</text>`;
   s+=peTxt(260,114,'lítio no sangue (mEq/L), colhido cerca de 12 horas após a última dose; sua equipe define a sua faixa',76,{fs:11.5,c:'#55605a'});
   return s+peTxt(260,168,'Sinais de excesso: diarreia ou vômitos, tremor forte, fala enrolada, andar cambaleante, confusão. Procure atendimento no mesmo dia.',76,{fs:12,c:'#c0392b'})+'</svg>'; },
 'corpo-ansiedade': ()=>{ let s=`<svg viewBox="0 0 520 280" role="img" aria-label="Sinais da ansiedade no corpo">`;
   s+=`<g fill="#e7ecea" stroke="#8a9892" stroke-width="1.5"><circle cx="260" cy="40" r="24"/><path d="M228 72h64l14 70-14 4-8-40v140h-22l-2-80-2 80h-22V106l-8 40-14-4z"/></g>`;
   const L=[[260,40,'Tontura, cabeça leve',80,34],[258,92,'Coração acelerado, aperto no peito',440,92],[262,84,'Falta de ar, respirar rápido',80,100],[262,130,'Estômago embrulhado, diarreia',440,150],[300,140,'Tremor e suor nas mãos',440,208],[235,120,'Músculos tensos, dor no pescoço',80,170],[250,230,'Pernas bambas, formigamento',80,230]];
   L.forEach(([x,y,t,tx,ty])=>{ const larg=Math.min(24,Math.max(...peWrap(t,24).map(l=>l.length)))*3.3+8; s+=`<line x1="${x}" y1="${y}" x2="${tx<260?tx+larg:tx-larg}" y2="${ty}" stroke="#c0562f" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="3.5" fill="#c0562f"/>`+peTxt(tx,ty+4,t,24,{fs:11.5}); });
   return s+`<text x="260" y="274" font-size="12" text-anchor="middle" fill="#55605a">são reações de alarme do corpo: desconfortáveis, mas não perigosas</text></svg>`; },
 'iceberg': ()=>{ let s=`<svg viewBox="0 0 520 270" role="img" aria-label="O comportamento é a ponta do iceberg">`; s+=`<rect x="0" y="86" width="520" height="184" fill="#dbe8f7"/><path d="M260 18 L304 86 L216 86z" fill="#fff" stroke="#8aa7cf" stroke-width="1.5"/><path d="M216 86 L304 86 L480 150 L430 250 L90 252 L40 150z" fill="#eef4fb" stroke="#8aa7cf" stroke-width="1.5"/>`;
   s+=`<text x="316" y="44" font-size="13" font-weight="700" fill="#1d2521">O que vemos:</text><text x="316" y="62" font-size="12.5" fill="#1d2521">grito, agressão, recusa, choro</text>`;
   ['Dor ou desconforto','Fome, sede, sono ruim','Medo ou confusão','Barulho, luz, mudança de rotina','Intestino preso, infecção','Dificuldade de se comunicar'].forEach((t,i)=>{ s+=`<text x="${i%2?335:180}" y="${134+Math.floor(i/2)*34}" font-size="11.5" text-anchor="middle" fill="#1f4e8c">${t}</text>`; });
   return s+`<text x="260" y="266" font-size="11.5" text-anchor="middle" fill="#1f4e8c">embaixo da água: as causas que precisam ser procuradas</text></svg>`; },
 'onda-panico': ()=>{ const X=m=>50+m*42, Y=v=>150-v*110; let s=`<svg viewBox="0 0 520 190" role="img" aria-label="A crise de pânico passa sozinha">`; s+=`<line x1="50" y1="150" x2="500" y2="150" stroke="#8a9892"/>`;
   s+=`<path d="M${X(0)} ${Y(.05)} C${X(1)} ${Y(.2)} ${X(1.5)} ${Y(1)} ${X(2.5)} ${Y(1)} S${X(6)} ${Y(.3)} ${X(10)} ${Y(.08)}" fill="#fbe7e4" stroke="#c0392b" stroke-width="3"/>`;
   [0,2,4,6,8,10].forEach(m=>{ s+=`<text x="${X(m)}" y="168" font-size="11" text-anchor="middle" fill="#55605a">${m*3} min</text>`; });
   s+=`<text x="${X(2.5)}" y="${Y(1)-10}" font-size="12" text-anchor="middle" fill="#c0392b" font-weight="700">pico em cerca de 10 minutos</text><text x="505" y="52" font-size="12" text-anchor="end" fill="#1d2521">e depois diminui,</text><text x="505" y="68" font-size="12" text-anchor="end" fill="#1d2521">mesmo sem fazer nada</text>`;
   return s+`<text x="275" y="186" font-size="12" text-anchor="middle" fill="#55605a">fugir ou pedir socorro não é o que faz a crise passar: ela passa sozinha</text></svg>`; }
});


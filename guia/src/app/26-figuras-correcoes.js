/* =====================================================================
   CORREÇÕES DE SOBREPOSIÇÃO NAS FIGURAS
   versões revistas de figuras antigas (sinapse, afinidade, ciclo e figuras da psicoeducação)
   ===================================================================== */

/* ---------- tipo de ação: sinal e forma, sem cor de gravidade (o vermelho fica para risco) ---------- */
const ACAO_T={menos:'inibe, bloqueia ou reduz',mais:'ativa ou aumenta',meio:'ativa em parte',modula:'modula ou libera',liga:'liga-se ao alvo'};
function acaoTipo(e){ e=norm(e||''); return /parcial/.test(e)?'meio':/reduc|inib|bloque|antag|invers/.test(e)?'menos':/agon|ativ|aument/.test(e)?'mais':/modul|liber/.test(e)?'modula':'liga'; }
const ACAO_D={menos:'<circle r="8.5" class="ac-c"/><path d="M-4.2 0H4.2" class="ac-l"/>',mais:'<circle r="8.5" class="ac-c"/><path d="M-4.2 0H4.2M0 -4.2V4.2" class="ac-l"/>',
  meio:'<circle r="8" class="ac-v"/><path d="M0 -8A8 8 0 0 1 0 8Z" class="ac-c"/>',modula:'<circle r="8.5" class="ac-v"/><path d="M0 4.4V-4M-3.4 -.8L0 -4.4L3.4 -.8" class="ac-l2"/>',
  liga:'<circle r="8.5" class="ac-v"/><circle r="3.2" class="ac-c"/>'};
const acaoSVG=(k,x,y)=>`<g transform="translate(${x} ${y})">${ACAO_D[k]}</g>`;
const acaoIc=k=>`<svg class="ac" viewBox="-10 -10 20 20" role="img" aria-label="${ACAO_T[k]}">${ACAO_D[k]}</svg>`;

/* ---------- sinapse: botão, fenda e membrana de quem recebe; a lista ao lado diz o que o fármaco faz em cada alvo ---------- */
const SIN_ALIAS={'Dopamina β-hidroxilase':'DβH','GABA transaminase':'GABA-T','Sinalização intracelular':'sinalização'};
function sinapseSVG(dg){
  if(!dg) return '';
  const alvos=arr(dg.alvos), pre=alvos.filter(a=>a.local==='pre').slice(0,3), dentro=alvos.filter(a=>a.local==='pre-interno').slice(0,2), pos=alvos.filter(a=>a.local==='pos'||!a.local).slice(0,5);
  const nm=a=>SIN_ALIAS[a.alvo]||a.alvo, tx=(x,y,t,c)=>`<text x="${x}" y="${y}" text-anchor="middle" class="${c||'sn-n'}">${esc(t)}</text>`;
  const nome=(x,y,t,larg)=>{ const L=peWrap(t,Math.max(6,Math.floor(larg/6.6))).slice(0,2); return L.map((l,i)=>tx(x,y+i*13,l)).join(''); };
  const vesicula=(x,y)=>`<circle cx="${x}" cy="${y}" r="12" class="sn-ves"/>`+[[-4,-3],[4,-2],[0,5]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="2.4" class="sn-nt"/>`).join('');
  let s=`<svg viewBox="0 0 360 352" class="sn" role="img" aria-label="Diagrama de sinapse">`;
  s+=`<path d="M138 2C138 34 128 46 92 58C48 74 34 104 42 134C48 156 64 166 92 166H268C296 166 312 156 318 134C326 104 312 74 268 58C232 46 222 34 222 2" class="sn-pre"/>`;
  (dentro.length?[[84,96],[118,80],[96,126],[146,104]]:[[92,98],[128,80],[162,104],[200,82],[236,100],[270,96],[80,126]]).forEach(([x,y])=>{ s+=vesicula(x,y); });
  dentro.forEach((a,i)=>{ const y=80+i*33; s+=`<rect x="206" y="${y-13}" width="86" height="26" rx="13" class="sn-enz"/>`+tx(246,y+4,nm(a))+acaoSVG(acaoTipo(a.efeito),292,y-9); });
  if(dg.nt) s+=tx(180,142,dg.nt,'sn-s');
  [[70,196],[92,206],[112,190],[136,204],[158,194],[182,208],[206,192],[230,205],[254,193],[278,207],[296,195],[122,216],[214,218]].forEach(([x,y])=>{ s+=`<circle cx="${x}" cy="${y}" r="2.8" class="sn-nt"/>`; });
  s+=`<path d="M22 350C22 312 14 298 20 278C26 260 40 254 62 254H298C320 254 334 260 340 278C346 298 338 312 338 350" class="sn-pos"/>`;
  pre.forEach((a,i)=>{ const x=70+(i+.5)*220/pre.length; s+=`<path d="M${x-16} 148h12v32h-12zM${x+4} 148h12v32h-12z" class="sn-rec"/>`+acaoSVG(acaoTipo(a.efeito),x,182)+nome(x+(pre.length>1?0:44),pre.length>1?208:186,nm(a),220/pre.length); });
  pos.forEach((a,i)=>{ const x=30+(i+.5)*300/pos.length; s+=`<path d="M${x-16} 243c0-6 10-6 10 0v13c0 5 12 5 12 0v-13c0-6 10-6 10 0v38h-32z" class="sn-rec"/>`+acaoSVG(acaoTipo(a.efeito),x,240)+nome(x,298,nm(a),300/pos.length); });
  s+='</svg>';
  const onde={pre:'na membrana de quem envia','pre-interno':'dentro do neurônio que envia'}, li=[...pre,...dentro,...pos];
  const usados=[...new Set(li.map(a=>acaoTipo(a.efeito)))];
  return `<figure class="fig sn-fig"><div class="sn-g">${s}<div class="sn-lado"><p class="sn-de"><b>Em cima, quem envia; embaixo, quem recebe.</b></p><ul class="sn-l">${li.map(a=>`<li>${acaoIc(acaoTipo(a.efeito))}<span><b>${esc(a.alvo)}</b> ${esc(a.efeito||'')}${onde[a.local]?`<small>${onde[a.local]}</small>`:''}</span></li>`).join('')}</ul></div></div>${acaoLegenda(usados)}<figcaption>${esc(String(dg.legenda||'Representação esquemática dos principais alvos.').replace(/;? ?hexágonos? .*$/i,'.').replace(/ Hexágonos .*$/,'').replace(/\.\.$/,'.'))}</figcaption></figure>`;
}
const acaoLegenda=l=>`<p class="ac-leg">${['menos','mais','meio','modula','liga'].filter(k=>l.includes(k)).map(k=>`<span>${acaoIc(k)}${ACAO_T[k]}</span>`).join('')}</p>`;

/* ---------- afinidade: uma linha por alvo, com quatro degraus ---------- */
function afinidadeSVG(af){
  af=arr(af); if(!af.length) return '';
  const NV=['mínima','fraca','moderada','alta','muito alta'];
  return `<figure class="fig af-fig"><div class="af" role="list" aria-label="Perfil de afinidade">${af.map(a=>{ const v=Math.max(0,Math.min(4,+a.intensidade||0)), k=acaoTipo(a.acao);
    return `<div class="af-r" role="listitem">${acaoIc(k)}<b>${esc(a.alvo)}</b><span class="af-a">${esc(a.acao||'')}</span><span class="af-b" title="afinidade ${NV[Math.round(v)]}">${[0,1,2,3].map(i=>`<i style="--v:${Math.round(Math.max(0,Math.min(1,v-i))*100)}%"></i>`).join('')}</span></div>`; }).join('')}
    <div class="af-e" aria-hidden="true"><span>fraca</span><span>moderada</span><span>alta</span><span>muito alta</span></div></div>${acaoLegenda([...new Set(af.map(a=>acaoTipo(a.acao)))])}
    <figcaption>Afinidade relativa (escala ordinal de 0 a 4, adaptada de Stahl e de dados de Ki do PDSP). Não compara potência entre fármacos diferentes com precisão.</figcaption></figure>`;
}

/* ---------- ciclo da psicoeducação: caixas que não se sobrepõem ---------- */
function cicloSVG(et,tit){
  const n=et.length, R=n<=4?96:n===5?108:118, bh=n>=5?50:48, bw=n>=6?150:168, H=Math.round(2*R+bh+56), cy=Math.round(R+bh/2+12);
  return FG.svg(640,H,FG.ciclo(et.map(t=>[t]),{cy,R,bw,bh,xs:1.4,c:'a',c0:'a'})+`<text x="320" y="${H-8}" text-anchor="middle" class="fg-x m" style="font-size:13.5px">${esc(tit)}: a saída é quebrar o ciclo em algum ponto</text>`,tit);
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


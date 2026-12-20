/* ---------- PSICOEDUCAÇÃO (fichas para pacientes e famílias) ---------- */
const PE = D.psicoeducacao || {};
const PE_N = Object.values(PE).reduce((a,l)=>a+arr(l).length,0);
/* figuras: SVG simples, legíveis em papel e em tela */
const PE_FIG = {
 'janela-sono': ()=>{ const X=h=>30+(h-18)*33; let s=`<svg viewBox="0 0 520 170" role="img" aria-label="Janela de sono">`;
   [18,20,22,24,26,28,30,32].forEach(h=>{ s+=`<line x1="${X(h)}" y1="30" x2="${X(h)}" y2="140" stroke="#cfd6d2" stroke-dasharray="2 3"/><text x="${X(h)}" y="158" font-size="12" text-anchor="middle" fill="#55605a">${(h%24)}h</text>`; });
   s+=`<text x="20" y="22" font-size="13" font-weight="700" fill="#1d2521">Antes: muito tempo na cama, sono picado</text>`;
   s+=`<rect x="${X(21.5)}" y="34" width="${X(32)-X(21.5)}" height="30" rx="6" fill="#e7ecea" stroke="#8a9892"/>`;
   [[22.5,24],[25,26.5],[28,30]].forEach(([a,b])=>{ s+=`<rect x="${X(a)}" y="38" width="${X(b)-X(a)}" height="22" rx="4" fill="#6b8f86"/>`; });
   s+=`<text x="20" y="92" font-size="13" font-weight="700" fill="#1d2521">Depois: janela menor, sono mais contínuo</text>`;
   s+=`<rect x="${X(24)}" y="102" width="${X(30.5)-X(24)}" height="30" rx="6" fill="#e7ecea" stroke="currentColor"/><rect x="${X(24.3)}" y="106" width="${X(30.3)-X(24.3)}" height="22" rx="4" fill="currentColor"/>`;
   s+=`<text x="${(X(24)+X(30.5))/2}" y="121" font-size="11" text-anchor="middle" fill="#fff" font-weight="700">horário fixo para deitar e levantar</text></svg>`; return s; },
 'ciclo-ansiedade': ()=>cicloSVG(['Situação ou pensamento','Medo e sensações no corpo','Evitar ou fugir','Alívio rápido','Medo cresce na próxima vez'],'O ciclo da ansiedade'),
 'ciclo-toc': ()=>cicloSVG(['Pensamento intrusivo (obsessão)','Angústia','Ritual (compulsão)','Alívio passageiro','Obsessão volta mais forte'],'O ciclo do TOC'),
 'ciclo-compulsao': ()=>cicloSVG(['Dieta rígida ou pular refeições','Fome e vontade intensa','Episódio de compulsão','Culpa e vergonha','Compensar ou restringir de novo'],'O ciclo da compulsão'),
 'ciclo-panico': ()=>cicloSVG(['Sensação no corpo (coração acelera)','Interpretação catastrófica','Mais medo','Mais sensações','Ataque de pânico'],'O ciclo do pânico'),
 'humor-bipolar': ()=>{ let s=`<svg viewBox="0 0 520 190" role="img" aria-label="Oscilação do humor">`;
   s+=`<rect x="40" y="20" width="470" height="45" fill="#fbe9d9"/><rect x="40" y="65" width="470" height="50" fill="#e3f0ea"/><rect x="40" y="115" width="470" height="45" fill="#e2e9f5"/>`;
   s+=`<text x="46" y="36" font-size="12" fill="#8a4b12" font-weight="700">Mania ou hipomania</text><text x="46" y="82" font-size="12" fill="currentColor" font-weight="700">Humor estável</text><text x="46" y="154" font-size="12" fill="#1f4e8c" font-weight="700">Depressão</text>`;
   s+=`<path d="M40 90 C90 90 100 95 130 92 S170 30 200 35 S240 90 260 92 S300 150 330 145 S370 90 400 90 S460 88 510 90" fill="none" stroke="#1d2521" stroke-width="3"/>`;
   s+=`<text x="275" y="182" font-size="12" text-anchor="middle" fill="#55605a">tempo (meses a anos): o tratamento busca deixar a linha na faixa verde</text></svg>`; return s; },
 'curva-remedio': ()=>{ const X=w=>50+w*55, Y=v=>150-v*110; let s=`<svg viewBox="0 0 520 190" role="img" aria-label="Efeito do remédio ao longo das semanas">`;
   s+=`<line x1="50" y1="150" x2="500" y2="150" stroke="#8a9892"/><line x1="50" y1="30" x2="50" y2="150" stroke="#8a9892"/>`;
   for(let w=0;w<=8;w++) s+=`<text x="${X(w)}" y="168" font-size="12" text-anchor="middle" fill="#55605a">${w}</text>`;
   s+=`<text x="275" y="186" font-size="12" text-anchor="middle" fill="#55605a">semanas de uso</text>`;
   s+=`<path d="M${X(0)} ${Y(0)} C${X(.5)} ${Y(.55)} ${X(1)} ${Y(.5)} ${X(2)} ${Y(.25)} S${X(4)} ${Y(.08)} ${X(8)} ${Y(.05)}" fill="none" stroke="#c0562f" stroke-width="3"/>`;
   s+=`<path d="M${X(0)} ${Y(0)} C${X(1.5)} ${Y(.05)} ${X(2)} ${Y(.2)} ${X(3.5)} ${Y(.55)} S${X(6)} ${Y(.9)} ${X(8)} ${Y(.95)}" fill="none" stroke="currentColor" stroke-width="3"/>`;
   s+=`<text x="${X(1.1)}" y="${Y(.62)}" font-size="12" fill="#c0562f" font-weight="700">efeitos colaterais: mais no início</text><text x="${X(4.2)}" y="${Y(.98)}" font-size="12" fill="currentColor" font-weight="700">melhora: aparece aos poucos</text></svg>`; return s; },
 'onda-fissura': ()=>{ const X=m=>50+m*14, Y=v=>150-v*110; let s=`<svg viewBox="0 0 520 190" role="img" aria-label="A fissura passa como uma onda">`;
   s+=`<line x1="50" y1="150" x2="500" y2="150" stroke="#8a9892"/>`;[0,10,20,30].forEach(m=>{ s+=`<text x="${X(m)}" y="168" font-size="12" text-anchor="middle" fill="#55605a">${m} min</text>`; });
   s+=`<path d="M${X(0)} ${Y(.1)} C${X(5)} ${Y(.3)} ${X(8)} ${Y(1)} ${X(11)} ${Y(1)} S${X(20)} ${Y(.25)} ${X(30)} ${Y(.1)}" fill="#dbe8f7" stroke="#1f4e8c" stroke-width="3"/>`;
   s+=`<text x="${X(11)}" y="${Y(1)-10}" font-size="12" text-anchor="middle" fill="#1f4e8c" font-weight="700">pico da vontade</text><text x="${X(22)}" y="${Y(.5)}" font-size="12" fill="#1d2521">se você não usar, ela diminui sozinha</text>`;
   s+=`<text x="275" y="186" font-size="12" text-anchor="middle" fill="#55605a">a maioria das fissuras dura de 15 a 30 minutos</text></svg>`; return s; },
 'escada-exposicao': ()=>{ let s=`<svg viewBox="0 0 520 190" role="img" aria-label="Escada de exposição">`; const st=['Menos difícil','','','','Mais difícil'];
   for(let i=0;i<5;i++){ const x=40+i*92, y=150-i*26; s+=`<rect x="${x}" y="${y}" width="92" height="${170-y}" fill="${['#e3f0ea','#cfe5dc','#b6d8ca','#9ccab7','#7fbba2'][i]}" stroke="#fff"/><text x="${x+46}" y="${y+18}" font-size="13" text-anchor="middle" font-weight="700" fill="#1d2521">${i+1}</text>`; if(st[i]) s+=`<text x="${x+46}" y="${y-6}" font-size="11" text-anchor="middle" fill="#55605a">${st[i]}</text>`; }
   s+=`<text x="260" y="186" font-size="12" text-anchor="middle" fill="#55605a">um degrau por vez; só sobe quando o anterior ficar mais fácil</text></svg>`; return s; },
 'respiracao': ()=>{ let s=`<svg viewBox="0 0 520 150" role="img" aria-label="Respiração lenta">`; const seg=[['Inspire pelo nariz','4 segundos','#dbe8f7','#1f4e8c',130],['Pausa','2 segundos','#e7ecea','#55605a',80],['Solte devagar pela boca','6 segundos','#e3f0ea','currentColor',190]]; let x=40;
   seg.forEach(([a,b,f,c,w])=>{ s+=`<rect x="${x}" y="30" width="${w}" height="60" rx="10" fill="${f}" stroke="${c}"/><text x="${x+w/2}" y="56" font-size="13" text-anchor="middle" font-weight="700" fill="${c}">${a}</text><text x="${x+w/2}" y="76" font-size="12" text-anchor="middle" fill="#55605a">${b}</text>`; x+=w+10; });
   s+=`<text x="260" y="125" font-size="12" text-anchor="middle" fill="#55605a">repita por 3 a 5 minutos; a expiração mais longa acalma o corpo</text></svg>`; return s; },
 'reducao-gradual': ()=>{ let s=`<svg viewBox="0 0 520 180" role="img" aria-label="Redução gradual da dose">`; const v=[1,.9,.8,.7,.6,.5,.4,.3,.2,.1,0];
   v.forEach((h,i)=>{ const x=40+i*42; s+=`<rect x="${x}" y="${150-h*110}" width="36" height="${h*110}" fill="#6b8f86"/>`; });
   s+=`<line x1="36" y1="150" x2="500" y2="150" stroke="#8a9892"/><text x="270" y="172" font-size="12" text-anchor="middle" fill="#55605a">redução em pequenos passos, com pausas; se piorar, voltar ao passo anterior</text></svg>`; return s; },
 'semaforo': ()=>{ let s=`<svg viewBox="0 0 520 90" role="img" aria-label="Sinais de alerta em três cores">`; [['Verde: estou bem','#2f8f5b'],['Amarelo: sinais de alerta','#c99a12'],['Vermelho: procurar ajuda já','#c0392b']].forEach(([t,c],i)=>{ const x=20+i*168; s+=`<circle cx="${x+20}" cy="45" r="16" fill="${c}"/><text x="${x+44}" y="50" font-size="13" font-weight="700" fill="#1d2521">${t}</text>`; }); return s+'</svg>'; },
 'rotina-dia': ()=>{ let s=`<svg viewBox="0 0 520 120" role="img" aria-label="Rotina diária regular">`; const it=[['Acordar','mesmo horário'],['Refeições','horários fixos'],['Atividade','sol e movimento'],['Remédios','sempre iguais'],['Deitar','mesmo horário']];
   it.forEach(([a,b],i)=>{ const x=20+i*100; s+=`<circle cx="${x+40}" cy="40" r="26" fill="#e3f0ea" stroke="currentColor" stroke-width="2"/><text x="${x+40}" y="45" font-size="13" text-anchor="middle" font-weight="700" fill="currentColor">${i+1}</text><text x="${x+40}" y="86" font-size="12" text-anchor="middle" font-weight="700" fill="#1d2521">${a}</text><text x="${x+40}" y="102" font-size="11" text-anchor="middle" fill="#55605a">${b}</text>`; if(i<4) s+=`<line x1="${x+68}" y1="40" x2="${x+112}" y2="40" stroke="#8a9892" stroke-width="2"/>`; }); return s+'</svg>'; }
};
function cicloSVG_v1(et,tit){ const n=et.length, cx=260, cy=120, R=82; let s=`<svg viewBox="0 0 520 250" role="img" aria-label="${esc(tit)}"><defs><marker id="pe-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8a9892"/></marker></defs>`;
  const pt=i=>{ const a=-Math.PI/2+i*2*Math.PI/n; return [cx+R*Math.cos(a), cy+R*Math.sin(a)]; };
  for(let i=0;i<n;i++){ const a1=-Math.PI/2+i*2*Math.PI/n+.32, a2=-Math.PI/2+(i+1)*2*Math.PI/n-.32; const r=R; s+=`<path d="M${cx+r*Math.cos(a1)} ${cy+r*Math.sin(a1)} A${r} ${r} 0 0 1 ${cx+r*Math.cos(a2)} ${cy+r*Math.sin(a2)}" fill="none" stroke="#8a9892" stroke-width="2" marker-end="url(#pe-ar)"/>`; }
  et.forEach((t,i)=>{ const [x,y]=pt(i); const w=Math.min(150,Math.max(96,t.length*6.2)); const lines=t.length>22?[t.slice(0,t.lastIndexOf(' ',22)),t.slice(t.lastIndexOf(' ',22)+1)]:[t];
    s+=`<rect x="${x-w/2}" y="${y-(lines.length>1?20:13)}" width="${w}" height="${lines.length>1?40:26}" rx="8" fill="${i===0?'#dbe8f7':'#f1f4f2'}" stroke="${i===0?'#1f4e8c':'#b9c4be'}"/>`+lines.map((l,k)=>`<text x="${x}" y="${y+(lines.length>1?(k?14:-2):4)}" font-size="11.5" text-anchor="middle" fill="#1d2521">${esc(l)}</text>`).join(''); });
  return s+`<text x="${cx}" y="244" font-size="12" text-anchor="middle" fill="#55605a">${esc(tit)}: a saída é quebrar o ciclo em algum ponto</text></svg>`; }
const peSlug = (g,id)=>COND_SLUG_INV(g)+'--'+id;
function COND_SLUG_INV(g){ return slugCond(g); }
/* ---------- PSICOEDUCAÇÃO: ícones, figuras extras e blocos ilustrados ---------- */
const peWrap=(t,n)=>{ const w=String(t||'').split(/\s+/); const L=[]; let c=''; w.forEach(x=>{ if((c+' '+x).trim().length>n&&c){ L.push(c); c=x; } else c=(c+' '+x).trim(); }); if(c) L.push(c); return L; };
const peTxt=(x,y,t,n,o={})=>{ const L=peWrap(t,n); const lh=o.lh||14; const y0=y-(L.length-1)*lh/2; return L.map((l,i)=>`<text x="${x}" y="${y0+i*lh}" font-size="${o.fs||12}" text-anchor="${o.a||'middle'}" fill="${o.c||'#1d2521'}"${o.b?' font-weight="700"':''}>${esc(l)}</text>`).join(''); };
const PE_IC = {
 sol:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
 lua:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 cama:'<path d="M3 18V7M3 13h18v5M21 18v-3a3 3 0 0 0-3-3h-8v1"/><circle cx="7" cy="10.5" r="1.8"/>',
 cafe:'<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3"/>',
 alcool:'<path d="M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v7M8.5 20h7"/>',
 cigarro:'<rect x="2" y="13" width="17" height="4" rx="1"/><path d="M15 13v4M21 13v4M18 10c0-2 2-2 2-4"/>',
 celular:'<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
 exercicio:'<circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v4M6 12l3-3 4 1 3 3 3 1M11 15l1-5"/>',
 agua:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
 comida:'<path d="M5 3v8a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2 1-3 4-3 7h3"/>',
 remedio:'<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.5 8.3l5 7.4"/>',
 telefone:'<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>',
 medico:'<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0M9 15v3a3 3 0 0 0 6 0v-1"/>',
 familia:'<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.3"/><path d="M2.5 20a5.5 5.5 0 0 1 11 0M13 20a4 4 0 0 1 8.5 0"/>',
 coracao:'<path d="M12 20s-7.5-4.6-9-9.3A4.8 4.8 0 0 1 12 7a4.8 4.8 0 0 1 9 3.7C19.5 15.4 12 20 12 20z"/>',
 cerebro:'<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
 relogio:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 calendario:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 livro:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/>',
 musica:'<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
 banho:'<path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V5a2 2 0 0 1 4 0"/>',
 caminhada:'<circle cx="13" cy="4.5" r="2"/><path d="M10 21l2-5-2-3 1-5 4 3 3 1M9 11l-3 2M12 16l3 5"/>',
 alerta:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
 dinheiro:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/>',
 casa:'<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>',
 carro:'<path d="M3 16v-4l2-5h14l2 5v4zM3 16v2M21 16v2"/><circle cx="7" cy="15" r="1.4"/><circle cx="17" cy="15" r="1.4"/>',
 chave:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
 escudo:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 conversa:'<path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M17 9h3a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v2l-3-2h-4"/>',
 respirar:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
 luz:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
 tela:'<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
 prato:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>',
 balanca:'<path d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0zM8 21h8"/>',
 pausa:'<circle cx="12" cy="12" r="9"/><path d="M10 8v8M14 8v8"/>',
 mao:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v7M14 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-12.5 4L2.8 15a1.6 1.6 0 0 1 2.5-2L8 15"/>',
 sorriso:'<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
 triste:'<circle cx="12" cy="12" r="9"/><path d="M8.5 16a4.5 4.5 0 0 1 7 0M9 9.5h.01M15 9.5h.01"/>',
 termometro:'<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
 lista:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
 proibido:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
 hospital:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M12 7v6M9 10h6M9 21v-4h6v4"/>',
 bebe:'<circle cx="12" cy="8" r="4"/><path d="M6 20a6 6 0 0 1 12 0M10.5 8h.01M13.5 8h.01"/>',
 idoso:'<circle cx="11" cy="4.5" r="2"/><path d="M9 21l1-6-1-6 3 1 2 4M17 11v10M14 13l3-2"/>',
 escola:'<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6"/>'
};
const peIcon=(k,cor)=>`<svg class="pe-ic" viewBox="0 0 24 24" fill="none" stroke="${cor||'currentColor'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PE_IC[k]||PE_IC.check}</svg>`;
Object.assign(PE_FIG, {
 'triangulo-tcc': ()=>{ let s=`<svg viewBox="0 0 520 250" role="img" aria-label="Pensamentos, emoções e comportamentos"><defs><marker id="pa2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#8a9892"/></marker></defs>`;
   const P=[[260,40,'Pensamentos','o que passa pela cabeça','#dbe8f7','#1f4e8c'],[110,200,'Emoções e corpo','o que sinto','#fbe9d9','#8a4b12'],[410,200,'Comportamentos','o que faço','#e3f0ea','currentColor']];
   [[0,1],[1,2],[2,0]].forEach(([a,b])=>{ const A=P[a],B=P[b]; s+=`<line x1="${A[0]+(B[0]-A[0])*.3}" y1="${A[1]+(B[1]-A[1])*.3}" x2="${A[0]+(B[0]-A[0])*.7}" y2="${A[1]+(B[1]-A[1])*.7}" stroke="#8a9892" stroke-width="2" marker-start="url(#pa2)" marker-end="url(#pa2)"/>`; });
   P.forEach(([x,y,t,d,f,c])=>{ s+=`<rect x="${x-80}" y="${y-26}" width="160" height="52" rx="12" fill="${f}" stroke="${c}"/><text x="${x}" y="${y-3}" font-size="14" text-anchor="middle" font-weight="700" fill="${c}">${t}</text><text x="${x}" y="${y+15}" font-size="11.5" text-anchor="middle" fill="#55605a">${d}</text>`; });
   return s+`<text x="260" y="140" font-size="12" text-anchor="middle" fill="#55605a">um influencia o outro:</text><text x="260" y="156" font-size="12" text-anchor="middle" fill="#55605a">mudar um deles muda os outros</text></svg>`; },
 'termometro': ()=>{ let s=`<svg viewBox="0 0 520 230" role="img" aria-label="Termômetro das emoções de 0 a 10">`; const Z=[[0,3,'#2f8f5b','0 a 3: calmo','consigo pensar e escolher'],[4,6,'#c99a12','4 a 6: atenção','hora de usar as técnicas'],[7,10,'#c0392b','7 a 10: muito intenso','pausa, segurança, pedir ajuda']];
   s+=`<rect x="70" y="16" width="36" height="180" rx="18" fill="#f1f4f2" stroke="#8a9892"/><circle cx="88" cy="205" r="20" fill="#c0392b"/>`;
   for(let v=0;v<=10;v++){ const y=190-v*16.5; const c=v<=3?'#2f8f5b':v<=6?'#c99a12':'#c0392b'; s+=`<rect x="76" y="${y-8}" width="24" height="15" fill="${c}" opacity="${.35+v*.06}"/><text x="60" y="${y+4}" font-size="11" text-anchor="end" fill="#55605a">${v}</text>`; }
   Z.forEach(([a,b,c,t,d],i)=>{ const y=190-((a+b)/2)*16.5; s+=`<line x1="112" y1="${y}" x2="150" y2="${y}" stroke="${c}" stroke-width="2"/><rect x="152" y="${y-22}" width="340" height="44" rx="10" fill="#fff" stroke="${c}" stroke-width="1.5"/><text x="166" y="${y-3}" font-size="13.5" font-weight="700" fill="${c}">${t}</text><text x="166" y="${y+14}" font-size="12" fill="#1d2521">${d}</text>`; });
   return s+'</svg>'; },
 'escala-humor': ()=>{ let s=`<svg viewBox="0 0 520 250" role="img" aria-label="Escala do humor de menos 3 a mais 3">`; const N=[[3,'Mania: sem dormir, sem freio, riscos','#c0562f'],[2,'Muito acelerado, irritado, gastando','#e08a4f'],[1,'Mais animado e falante que o normal','#e7b36d'],[0,'Humor estável: eu mesmo','#2f8f5b'],[-1,'Um pouco para baixo, cansado','#8fb0d9'],[-2,'Triste, sem vontade, isolado','#5d86c2'],[-3,'Depressão grave: sem sair da cama, ideias de morte','#2e548f']];
   N.forEach(([v,t,c],i)=>{ const y=14+i*33; s+=`<rect x="20" y="${y}" width="56" height="28" rx="6" fill="${c}"/><text x="48" y="${y+19}" font-size="14" font-weight="700" text-anchor="middle" fill="#fff">${v>0?'+'+v:v}</text><rect x="84" y="${y}" width="416" height="28" rx="6" fill="#f6f8f7" stroke="#d5ddd9"/><text x="96" y="${y+19}" font-size="12.5" fill="#1d2521">${esc(t)}</text>`; }); return s+'</svg>'; },
 'relogio-biologico': ()=>{ const cx=150,cy=125,R=95; let s=`<svg viewBox="0 0 520 250" role="img" aria-label="Relógio biológico">`;
   const arc=(h1,h2,r,c,w)=>{ const a=h=>(h/24)*2*Math.PI-Math.PI/2; const p=h=>[cx+r*Math.cos(a(h)),cy+r*Math.sin(a(h))]; const [x1,y1]=p(h1),[x2,y2]=p(h2); const large=((h2-h1+24)%24)>12?1:0; return `<path d="M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="${w}"/>`; };
   s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#f6f8f7" stroke="#b9c4be"/>`+arc(6,18,R-12,'#f2c14e',16)+arc(18,6,R-12,'#2e548f',16)+arc(23,7,R-34,'#6b8f86',12)+arc(21,23,R-34,'#b39ddb',12);
   [0,6,12,18].forEach(h=>{ const a=(h/24)*2*Math.PI-Math.PI/2; s+=`<text x="${cx+(R+14)*Math.cos(a)}" y="${cy+(R+14)*Math.sin(a)+4}" font-size="12" text-anchor="middle" fill="#55605a">${h}h</text>`; });
   s+=`<text x="${cx}" y="${cy+4}" font-size="12" text-anchor="middle" fill="#1d2521" font-weight="700">24 horas</text>`;
   [['#f2c14e','Luz do dia: acorda o relógio (sol pela manhã)'],['#2e548f','Escuro: o corpo prepara o sono'],['#b39ddb','Melatonina sobe à noite (luz de tela atrapalha)'],['#6b8f86','Sono: melhor em horário fixo']].forEach(([c,t],i)=>{ s+=`<rect x="280" y="${50+i*40}" width="16" height="16" rx="3" fill="${c}"/>`+peTxt(304,58+i*40,t,32,{a:'start',fs:12}); });
   return s+'</svg>'; },
 'ciclos-sono': ()=>{ const X=h=>72+h*54, Y=d=>40+d*36; let s=`<svg viewBox="0 0 520 220" role="img" aria-label="Ciclos do sono ao longo da noite">`; const L=['Acordado','Sono leve','Sono profundo','Sono REM (sonhos)'];
   [0,1,2].forEach((d,i)=>{ s+=`<text x="66" y="${Y(d)+4}" font-size="11" text-anchor="end" fill="#55605a">${['Acordado','Leve','Profundo'][i]}</text><line x1="72" x2="510" y1="${Y(d)}" y2="${Y(d)}" stroke="#e1e7e4"/>`; });
   const pts=[[0,0],[.3,1],[.7,2],[1.2,2],[1.4,1],[1.5,.6],[1.8,1],[2.1,2],[2.5,2],[2.9,.6],[3.2,1],[3.5,1.6],[3.9,1],[4.4,.6],[4.8,1],[5.3,.6],[6,1],[6.5,.5],[7,.6],[7.6,0]];
   s+=`<path d="${pts.map((p,i)=>(i?'L':'M')+X(p[0])+' '+Y(p[1])).join(' ')}" fill="none" stroke="#1f4e8c" stroke-width="2.5"/>`;
   [[1.5,.6],[2.9,.6],[4.4,.6],[5.3,.6],[6.5,.5]].forEach(([h,d])=>{ s+=`<circle cx="${X(h)}" cy="${Y(d)}" r="5" fill="#b39ddb"/>`; });
   for(let h=0;h<=8;h++) s+=`<text x="${X(h)}" y="170" font-size="11" text-anchor="middle" fill="#55605a">${h}h</text>`;
   return s+`<circle cx="30" cy="196" r="5" fill="#b39ddb"/>`+peTxt(40,200,'sono REM (sonhos). A noite tem 4 a 6 ciclos de cerca de 90 minutos; acordar rapidamente entre eles é normal.',80,{a:'start',fs:12})+`</svg>`; },
 'pressao-sono': ()=>{ const X=h=>40+h*19, Y=v=>170-v*120; let s=`<svg viewBox="0 0 520 210" role="img" aria-label="Pressão de sono ao longo do dia">`;
   s+=`<rect x="${X(16)}" y="40" width="${X(24)-X(16)}" height="130" fill="#eef2f8"/><text x="${(X(16)+X(24))/2}" y="160" font-size="12" text-anchor="middle" fill="#2e548f" font-weight="700">noite (sono)</text>`;
   s+=`<path d="M${X(0)} ${Y(.1)} L${X(9)} ${Y(.55)} L${X(10)} ${Y(.35)} L${X(16)} ${Y(.75)} L${X(24)} ${Y(.1)}" fill="none" stroke="#c0562f" stroke-width="2.5" stroke-dasharray="6 4"/>`;
   s+=`<path d="M${X(0)} ${Y(.1)} L${X(16)} ${Y(.95)} L${X(24)} ${Y(.1)}" fill="none" stroke="currentColor" stroke-width="3"/>`;
   [[0,'acordar'],[8,'8 h'],[16,'deitar'],[24,'acordar']].forEach(([h,t])=>{ s+=`<text x="${X(h)}" y="188" font-size="11" text-anchor="${h===0?'start':h===24?'end':'middle'}" fill="#55605a">${t}</text>`; });
   s+=`<text x="${X(16)-6}" y="${Y(.95)-8}" font-size="12" text-anchor="end" fill="currentColor" font-weight="700">pressão de sono alta: dormir fica fácil</text><text x="${X(10)}" y="${Y(.35)+22}" font-size="12" text-anchor="middle" fill="#c0562f">cochilo gasta a pressão</text>`;
   return s+`<text x="260" y="206" font-size="12" text-anchor="middle" fill="#55605a">quanto mais tempo acordado, maior a vontade de dormir à noite</text></svg>`; },
 'janela-tolerancia': ()=>{ let s=`<svg viewBox="0 0 520 220" role="img" aria-label="Janela de tolerância">`; s+=`<rect x="20" y="10" width="480" height="60" fill="#fbe7e4"/><rect x="20" y="70" width="480" height="70" fill="#e3f0ea"/><rect x="20" y="140" width="480" height="60" fill="#e2e9f5"/>`;
   s+=`<text x="34" y="34" font-size="13" font-weight="700" fill="#c0392b">Alerta demais</text><text x="34" y="54" font-size="12" fill="#1d2521">coração dispara, raiva, pânico, impulsos</text><text x="34" y="98" font-size="13" font-weight="700" fill="currentColor">Janela de tolerância</text><text x="34" y="118" font-size="12" fill="#1d2521">consigo sentir, pensar e agir ao mesmo tempo</text><text x="34" y="164" font-size="13" font-weight="700" fill="#1f4e8c">Desligado</text><text x="34" y="184" font-size="12" fill="#1d2521">vazio, anestesiado, longe, sem reação</text>`;
   s+=`<path d="M330 105 C360 105 360 30 390 30 S420 105 440 105 S460 175 480 170" fill="none" stroke="#1d2521" stroke-width="2.5"/><text x="260" y="214" font-size="11.5" text-anchor="middle" fill="#55605a">as técnicas ajudam a voltar para a faixa verde</text>`;
   return s+'</svg>'; },
 'corpo-ansiedade': ()=>{ let s=`<svg viewBox="0 0 520 280" role="img" aria-label="Sinais da ansiedade no corpo">`;
   s+=`<g fill="#e7ecea" stroke="#8a9892" stroke-width="1.5"><circle cx="260" cy="40" r="24"/><path d="M228 72h64l14 70-14 4-8-40v140h-22l-2-80-2 80h-22V106l-8 40-14-4z"/></g>`;
   const L=[[260,40,'Tontura, cabeça leve',80,34],[258,92,'Coração acelerado, aperto no peito',430,92],[262,84,'Falta de ar, respirar rápido',80,100],[262,130,'Estômago embrulhado, diarreia',430,150],[300,140,'Tremor e suor nas mãos',430,208],[235,120,'Músculos tensos, dor no pescoço',80,170],[250,230,'Pernas bambas, formigamento',80,230]];
   L.forEach(([x,y,t,tx,ty])=>{ s+=`<line x1="${x}" y1="${y}" x2="${tx+(tx<260?60:-60)}" y2="${ty}" stroke="#c0562f" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="3.5" fill="#c0562f"/>`+peTxt(tx,ty+4,t,24,{fs:11.5}); });
   return s+`<text x="260" y="274" font-size="12" text-anchor="middle" fill="#55605a">são reações de alarme do corpo: desconfortáveis, mas não perigosas</text></svg>`; },
 'sinapse': ()=>{ let s=`<svg viewBox="0 0 520 220" role="img" aria-label="Comunicação entre neurônios">`;
   s+=`<path d="M20 60 C120 40 160 70 200 90 L200 150 C160 170 120 190 20 170z" fill="#dbe8f7" stroke="#1f4e8c"/><path d="M500 60 C400 40 360 70 320 90 L320 150 C360 170 400 190 500 170z" fill="#e3f0ea" stroke="currentColor"/>`;
   [[230,100],[245,125],[235,145],[260,110],[270,135],[285,120],[250,85]].forEach(([x,y])=>{ s+=`<circle cx="${x}" cy="${y}" r="5" fill="#e0a23a"/>`; });
   [95,120,145].forEach(y=>{ s+=`<path d="M320 ${y-9} a9 9 0 0 1 0 18" fill="none" stroke="currentColor" stroke-width="3"/>`; });
   s+=`<text x="100" y="118" font-size="13" text-anchor="middle" font-weight="700" fill="#1f4e8c">neurônio 1</text><text x="420" y="118" font-size="13" text-anchor="middle" font-weight="700" fill="currentColor">neurônio 2</text>`;
   s+=`<text x="260" y="40" font-size="12" text-anchor="middle" fill="#8a5a12" font-weight="700">mensageiros químicos</text><text x="260" y="56" font-size="11.5" text-anchor="middle" fill="#55605a">(serotonina, dopamina, noradrenalina)</text>`;
   return s+peTxt(260,196,'Os remédios ajustam essa comunicação. O cérebro leva semanas para se adaptar, por isso o efeito não é imediato.',78,{fs:12,c:'#55605a'})+'</svg>'; },
 'caminho-recuperacao': ()=>{ const X=t=>40+t*46, Y=v=>180-v*140; let s=`<svg viewBox="0 0 520 220" role="img" aria-label="O caminho da recuperação">`;
   s+=`<line x1="40" y1="180" x2="500" y2="180" stroke="#8a9892"/><path d="M${X(0)} ${Y(.1)} L${X(10)} ${Y(.9)}" stroke="#b9c4be" stroke-width="2" stroke-dasharray="6 5"/>`;
   const p=[[0,.1],[1,.25],[1.7,.18],[2.5,.38],[3.2,.3],[4,.5],[4.6,.35],[5.3,.55],[6.2,.62],[6.8,.5],[7.6,.72],[8.5,.78],[9.2,.72],[10,.9]];
   s+=`<path d="${p.map((q,i)=>(i?'L':'M')+X(q[0])+' '+Y(q[1])).join(' ')}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`;
   s+=`<text x="${X(4.6)}" y="${Y(.35)+22}" font-size="12" text-anchor="middle" fill="#c0562f">recaídas e dias ruins fazem parte</text><text x="${X(9)}" y="${Y(.9)-12}" font-size="12" text-anchor="middle" fill="currentColor" font-weight="700">a tendência é melhorar</text>`;
   return s+`<text x="270" y="205" font-size="12" text-anchor="middle" fill="#55605a">tempo</text></svg>`; },
 'rede-apoio': ()=>{ const cx=180,cy=120; let s=`<svg viewBox="0 0 520 240" role="img" aria-label="Minha rede de apoio">`; [[110,'#eef2f8'],[78,'#e3f0ea'],[46,'#fbe9d9']].forEach(([r,f])=>{ s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="#b9c4be"/>`; });
   s+=`<circle cx="${cx}" cy="${cy}" r="18" fill="currentColor"/><text x="${cx}" y="${cy+4}" font-size="12" text-anchor="middle" fill="#fff" font-weight="700">Eu</text><text x="${cx}" y="${cy-28}" font-size="11" text-anchor="middle" fill="#8a4b12">mais próximos</text><text x="${cx}" y="${cy-60}" font-size="11" text-anchor="middle" fill="currentColor">amigos, vizinhos</text><text x="${cx}" y="${cy-92}" font-size="11" text-anchor="middle" fill="#2e548f">serviços de saúde</text>`;
   [['Mais próximos',60],['Amigos e comunidade',120],['Serviços (UBS, CAPS, equipe)',180]].forEach(([t,y])=>{ s+=`<text x="320" y="${y-18}" font-size="12.5" font-weight="700" fill="#1d2521">${t}</text><line x1="320" x2="500" y1="${y+2}" y2="${y+2}" stroke="#b9c4be"/><line x1="320" x2="500" y1="${y+22}" y2="${y+22}" stroke="#b9c4be"/>`; });
   return s+'</svg>'; },
 'balanca': ()=>{ let s=`<svg viewBox="0 0 520 220" role="img" aria-label="Balança de decisão">`; s+=`<path d="M260 30v160M200 200h120" stroke="#55605a" stroke-width="3"/><path d="M110 60 L410 44" stroke="#55605a" stroke-width="3"/><circle cx="260" cy="52" r="6" fill="#55605a"/>`;
   s+=`<path d="M110 60 l-60 70h120z" fill="#fbe7e4" stroke="#c0392b"/><path d="M410 44 l-60 70h120z" fill="#e3f0ea" stroke="currentColor"/>`;
   s+=`<text x="110" y="152" font-size="13" text-anchor="middle" font-weight="700" fill="#c0392b">Continuar como está</text><text x="410" y="136" font-size="13" text-anchor="middle" font-weight="700" fill="currentColor">Mudar</text>`;
   return s+`<text x="260" y="216" font-size="12" text-anchor="middle" fill="#55605a">pese com calma os ganhos e as perdas de cada lado</text></svg>`; },
 'litio-faixa': ()=>{ let s=`<svg viewBox="0 0 520 190" role="img" aria-label="Faixa de lítio no sangue">`; const X=v=>30+v*230;
   s+=`<rect x="${X(0)}" y="40" width="${X(.6)-X(0)}" height="36" fill="#dbe8f7"/><rect x="${X(.6)}" y="40" width="${X(1.2)-X(.6)}" height="36" fill="#cfe8dc"/><rect x="${X(1.2)}" y="40" width="${X(2)-X(1.2)}" height="36" fill="#f6d0c9"/>`;
   [0,.6,.8,1,1.2,1.5,2].forEach(v=>{ s+=`<text x="${X(v)}" y="92" font-size="11" text-anchor="middle" fill="#55605a">${String(v).replace('.',',')}</text>`; });
   s+=`<text x="${(X(0)+X(.6))/2}" y="63" font-size="12" text-anchor="middle" fill="#1f4e8c" font-weight="700">pode ser pouco</text><text x="${(X(.6)+X(1.2))/2}" y="63" font-size="12" text-anchor="middle" fill="currentColor" font-weight="700">faixa usual</text><text x="${(X(1.2)+X(2))/2}" y="63" font-size="12" text-anchor="middle" fill="#c0392b" font-weight="700">risco de intoxicação</text>`;
   s+=`<text x="260" y="112" font-size="11.5" text-anchor="middle" fill="#55605a">lítio no sangue (mEq/L), colhido cerca de 12 horas após a última dose; sua equipe define a sua faixa</text>`;
   return s+peTxt(260,150,'Sinais de excesso: diarreia ou vômitos, tremor forte, fala enrolada, andar cambaleante, confusão. Procure atendimento no mesmo dia.',80,{fs:12,c:'#c0392b'})+'</svg>'; },
 'clozapina-exames': ()=>{ let s=`<svg viewBox="0 0 520 170" role="img" aria-label="Calendário de exames de sangue da clozapina">`; const X=w=>30+w*9.2;
   for(let w=0;w<18;w++) s+=`<rect x="${X(w)}" y="46" width="7" height="30" rx="2" fill="#1f4e8c"/>`;
   for(let m=0;m<8;m++) s+=`<rect x="${X(18)+14+m*30}" y="46" width="7" height="30" rx="2" fill="currentColor"/>`;
   s+=`<text x="${X(0)}" y="34" font-size="12.5" text-anchor="start" font-weight="700" fill="#1f4e8c">toda semana nas primeiras 18 semanas</text><text x="${X(18)+14+7*30+7}" y="34" font-size="12.5" text-anchor="end" font-weight="700" fill="currentColor">depois, uma vez por mês</text>`;
   return s+peTxt(260,115,'O exame (hemograma) confere as células de defesa do sangue. Sem o resultado liberado, a farmácia não entrega o remédio. Sempre siga o calendário da sua equipe.',80,{fs:12,c:'#55605a'})+'</svg>'; },
 'abstinencia-alcool': ()=>{ let s=`<svg viewBox="0 0 520 230" role="img" aria-label="Linha do tempo da abstinência de álcool">`; const X=h=>40+h*4.7;
   [[6,24,'#d99a3e','6 a 24 h','tremor, suor, ansiedade, enjoo, insônia'],[12,48,'#e0703f','12 a 48 h','risco de convulsão e de alucinações'],[48,96,'#c0392b','48 a 96 h','delirium tremens: confusão, febre, agitação (emergência)']].forEach(([a,b,c,t,d],i)=>{ const y=24+i*46; s+=`<text x="40" y="${y}" font-size="12.5" font-weight="700" fill="${c}">${t}</text><text x="118" y="${y}" font-size="12" fill="#1d2521">${esc(d)}</text><rect x="${X(a)}" y="${y+8}" width="${X(b)-X(a)}" height="12" rx="4" fill="${c}"/>`; });
   s+=`<line x1="${X(0)}" y1="170" x2="${X(96)}" y2="170" stroke="#8a9892" stroke-width="2"/>`;[0,24,48,72,96].forEach(h=>{ s+=`<line x1="${X(h)}" y1="165" x2="${X(h)}" y2="175" stroke="#8a9892"/><text x="${X(h)}" y="190" font-size="11" text-anchor="middle" fill="#55605a">${h} h</text>`; });
   return s+`<text x="260" y="220" font-size="12" text-anchor="middle" fill="#55605a">horas depois da última dose; parar de beber de uma vez exige avaliação médica</text></svg>`; },
 'ciclo-menstrual': ()=>{ const X=d=>30+d*16.5; let s=`<svg viewBox="0 0 520 190" role="img" aria-label="Sintomas ao longo do ciclo menstrual">`;
   s+=`<rect x="${X(1)}" y="40" width="${X(6)-X(1)}" height="90" fill="#f6d0c9"/><rect x="${X(15)}" y="40" width="${X(28)-X(15)}" height="90" fill="#efe6f7"/>`;
   s+=`<path d="M${X(1)} 120 L${X(6)} 122 L${X(14)} 125 C${X(18)} 118 ${X(22)} 80 ${X(26)} 55 L${X(28)} 60 L${X(29)} 118" fill="none" stroke="#7c4dbd" stroke-width="3"/>`;
   [1,7,14,21,28].forEach(d=>{ s+=`<text x="${X(d)}" y="148" font-size="11" text-anchor="middle" fill="#55605a">dia ${d}</text>`; });
   s+=`<text x="${(X(1)+X(6))/2}" y="32" font-size="12" text-anchor="middle" fill="#a53a22" font-weight="700">menstruação</text><text x="${(X(15)+X(28))/2}" y="32" font-size="12" text-anchor="middle" fill="#5a3a94" font-weight="700">fase depois da ovulação</text>`;
   return s+peTxt(260,172,'No TDPM, os sintomas sobem na semana antes da menstruação e melhoram poucos dias depois que ela começa.',80,{fs:12,c:'#55605a'})+`</svg>`; },
 'prato': ()=>{ let s=`<svg viewBox="0 0 520 220" role="img" aria-label="Prato equilibrado">`; const cx=140,cy=110,R=90;
   s+=`<circle cx="${cx}" cy="${cy}" r="${R+8}" fill="#f1f4f2" stroke="#b9c4be"/><path d="M${cx} ${cy} L${cx} ${cy-R} A${R} ${R} 0 0 1 ${cx} ${cy+R} Z" fill="#b6dcb9"/><path d="M${cx} ${cy} L${cx} ${cy+R} A${R} ${R} 0 0 1 ${cx-R} ${cy} Z" fill="#f2d49b"/><path d="M${cx} ${cy} L${cx-R} ${cy} A${R} ${R} 0 0 1 ${cx} ${cy-R} Z" fill="#f2b8a2"/>`;
   s+=`<text x="${cx+45}" y="${cy+4}" font-size="12.5" text-anchor="middle" font-weight="700" fill="#1f6b45">metade</text><text x="${cx-45}" y="${cy+48}" font-size="12" text-anchor="middle" fill="#8a5a12" font-weight="700">1/4</text><text x="${cx-45}" y="${cy-40}" font-size="12" text-anchor="middle" fill="#a53a22" font-weight="700">1/4</text>`;
   [['#b6dcb9','Metade: verduras e legumes'],['#f2d49b','Um quarto: arroz, feijão, massa, mandioca'],['#f2b8a2','Um quarto: carne, frango, peixe, ovo'],['#dbe8f7','Água em vez de refrigerante e suco adoçado']].forEach(([c,t],i)=>{ s+=`<rect x="270" y="${48+i*38}" width="16" height="16" rx="3" fill="${c}"/>`+peTxt(294,56+i*38,t,30,{a:'start',fs:12.5}); });
   return s+'</svg>'; },
 'refeicoes-dia': ()=>{ const X=h=>30+(h-6)*28.5; let s=`<svg viewBox="0 0 520 156" role="img" aria-label="Refeições ao longo do dia">`; s+=`<line x1="${X(6)}" y1="70" x2="${X(22)}" y2="70" stroke="#8a9892" stroke-width="2"/>`;
   [[7,'Café da manhã',1],[10,'Lanche',0],[13,'Almoço',1],[16,'Lanche',0],[19.5,'Jantar',1],[21.5,'Ceia (se preciso)',0]].forEach(([h,t,g])=>{ s+=`<circle cx="${X(h)}" cy="70" r="${g?13:9}" fill="${g?'currentColor':'#8fc7b3'}"/><text x="${X(h)}" y="${g?46:(h>21?118:52)}" font-size="12" text-anchor="middle" font-weight="${g?700:400}" fill="#1d2521">${t}</text><text x="${X(h)}" y="100" font-size="11" text-anchor="middle" fill="#55605a">${String(h).replace('.5',':30')}${String(h).includes('.')?'':'h'}</text>`; });
   return s+`<text x="260" y="144" font-size="12" text-anchor="middle" fill="#55605a">comer a cada 3 a 4 horas evita a fome intensa que puxa a compulsão</text></svg>`; },
 'iceberg': ()=>{ let s=`<svg viewBox="0 0 520 270" role="img" aria-label="O comportamento é a ponta do iceberg">`; s+=`<rect x="0" y="86" width="520" height="184" fill="#dbe8f7"/><path d="M260 18 L304 86 L216 86z" fill="#fff" stroke="#8aa7cf" stroke-width="1.5"/><path d="M216 86 L304 86 L470 150 L420 250 L100 252 L50 150z" fill="#eef4fb" stroke="#8aa7cf" stroke-width="1.5"/>`;
   s+=`<text x="316" y="44" font-size="13" font-weight="700" fill="#1d2521">O que vemos:</text><text x="316" y="62" font-size="12.5" fill="#1d2521">grito, agressão, recusa, choro</text>`;
   ['Dor ou desconforto','Fome, sede, sono ruim','Medo ou confusão','Barulho, luz, mudança de rotina','Intestino preso, infecção','Dificuldade de se comunicar'].forEach((t,i)=>{ s+=`<text x="${i%2?340:180}" y="${126+Math.floor(i/2)*36}" font-size="12" text-anchor="middle" fill="#1f4e8c">${t}</text>`; });
   return s+`<text x="260" y="266" font-size="11.5" text-anchor="middle" fill="#1f4e8c">embaixo da água: as causas que precisam ser procuradas</text></svg>`; },
 'organizador': ()=>{ let s=`<svg viewBox="0 0 520 160" role="img" aria-label="Organizador semanal de comprimidos">`; const D=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
   D.forEach((d,i)=>{ const x=22+i*70; s+=`<text x="${x+30}" y="22" font-size="12" text-anchor="middle" font-weight="700" fill="#1d2521">${d}</text><rect x="${x}" y="30" width="60" height="44" rx="8" fill="#fdf1d6" stroke="#c99a12"/><rect x="${x}" y="80" width="60" height="44" rx="8" fill="#e2e9f5" stroke="#2e548f"/><circle cx="${x+22}" cy="52" r="6" fill="#fff" stroke="#8a9892"/><circle cx="${x+38}" cy="102" r="6" fill="#fff" stroke="#8a9892"/>`; });
   return s+`<text x="12" y="57" font-size="10" fill="#8a5a12" transform="rotate(-90 12 57)">manhã</text><text x="12" y="104" font-size="10" fill="#2e548f" transform="rotate(-90 12 104)">noite</text><text x="260" y="148" font-size="12" text-anchor="middle" fill="#55605a">montar a semana de uma vez ajuda a não esquecer nem repetir doses</text></svg>`; },
 'posicao-lateral': ()=>{ let s=`<svg viewBox="0 0 520 190" role="img" aria-label="Posição lateral de segurança">`; s+=`<line x1="30" y1="150" x2="490" y2="150" stroke="#b9c4be" stroke-width="2"/>`;
   s+=`<g fill="#e7ecea" stroke="#55605a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><circle cx="120" cy="118" r="20"/><path d="M142 118 L300 112 L300 140 L142 142z"/><path d="M300 118 L380 110 L420 146 M300 134 L360 146 L400 146" fill="none"/><path d="M180 116 L200 80 L230 96 M160 140 L120 148" fill="none"/></g>`;
   s+=`<path d="M112 138 q-4 10 4 14" stroke="#1f4e8c" stroke-width="2" fill="none"/>`;
   return s+peTxt(260,40,'Deite de lado, cabeça apoiada e levemente para trás, perna de cima dobrada. Assim a saliva escorre e a respiração fica livre.',74,{fs:12.5})+`<text x="260" y="176" font-size="12" text-anchor="middle" fill="#55605a">nunca coloque nada na boca da pessoa durante a crise</text></svg>`; },
 'dor-ritmo': ()=>{ const X=d=>40+d*33, Y=v=>150-v*96; let s=`<svg viewBox="0 0 520 200" role="img" aria-label="Exagerar e parar versus ritmo constante">`; s+=`<line x1="40" y1="150" x2="500" y2="150" stroke="#8a9892"/>`;
   s+=`<path d="M${X(0)} ${Y(.2)} L${X(1)} ${Y(.95)} L${X(2)} ${Y(.1)} L${X(3)} ${Y(.1)} L${X(4)} ${Y(.9)} L${X(5)} ${Y(.05)} L${X(6)} ${Y(.1)} L${X(7)} ${Y(.85)} L${X(8)} ${Y(.05)} L${X(9)} ${Y(.1)} L${X(10)} ${Y(.8)} L${X(11)} ${Y(.1)} L${X(12)} ${Y(.1)} L${X(13)} ${Y(.75)}" fill="none" stroke="#c0562f" stroke-width="2.5"/>`;
   s+=`<path d="M${X(0)} ${Y(.35)} L${X(13)} ${Y(.62)}" fill="none" stroke="currentColor" stroke-width="3.5"/>`;
   s+=`<text x="${X(2.2)}" y="24" font-size="12" fill="#c0562f" font-weight="700">exagerar no dia bom e ficar de cama depois</text><text x="${X(2.2)}" y="42" font-size="12" fill="currentColor" font-weight="700">ritmo constante, aumentando aos poucos</text>`;
   return s+`<text x="270" y="172" font-size="12" text-anchor="middle" fill="#55605a">dias</text><text x="270" y="194" font-size="12" text-anchor="middle" fill="#55605a">o ritmo constante leva mais longe, com menos crises de dor</text></svg>`; },
 'onda-panico': ()=>{ const X=m=>50+m*42, Y=v=>150-v*110; let s=`<svg viewBox="0 0 520 190" role="img" aria-label="A crise de pânico passa sozinha">`; s+=`<line x1="50" y1="150" x2="500" y2="150" stroke="#8a9892"/>`;
   s+=`<path d="M${X(0)} ${Y(.05)} C${X(1)} ${Y(.2)} ${X(1.5)} ${Y(1)} ${X(2.5)} ${Y(1)} S${X(6)} ${Y(.3)} ${X(10)} ${Y(.08)}" fill="#fbe7e4" stroke="#c0392b" stroke-width="3"/>`;
   [0,2,4,6,8,10].forEach(m=>{ s+=`<text x="${X(m)}" y="168" font-size="11" text-anchor="middle" fill="#55605a">${m*3} min</text>`; });
   s+=`<text x="${X(2.5)}" y="${Y(1)-10}" font-size="12" text-anchor="middle" fill="#c0392b" font-weight="700">pico em cerca de 10 minutos</text><text x="${X(5.6)}" y="${Y(.62)}" font-size="12" fill="#1d2521">e depois diminui,</text><text x="${X(5.6)}" y="${Y(.62)+15}" font-size="12" fill="#1d2521">mesmo sem fazer nada</text>`;
   return s+`<text x="275" y="186" font-size="12" text-anchor="middle" fill="#55605a">fugir ou pedir socorro não é o que faz a crise passar: ela passa sozinha</text></svg>`; }
});
function peBloco2(b){
  const T=b.titulo?`<h3>${esc(b.titulo)}</h3>`:''; const I=b.texto?`<p>${md(b.texto)}</p>`:'';
  switch(b.tipo){
    case 'figura': return PE_FIG[b.figura]?`<section class="pe-b">${T}<figure class="pe-fig">${PE_FIG[b.figura]()}${b.legenda?`<figcaption>${md(b.legenda)}</figcaption>`:''}</figure></section>`:'';
    case 'ciclo': return `<section class="pe-b">${T}${I}<figure class="pe-fig">${cicloSVG(arr(b.itens),b.nome||b.titulo||'O ciclo')}</figure></section>`;
    case 'fluxo': return `<section class="pe-b">${T}${I}<ol class="pe-fluxo">${arr(b.itens).map((x,i)=>{ const o=typeof x==='string'?{t:x}:x; return `<li><div class="pf-box${o.alerta?' al':''}">${o.icone?peIcon(o.icone):''}<div><b>${md(o.t||'')}</b>${o.d?`<p>${md(o.d)}</p>`:''}</div></div>${o.sim||o.nao?`<div class="pf-dec">${o.sim?`<span class="pf-s">Sim: ${md(o.sim)}</span>`:''}${o.nao?`<span class="pf-n">Não: ${md(o.nao)}</span>`:''}</div>`:''}</li>`; }).join('')}</ol></section>`;
    case 'linha_tempo': return `<section class="pe-b">${T}${I}<ol class="pe-lt" style="--n:${arr(b.itens).length}">${arr(b.itens).map(x=>`<li><span class="lt-q">${esc(x.quando||'')}</span><span class="lt-p"></span><span class="lt-t">${md(x.o_que||'')}</span></li>`).join('')}</ol></section>`;
    case 'escala': { const it=arr(b.itens), n=it.length; const num=x=>{ const m=String(x.nivel||'').replace(',','.').match(/[-+]?\d+(\.\d+)?/); return m?parseFloat(m[0]):NaN; }; const vs=it.map(num); const ok=vs.every(v=>!isNaN(v)); const mn=Math.min(...vs), mx=Math.max(...vs); const sent=b.sentido||'alto_ruim';
      const cor=(x,i)=>{ const h=n>1?i/(n-1):0; if(b.cores==='humor'){ const P=['#c0562f','#e08a4f','#e7b36d','#2f8f5b','#8fb0d9','#5d86c2','#2e548f']; return ok&&mx<=3&&mn>=-3?P[Math.round(3-vs[i])]:P[Math.round(h*6)]; } if(sent==='neutro') return `hsl(168 45% ${Math.round(58-h*30)}%)`; let r; if(sent==='primeiro_ruim'||!ok) r=1-h; else { const t=mx>mn?(vs[i]-mn)/(mx-mn):0; r=sent==='alto_bom'?1-t:t; } return `hsl(${Math.round(132-r*124)} 52% 40%)`; };
      return `<section class="pe-b">${T}${I}<div class="pe-esc">${it.map((x,i)=>{ const c=cor(x,i); return `<div class="pe-esc-l"><span class="pe-esc-n" style="background:${c}">${esc(x.nivel||'')}</span><span>${md(x.texto||'')}</span></div>`; }).join('')}</div></section>`; }
    case 'cartao': return `<section class="pe-b"><div class="pe-cartao"><span class="pe-tes">✂ recorte e guarde na carteira</span><div class="pe-cartao-in"><h4>${peIcon(b.icone||'alerta')} ${esc(b.titulo||'')}</h4>${b.texto?`<p>${md(b.texto)}</p>`:''}<ul>${arr(b.itens).map(t=>`<li>${md(t)}</li>`).join('')}</ul></div></div></section>`;
    case 'icones': return `<section class="pe-b">${T}${I}<div class="pe-icones">${arr(b.itens).map(x=>`<div class="pe-icone">${peIcon(x.icone,'currentColor')}<div>${x.t?`<b>${md(x.t)}</b>`:''}${x.d?`<span>${md(x.d)}</span>`:''}</div></div>`).join('')}</div></section>`;
  }
  return null;
}
function peTabela(b){
  const T=b.titulo?`<h3>${esc(b.titulo)}</h3>`:''; const cols=arr(b.colunas), rows=arr(b.linhas), lv=b.linhas_vazias||0;
  const temVazio=rows.some(r=>r.some(c=>!String(c).trim()));
  const preencher=lv>0||temVazio;
  if(!preencher) return `<section class="pe-b">${T}${b.texto?`<p>${md(b.texto)}</p>`:''}<div class="pe-tw"><table class="pe-t"><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  // pesos das colunas: textos livres ganham mais espaço; datas, notas e marcações ficam estreitas
  const w=cols.map((c,i)=>{ const n=norm(c); if(/^(seg|ter|qua|qui|sex|sab|dom)/.test(n)&&n.length<5) return 1; if(n.length<=26&&/(0 a 10|0 a 3|1 a 3|\(sim|sim ou|\?$|^c$|^v ou l$|\(x\)|quantos|vezes|copos|\(kg\)|\(cm\)|nota)/.test(n)) return 1.1; if(/^(data|dia|hora|semana|horario)/.test(n)&&n.length<16) return 1.2; if(/(o que|observa|situac|como|gatilho|exposic|atividade|preocup|sintomas|aconteceu|plano|meus|habilidade|muleta|temia|aprendi|sentia|fiz|comi|degrau|motivo|pensamento|resposta)/.test(n)) return 3; return 1.8; });
  const tw=w.reduce((a,x)=>a+x,0);
  const larga=cols.length>=6;
  const alta=lv>=8;
  const hRow= rows.length&&!lv ? 'pe-plano' : (lv>20?'pe-denso':'');
  return `<section class="pe-b pe-fill${larga?' pe-larga':''}${alta?' pe-nova':''}">${T}${b.texto?`<p>${md(b.texto)}</p>`:''}<div class="pe-tw"><table class="pe-t pe-tf ${hRow}"><colgroup>${w.map(x=>`<col style="width:${(x/tw*100).toFixed(1)}%">`).join('')}</colgroup><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${!String(c).trim()?' class="vz"':''}>${String(c).trim()?md(c):'&nbsp;'}</td>`).join('')}</tr>`).join('')}${Array.from({length:lv}).map(()=>`<tr>${cols.map(()=>'<td class="vz">&nbsp;</td>').join('')}</tr>`).join('')}</tbody></table></div></section>`;
}

function peBloco(b){
  { const x2=peBloco2(b); if(x2!==null) return x2; if(b.tipo==='tabela') return peTabela(b); }
  const T=b.titulo?`<h3>${esc(b.titulo)}</h3>`:'';
  const L=(x,cl)=>`<ul class="${cl||''}">${arr(x).map(t=>`<li>${md(t)}</li>`).join('')}</ul>`;
  switch(b.tipo){
    case 'lista': return `<section class="pe-b">${T}${b.texto?`<p>${md(b.texto)}</p>`:''}${L(b.itens)}</section>`;
    case 'passos': return `<section class="pe-b">${T}${b.texto?`<p>${md(b.texto)}</p>`:''}<ol class="pe-passos">${arr(b.itens).map(t=>`<li>${md(t)}</li>`).join('')}</ol></section>`;
    case 'checklist': return `<section class="pe-b">${T}${b.texto?`<p>${md(b.texto)}</p>`:''}${L(b.itens,'pe-check')}</section>`;
    case 'fazer': return `<section class="pe-b pe-fz">${T}<div class="pe-2"><div class="pe-sim"><h4>Faça</h4>${L(b.sim)}</div><div class="pe-nao"><h4>Evite</h4>${L(b.nao)}</div></div></section>`;
    case 'semaforo': return `<section class="pe-b">${T}<div class="pe-sem"><div class="s-v"><h4>Verde: estou bem</h4>${L(b.verde)}</div><div class="s-a"><h4>Amarelo: atenção</h4>${L(b.amarelo)}</div><div class="s-r"><h4>Vermelho: procurar ajuda</h4>${L(b.vermelho)}</div></div></section>`;
    case 'mitos': return `<section class="pe-b">${T}<div class="pe-mitos">${arr(b.itens).map(m=>`<div><p class="pe-mito"><b>Mito:</b> ${md(m.mito)}</p><p class="pe-fato"><b>Fato:</b> ${md(m.fato)}</p></div>`).join('')}</div></section>`;
    case 'tabela': return `<section class="pe-b">${T}${b.texto?`<p>${md(b.texto)}</p>`:''}<table class="pe-t"><thead><tr>${arr(b.colunas).map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${arr(b.linhas).map(r=>`<tr>${r.map(c=>`<td>${md(c)}</td>`).join('')}</tr>`).join('')}${Array.from({length:b.linhas_vazias||0}).map(()=>`<tr>${arr(b.colunas).map(()=>'<td>&nbsp;</td>').join('')}</tr>`).join('')}</tbody></table></section>`;
    case 'destaque': return `<section class="pe-b pe-dest">${T}<p>${md(b.texto||'')}</p></section>`;
    case 'anotar': return `<section class="pe-b">${T}${b.texto?`<p>${md(b.texto)}</p>`:''}<div class="pe-linhas">${Array.from({length:b.linhas_vazias||4}).map(()=>'<div></div>').join('')}</div></section>`;
    default: return `<section class="pe-b">${T}${String(b.texto||'').split(/\n\n+/).map(t=>`<p>${md(t)}</p>`).join('')}</section>`;
  }
}
function peFolha(g,s){
  const fig=s.figura&&PE_FIG[s.figura]?`<figure class="pe-fig">${PE_FIG[s.figura]()}${s.figura_legenda?`<figcaption>${md(s.figura_legenda)}</figcaption>`:''}</figure>`:'';
  return `<article class="pe-folha">
    <header class="pe-h"><div class="pe-marca"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="currentColor"/><rect x="6.5" y="12" width="19" height="8" rx="4" fill="#fff"/><path d="M16 12h5.5a4 4 0 0 1 0 8H16z" fill="#E9B949"/></svg><span>Material de orientação · ${esc(g)}</span></div><span class="pe-pub">Para: ${esc(s.publico||'paciente e família')}</span></header>
    <h1>${esc(s.titulo)}</h1>${s.subtitulo?`<p class="pe-sub">${md(s.subtitulo)}</p>`:''}
    ${s.figura_posicao==='fim'?'':fig}
    ${arr(s.blocos).map(peBloco).join('')}
    ${s.figura_posicao==='fim'?fig:''}
    ${arr(s.ajuda).length?`<section class="pe-b pe-ajuda"><h3>Procure ajuda imediatamente se</h3><ul>${s.ajuda.map(t=>`<li>${md(t)}</li>`).join('')}</ul><p class="pe-cvv">Emergência: SAMU 192 · CVV (apoio emocional, 24 horas): ligue 188 ou acesse cvv.org.br</p></section>`:''}
    <footer class="pe-rod"><div class="pe-prof"><span>Profissional:</span><span>Contato:</span><span>Próxima consulta:</span></div><p>Material educativo. Não substitui a consulta nem muda doses por conta própria: converse com sua equipe de saúde antes de qualquer mudança.${s.fonte?` Baseado em: ${esc(s.fonte)}.`:''}</p></footer>
  </article>`;
}
function imprimirPE(){
  const emFrame=(()=>{ try{ return window.self!==window.top; }catch(e){ return true; } })();
  if(emFrame){ toast('Na versão publicada, a impressão é bloqueada. Abra o arquivo offline (guia-psicofarmacos.html) para imprimir ou salvar em PDF.'); return; }
  setTimeout(()=>window.print(),200);
}
function renderPsico(arg){
  const M=document.getElementById('main'); const [slug,id]=String(arg||'').split('--'); const g=COND_SLUG[slug];
  const s=g&&arr(PE[g]).find(x=>x.id===id);
  if(!s){ renderPsicoLista(); return; }
  const outras=arr(PE[g]).filter(x=>x!==s);
  M.innerHTML=`<div class="pe-barra noprint"><a href="#condicao-${slug}">← ${esc(g)}</a><span class="pe-acoes"><button class="btn" id="pe-print">Imprimir ou salvar PDF</button></span></div>
    <div class="pe-papel">${peFolha(g,s)}</div>
    ${outras.length?`<div class="noprint pe-outras"><h2 class="itx-h">Outras fichas desta condição</h2><div class="pe-cards">${outras.map(x=>peCard(g,x)).join('')}</div></div>`:''}`;
  document.getElementById('pe-print').onclick=imprimirPE;
  document.title=s.titulo+' · Psicoeducação';
}
function peCard(g,s){ return `<a class="pe-card" href="#psico-${slugCond(g)}--${s.id}"><span class="pe-card-p">${esc(s.publico||'Paciente e família')}</span><b>${esc(s.titulo)}</b>${s.subtitulo?`<span>${esc(s.subtitulo)}</span>`:''}</a>`; }
function peSecao(g){ const l=arr(PE[g]); if(!l.length) return ''; return `<div class="pe-cards">${l.map(s=>peCard(g,s)).join('')}</div><p class="small muted">Fichas em linguagem simples para entregar ao paciente e à família. Abra a ficha e use “Imprimir ou salvar PDF” (no arquivo offline).</p>`; }
function renderPsicoLista(){
  const M=document.getElementById('main'); const gs=Object.keys(PE).filter(g=>arr(PE[g]).length).sort((a,b)=>a.localeCompare(b,'pt'));
  const pubs=['Paciente e família','Paciente','Família'].filter(p=>gs.some(g=>arr(PE[g]).some(s=>(s.publico||'Paciente e família')===p)));
  let q='', pub='';
  M.innerHTML=`<div class="page-h"><h1>Psicoeducação</h1><p>${PE_N} fichas para pacientes e famílias, por condição, prontas para imprimir.</p></div>
  <div class="pe-filtros noprint">
    <div class="cfiltro"><input id="pe-q" type="search" placeholder="Buscar ficha ou condição (ex.: sono, lítio, família)" aria-label="Buscar fichas de psicoeducação" autocomplete="off"></div>
    <div class="fbar" role="group" aria-label="Filtrar por público"><span class="small muted">Público:</span><button type="button" class="fchip on" data-pub="">Todos</button>${pubs.map(p=>`<button type="button" class="fchip" data-pub="${esc(p)}">${esc(p)}</button>`).join('')}</div>
    <div class="fbar"><span class="small muted" id="pe-n" aria-live="polite"></span><button type="button" class="fchip limpa" id="pe-abre">Expandir tudo</button><button type="button" class="fchip limpa" id="pe-fecha">Recolher tudo</button></div>
  </div><div id="pe-out"></div>`;
  const out=document.getElementById('pe-out');
  const pintar=()=>{ const nq=norm(q).trim(); let tot=0;
    const h=gs.map(g=>{ const l=arr(PE[g]).filter(s=>(!pub||(s.publico||'Paciente e família')===pub)&&(!nq||norm(g+' '+s.titulo+' '+(s.subtitulo||'')).includes(nq))); if(!l.length) return ''; tot+=l.length;
      return `<details class="pe-g" ${(nq||pub)?'open':''}><summary><span class="pe-gn">${esc(g)}</span><span class="small muted">${l.length} ${l.length===1?'ficha':'fichas'}</span></summary><div class="pe-cards">${l.map(s=>peCard(g,s)).join('')}</div><p class="small" style="margin:2px 0 10px"><a href="#condicao-${slugCond(g)}">Ver a condição: ${esc(g)}</a></p></details>`; }).join('');
    out.innerHTML=h||'<div class="panel empty">Nenhuma ficha encontrada. Tente outro termo ou limpe o filtro de público.</div>';
    document.getElementById('pe-n').textContent=`${tot} ${tot===1?'ficha':'fichas'}`; };
  pintar();
  document.getElementById('pe-q').addEventListener('input',e=>{ q=e.target.value; pintar(); });
  M.querySelectorAll('[data-pub]').forEach(b=>b.onclick=()=>{ pub=b.dataset.pub; M.querySelectorAll('[data-pub]').forEach(x=>x.classList.toggle('on',x===b)); pintar(); });
  document.getElementById('pe-abre').onclick=()=>out.querySelectorAll('details').forEach(d=>d.open=true);
  document.getElementById('pe-fecha').onclick=()=>out.querySelectorAll('details').forEach(d=>d.open=false);
  document.title='Psicoeducação · Guia de Psicofármacos';
}


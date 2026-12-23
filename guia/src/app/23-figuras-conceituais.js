/* =====================================================================
   FIGURAS CONCEITUAIS DESENHADAS (modelos das psicoterapias e das condições)
   todas em SVG temático: seguem a cor da aba, o modo escuro e a impressão
   ===================================================================== */
const FG={
  /* modo celular: as mesmas chamadas guardam o conteúdo, e FG.svg o entrega em pé (45-figuras-em-pe.js) */
  cel:false, G:null, guarda(k,o){ if(FG.cel) FG.G.s.push(Object.assign({k},o)); return FG.cel; }, L(w){ if(!FG.cel) return w; FG.G.w=350; return 350; },
  wrap(t,n){ const w=String(t||'').split(/\s+/); const L=[]; let c=''; w.forEach(x=>{ if((c+' '+x).trim().length>n&&c){ L.push(c); c=x; } else c=(c+' '+x).trim(); }); if(c) L.push(c); return L; },
  // caixa com texto centralizado; t pode ser 'texto' ou ['título','complemento']
  box(x,y,w,h,t,c,fs,pt){ FG.guarda('box',{x,y,w,h,t,c}); fs=Math.max(fs||13,13); pt=pt||0; const tit=Array.isArray(t)?t[0]:t, sub=Array.isArray(t)?t[1]:'';
    let L,S,lh,sh,tot;
    for(let k=0;k<5;k++){ L=FG.wrap(tit,Math.max(5,Math.floor((w-14)/(fs*.6)))); S=sub?FG.wrap(sub,Math.max(5,Math.floor((w-12)/((fs-.7)*.535)))):[];
      lh=fs*1.2; sh=(fs-.7)*1.18; tot=L.length*lh+S.length*sh; if(tot<=h-pt-4) break; fs*=.95; }
    let yy=y+pt+(h-pt)/2-tot/2+fs*.92;
    let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(12,h/2)}" class="fg-b ${c||''}"/>`;
    L.forEach(l=>{ s+=`<text x="${x+w/2}" y="${yy.toFixed(1)}" text-anchor="middle" class="fg-t ${c||''}" style="font-size:${fs.toFixed(1)}px">${esc(l)}</text>`; yy+=lh; });
    S.forEach(l=>{ s+=`<text x="${x+w/2}" y="${yy.toFixed(1)}" text-anchor="middle" class="fg-s ${c||''}" style="font-size:${(fs-.7).toFixed(1)}px">${esc(l)}</text>`; yy+=sh; });
    return s; },
  seta(x1,y1,x2,y2,c,curva){ FG.guarda('seta',{x1,y1,x2,y2,c}); const d=curva?`M${x1} ${y1} Q${curva[0]} ${curva[1]} ${x2} ${y2}`:`M${x1} ${y1} L${x2} ${y2}`; return `<path d="${d}" class="fg-l ${c||''}" marker-end="url(#fg-ar${c==='a'?'a':c==='r'?'r':c==='g'?'g':''})"/>`; },
  dupla(x1,y1,x2,y2,c){ return `<path d="M${x1} ${y1} L${x2} ${y2}" class="fg-l ${c||''}" marker-start="url(#fg-ar)" marker-end="url(#fg-ar)"/>`; },
  t(x,y,txt,c,anc,fs){ if(FG.cel){ fs=Math.max(fs||14,14); if(!fgCabe(x,txt,c,anc,fs)) return ''; } else if(fs) fs=Math.max(fs,12); return `<text x="${x}" y="${y}" text-anchor="${anc||'middle'}" class="fg-x ${c||''}"${fs?` style="font-size:${fs}px"`:''}>${esc(txt)}</text>`; },
  svg(W,H,body,label){ if(FG.cel) return fgEmPe(W,H,body,label); return FG.svgPc(W,H,body,label); },
  svgPc(W,H,body,label){ return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label||'')}" class="fg"><defs>`+
    [['','fg-ponta'],['a','fg-ponta a'],['r','fg-ponta r'],['g','fg-ponta g']].map(([k,c])=>`<marker id="fg-ar${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="${c}"/></marker>`).join('')+`</defs>${body}</svg>`; },
  // ciclo: itens numa elipse; setas seguem a elipse, de borda a borda das caixas
  ciclo(it,o){ o=o||{}; if(FG.guarda('ciclo',{it,o})) return ''; const n=it.length, cx=o.cx||320, cy=o.cy||170, R=o.R||118, xs=o.xs||1.35, bw=o.bw||150, bh=o.bh||50; let s='';
    const ang=i=>-Math.PI/2+i*2*Math.PI/n, P=a=>[cx+R*xs*Math.cos(a), cy+R*Math.sin(a)];
    const dentro=(p,i)=>{ const [x,y]=P(ang(i)); return Math.abs(p[0]-x)<=bw/2+7&&Math.abs(p[1]-y)<=bh/2+7; };
    for(let i=0;i<n;i++){ const a1=ang(i), a2=ang(i)+2*Math.PI/n, pts=[]; for(let k=0;k<=60;k++){ const p=P(a1+(a2-a1)*k/60); if(!dentro(p,i)&&!dentro(p,(i+1)%n)) pts.push(p); }
      if(pts.length>2) s+=`<path d="${pts.map((p,k)=>(k?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ')}" class="fg-l ${o.c||'a'}" marker-end="url(#fg-ar${o.c==='r'?'r':o.c==='g'?'g':'a'})"/>`; }
    it.forEach((t,i)=>{ const [x,y]=P(ang(i)); s+=FG.box(x-bw/2,y-bh/2,bw,bh,t,i===0?(o.c0||'a'):(o.cs||'')); });
    if(o.centro) s+=`<text x="${cx}" y="${cy+4}" text-anchor="middle" class="fg-c">${esc(o.centro)}</text>`;
    return s; },
  // eixo central com raios
  hub(centro,it,o){ o=o||{}; if(FG.guarda('hub',{centro,it,o})) return ''; const n=it.length, cx=o.cx||320, cy=o.cy||170, rx=o.rx||215, ry=o.ry||118, bw=o.bw||150, bh=o.bh||52, cw=o.cw||150, ch=o.ch||56; let s='';
    const P=i=>{ const a=(o.a0==null?-Math.PI/2:o.a0)+i*2*Math.PI/n; return [cx+rx*Math.cos(a), cy+ry*Math.sin(a)]; };
    it.forEach((t,i)=>{ const [x,y]=P(i); s+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="fg-l ${o.lc||''}"/>`; });
    s+=FG.box(cx-cw/2,cy-ch/2,cw,ch,centro,'f',13);
    it.forEach((t,i)=>{ const [x,y]=P(i); s+=FG.box(x-bw/2,y-bh/2,bw,bh,t,o.cls?o.cls[i]:'a'); });
    return s; },
  // passos em linha (com quebra em fileiras)
  passos(it,o){ o=o||{}; if(FG.guarda('passos',{it,o})) return ''; const W=o.W||640, por=o.por||it.length, gap=26, bw=(W-20-gap*(por-1))/por, bh=o.bh||64, y0=o.y||16; let s='';
    it.forEach((t,i)=>{ const r=Math.floor(i/por), c=i%por, x=10+c*(bw+gap), y=y0+r*(bh+34);
      s+=FG.box(x,y,bw,bh,t,o.cls?o.cls[i]:(i===0?'a':''),o.fs||12,10);
      s+=`<circle cx="${x+16}" cy="${y}" r="10" class="fg-n"/><text x="${x+16}" y="${y+3.8}" text-anchor="middle" class="fg-nt">${i+1}</text>`;
      if(i<it.length-1){ if(c<por-1) s+=FG.seta(x+bw+3,y+bh/2,x+bw+gap-3,y+bh/2,'a');
        else { const yy=y+bh+17, x2=10+bw/2; s+=`<path d="M${x+bw/2} ${y+bh+2} L${x+bw/2} ${yy} L${x2} ${yy} L${x2} ${yy+15}" class="fg-l a" marker-end="url(#fg-ara)"/>`; } } });
    return s; }
};
const fgFig=(W,H,body,label,cap)=>FG.cel?FG.svg(W,H,body,label):ilFig(FG.svg(W,H,body,label),cap,'fg-fig');

/* ---------- psicoterapias: o modelo em uma imagem ---------- */
const FIG_PS={
  'tcc':()=>fgFig(640,300,
    FG.box(20,118,130,56,['Situação','o que aconteceu'],'')+FG.seta(152,146,196,146,'a')+
    FG.box(198,112,150,68,['Pensamento automático','o que passou pela cabeça'],'a')+
    FG.seta(350,132,420,62,'a')+FG.seta(350,146,420,146,'a')+FG.seta(350,160,420,230,'a')+
    FG.box(422,32,190,54,['Emoção','tristeza, medo, raiva'],'s1')+FG.box(422,120,190,54,['Comportamento','evitar, isolar-se, checar'],'s2')+FG.box(422,206,190,54,['Corpo','tensão, cansaço, taquicardia'],'s3')+
    FG.dupla(612,90,612,116)+FG.dupla(612,178,612,202)+
    FG.box(176,232,196,52,['Crenças centrais','"sou incapaz", "o mundo é perigoso"'],'n')+FG.seta(274,230,274,184,'')+
    FG.t(266,214,'dão forma aos pensamentos','m','end'),
    'Modelo cognitivo','<b>Modelo cognitivo de Beck.</b> Não é a situação em si, e sim o pensamento sobre ela, que gera a emoção, o comportamento e as reações do corpo; esses três se realimentam. Crenças centrais moldam os pensamentos automáticos. A TCC trabalha em todos os pontos do esquema.'),
  'tcc-i':()=>fgFig3P('<b>Modelo 3P da insônia (Spielman, 1987).</b> Fatores predisponentes deixam a pessoa mais perto do limiar; um precipitante (estresse, doença) desencadeia a insônia aguda; fatores perpetuantes (ficar mais tempo na cama, cochilos, preocupação com o sono) a tornam crônica. A TCC-I age sobre os perpetuantes.'),
  'tcc-toc':()=>fgFigEPR('<b>Por que a exposição com prevenção de resposta funciona.</b> O ritual traz alívio rápido, mas ensina que a ansiedade só passa com ele, e a obsessão volta mais forte. Sem o ritual, a ansiedade sobe e depois cai sozinha; a cada repetição, sobe menos.'),
  'tcc-ansiedade':()=>fgFig(640,330,FG.ciclo([['Ameaça percebida','situação, sensação ou pensamento'],['Ansiedade','sensações e pensamentos catastróficos'],['Evitação e segurança','fugir, checar, pedir garantia'],['Alívio rápido','a ansiedade baixa por um tempo'],['A crença se mantém','"só escapei porque evitei"']],{cy:162,R:116,bw:170,bh:56}),'Ciclo da ansiedade','<b>Ciclo que mantém a ansiedade.</b> A evitação e os comportamentos de segurança aliviam no curto prazo, mas impedem de aprender que a ameaça era menor do que parecia. A TCC quebra o ciclo pela exposição gradual e pela revisão das interpretações catastróficas.'),
  'tcc-e':()=>fgFigCompulsao('<b>Ciclo de manutenção dos transtornos alimentares (Fairburn).</b> A supervalorização do peso e da forma leva a dieta rígida; a restrição favorece episódios de compulsão; a culpa leva a compensar (vômito, laxante, mais restrição), e o ciclo recomeça. A TCC-E começa regularizando a alimentação.'),
  'ativacao-comportamental':()=>fgFig(640,300,
    FG.t(160,22,'Espiral da depressão','r')+FG.t(480,22,'Ativação comportamental','g')+
    FG.ciclo(['Humor baixo','Faz menos coisas','Menos prazer, mais problemas'],{cx:160,cy:166,R:88,xs:.95,bw:128,bh:46,c:'r',c0:'r'})+
    FG.ciclo(['Atividade planejada, mesmo sem vontade','Prazer, domínio, contato','Humor melhora'],{cx:480,cy:166,R:88,xs:.95,bw:138,bh:50,c:'g',c0:'g'}),
    'Ativação comportamental','<b>Ativação comportamental.</b> Na depressão, o humor baixo reduz as atividades, o que reduz o prazer e o reforço do ambiente e piora o humor. A ativação inverte a ordem: agir primeiro, conforme o plano e os valores, sem esperar a vontade voltar.'),
  'solucao-problemas':()=>fgFig(640,110,FG.passos([['Definir o problema','concreto e alcançável'],['Gerar soluções','sem julgar ainda'],['Pesar prós e contras','de cada opção'],['Escolher e planejar','passos pequenos'],['Fazer e revisar','o que funcionou?']],{bh:72}),'Terapia de solução de problemas','<b>Os cinco passos da terapia de solução de problemas.</b> A pessoa aprende um método para enfrentar um problema por vez, com tarefas entre as sessões; a sensação de controle reduz os sintomas.'),
  'tcc-psicoses':()=>fgFig(640,300,
    FG.box(20,40,150,58,['Experiência incomum','voz, desconfiança, sensação estranha'],'')+FG.seta(172,69,214,69,'a')+
    FG.box(216,34,180,70,['Interpretação de ameaça','"querem me fazer mal"'],'a')+FG.seta(398,69,440,69,'a')+
    FG.box(442,40,170,58,['Emoção','medo, raiva, vergonha'],'s1')+FG.seta(527,100,527,150,'a')+
    FG.box(430,152,190,62,['Comportamento de segurança','isolar-se, vigiar, evitar'],'s2')+FG.seta(428,183,330,183,'a')+
    FG.box(150,152,178,62,['A crença se confirma','"só escapei porque me protegi"'],'r')+FG.seta(239,150,239,108,'a')+
    FG.box(130,240,380,46,['TCCp: normalizar, examinar evidências e testar a crença com experimentos'],'g',12),
    'TCC para psicoses','<b>Modelo cognitivo dos sintomas psicóticos.</b> O sofrimento vem menos da experiência incomum e mais da interpretação de ameaça, que gera medo e comportamentos de segurança que impedem testar a crença. A TCCp trabalha a interpretação, não o sintoma em si.'),
  'cbit':()=>fgFig(640,250,
    FG.box(20,62,160,62,['Sensação premonitória','incômodo, pressão, urgência'],'s1')+FG.seta(182,91,232,91,'a')+
    FG.box(234,60,140,62,['Tique'],'a',14)+FG.seta(376,91,426,91,'a')+
    FG.box(428,60,190,62,['Alívio da sensação','reforça o tique'],'')+
    FG.seta(523,58,100,58,'',[311,8])+FG.t(311,22,'reforço negativo: o tique fica mais provável','m')+
    FG.box(60,170,520,62,['CBIT: perceber a sensação e fazer uma resposta competitiva (incompatível com o tique) até a urgência passar; ajustar o ambiente que piora os tiques'],'g',12)+FG.seta(100,124,100,166,'g'),
    'CBIT','<b>Ciclo do tique e o ponto de intervenção.</b> O tique alivia a sensação premonitória, e esse alívio o reforça. O CBIT treina perceber a urgência e responder com um movimento incompatível, sem fazer o tique, até que ela diminua sozinha.'),
  'dbt':()=>fgFig(640,320,
    FG.hub(['Mindfulness','habilidade central'],[['Tolerância ao mal-estar','atravessar a crise sem piorar'],['Regulação emocional','entender e mudar emoções'],['Efetividade interpessoal','pedir e dizer não'],['Validação e mudança','dialética da terapia']],{cy:168,rx:205,ry:110,bw:196,bh:60,cw:150,ch:58}),
    'Habilidades da DBT','<b>Os módulos de habilidades da DBT.</b> No modelo biossocial de Linehan, vulnerabilidade emocional e ambiente invalidante produzem desregulação emocional. A terapia equilibra aceitação e mudança e ensina quatro grupos de habilidades, com mindfulness como base.'),
  'act':()=>fgFig(640,330,
    FG.hub(['Flexibilidade psicológica'],[['Momento presente','atenção ao aqui e agora'],['Valores','o que importa'],['Ação comprometida','passos guiados por valores'],['Eu como contexto','observar a própria experiência'],['Desfusão','pensamento é só pensamento'],['Aceitação','abrir espaço para o difícil']],{cy:170,rx:220,ry:122,bw:160,bh:54,cw:160,ch:60}),
    'Hexaflex da ACT','<b>Os seis processos da ACT (hexaflex).</b> O objetivo não é eliminar pensamentos e emoções difíceis, e sim aumentar a flexibilidade: notar e aceitar o que vem de dentro e agir na direção do que tem valor.'),
  'esquema':()=>fgFig(640,170,FG.passos([['Necessidades não atendidas','afeto, segurança, limites na infância'],['Esquemas iniciais','abandono, defectividade, desconfiança'],['Estilos de enfrentamento','resignação, evitação, hipercompensação'],['Padrões atuais','relações e sintomas que se repetem']],{bh:86,cls:['n','a','s1','r']}),'Terapia do esquema','<b>Da infância aos padrões atuais.</b> Necessidades emocionais não atendidas formam esquemas iniciais desadaptativos; para lidar com eles, a pessoa se rende, evita ou hipercompensa, o que repete o padrão. A terapia identifica os esquemas e os modos e usa a relação terapêutica, técnicas vivenciais e cognitivas para mudá-los.'),
  'mindfulness':()=>fgFig(640,250,
    FG.box(20,96,140,56,['Humor triste','gatilho comum'],'s1')+FG.seta(162,112,226,62,'r')+FG.seta(162,136,226,186,'g')+
    FG.box(228,30,190,64,['Modo "fazer"','ruminar, lutar contra o humor'],'r')+FG.seta(420,62,468,62,'r')+FG.box(470,30,150,64,['Espiral e recaída'],'r')+
    FG.box(228,154,190,64,['Modo "ser"','notar, descentrar, acolher'],'g')+FG.seta(420,186,468,186,'g')+FG.box(470,154,150,64,['O humor passa','sem recaída'],'g'),
    'Terapia cognitiva baseada em mindfulness','<b>MBCT: dois modos de reagir ao humor triste.</b> Em quem já teve depressão, um humor triste pode reativar a ruminação e levar à recaída. A prática de atenção plena treina perceber o pensamento como um evento mental e sair do piloto automático.'),
  'mbt':()=>fgFigMBT('<b>Mentalização e ativação emocional.</b> Com ativação moderada, a pessoa compreende os próprios estados mentais e os dos outros. Acima de um limiar, que no transtorno borderline é baixo, a mentalização falha e surgem modos pré-mentalizantes (equivalência psíquica, modo teleológico, faz de conta). A MBT ajuda a manter e recuperar a mentalização nesses momentos.'),
  'tip':()=>fgFig(640,320,
    FG.hub(['Sintomas depressivos','e vida interpessoal'],[['Luto','perda de alguém importante'],['Disputas interpessoais','conflito com parceiro, família, trabalho'],['Transição de papéis','separação, aposentadoria, mudança'],['Déficits interpessoais','isolamento, poucas relações']],{cy:166,rx:200,ry:108,bw:180,bh:58,cw:160,ch:60}),
    'Terapia interpessoal','<b>As quatro áreas-problema da TIP.</b> Humor e relações se influenciam nos dois sentidos. O terapeuta escolhe uma ou duas áreas ligadas ao início dos sintomas e trabalha nelas por 12 a 16 sessões.'),
  'psicodinamica-breve':()=>fgFig(FG.L(640),FG.cel?580:300,
    fgTri(FG.cel?175:160,FG.cel?4:20,[['Sentimento ou impulso'],['Ansiedade'],['Defesa']],'Triângulo do conflito')+
    fgTri(FG.cel?175:480,FG.cel?292:20,[['Terapeuta','(transferência)'],['Pessoas atuais'],['Pessoas do passado']],'Triângulo da pessoa'),
    'Psicoterapia psicodinâmica breve','<b>Os dois triângulos de Malan.</b> No conflito, um sentimento gera ansiedade, contida por uma defesa. O mesmo padrão aparece com as pessoas atuais, com as do passado e com o terapeuta. A terapia breve escolhe um foco e liga os vértices para ampliar a consciência do padrão.'),
  'apoio':()=>fgFig(640,320,
    FG.hub(['Aliança terapêutica'],[['Escuta e validação'],['Psicoeducação'],['Resolver problemas práticos'],['Reforçar defesas adaptativas'],['Mobilizar a rede de apoio']],{cy:166,rx:210,ry:112,bw:170,bh:48,cw:150,ch:56}),
    'Psicoterapia de apoio','<b>Os pilares da psicoterapia de apoio.</b> Sobre uma boa aliança, o terapeuta acolhe, informa, ajuda a resolver problemas concretos e fortalece os recursos que a pessoa já tem, sem buscar mudanças profundas de personalidade.'),
  'emdr':()=>fgFig(640,200,FG.passos(['História e plano','Preparação','Avaliação da memória','Dessensibilização','Instalação da crença positiva','Checagem corporal','Fechamento','Reavaliação'],{por:4,bh:54,cls:['','','a','a','a','a','',''],fs:12}),'EMDR','<b>As oito fases do EMDR.</b> Depois de preparar e estabilizar, a memória-alvo é processada com estimulação bilateral (movimentos oculares ou toques), até que perca a carga emocional e a crença positiva se fortaleça.'),
  'pe-cpt':()=>fgFig(640,336,
    FG.ciclo([['Memória traumática','intrusões, pesadelos'],['Medo e culpa','"a culpa foi minha", "nada é seguro"'],['Evitação','de lembranças, lugares, conversas'],['Não há processamento','a memória fica "congelada"']],{cy:138,R:94,bw:180,bh:54}) +
    FG.box(20,284,290,42,['Exposição prolongada: enfrentar a memória e os lugares evitados'],'g',11.5)+FG.box(330,284,290,42,['Processamento cognitivo: rever os pontos de bloqueio'],'g',11.5),
    'Terapias focadas no trauma','<b>O que mantém o TEPT e onde as terapias agem.</b> A evitação impede que a memória seja processada, e crenças distorcidas sobre culpa e perigo mantêm o medo. A exposição prolongada ataca a evitação; o processamento cognitivo ataca as crenças.'),
  'entrevista-motivacional':()=>fgFig(640,330,FG.ciclo([['Pré-contemplação','"não tenho problema"'],['Contemplação','"talvez, mas..."'],['Preparação','"vou tentar"'],['Ação','muda o comportamento'],['Manutenção','sustenta a mudança'],['Recaída','faz parte, recomeça']],{cy:164,R:118,bw:150,bh:50,c:'a'}),'Estágios de mudança','<b>Estágios de mudança (Prochaska e DiClemente).</b> A entrevista motivacional adapta a conversa ao estágio: explora a ambivalência, evoca as razões da própria pessoa para mudar e evita o confronto, que aumenta a resistência.'),
  'remediacao-cognitiva':()=>fgFig(640,230,
    FG.box(20,20,170,40,['Atenção'],'s1')+FG.box(20,68,170,40,['Memória de trabalho'],'s1')+FG.box(20,116,170,40,['Funções executivas'],'s1')+FG.box(20,164,170,40,['Velocidade e cognição social'],'s1')+
    [40,88,136,184].map(y=>FG.seta(192,y,262,112,'a')).join('')+
    FG.box(264,82,150,60,['Treino repetido','com estratégia e prática'],'a')+FG.seta(416,112,460,112,'a')+
    FG.box(462,72,160,80,['Funcionamento','trabalho, estudo, autonomia'],'g'),
    'Remediação cognitiva','<b>Remediação cognitiva.</b> Exercícios graduados e o ensino de estratégias melhoram domínios cognitivos; o ganho se transfere melhor para a vida real quando o treino se combina com reabilitação psicossocial.')
};

/* figuras compostas reutilizadas */
function fgFig3P(cap){
  const W=FG.L(640),H=260,l=40,r=20,b=40,top=20, cols=[['Antes','basal'],['Agudo','precipitante'],['Curto prazo',FG.cel?'semanas':'primeiras semanas'],['Crônico','meses']], w=(W-l-r)/4, Y=v=>H-b-(H-b-top)*v;
  const dados=[[.35,0,0],[.35,.45,0],[.35,.3,.25],[.35,.08,.5]], cls=['s1','s2','s3'];
  let s=`<line x1="${l}" y1="${Y(.6)}" x2="${W-r}" y2="${Y(.6)}" class="fg-lim"/>`+(FG.cel?(FG.G.leg.push(['limiar da insônia','lim']),''):FG.t(l+4,Y(.6)-6,'limiar da insônia','m','start'));
  dados.forEach((d,i)=>{ let acc=0; const x=l+i*w+w*.22, bw=w*.56; d.forEach((v,k)=>{ if(!v) return; s+=`<rect x="${x}" y="${Y(acc+v)}" width="${bw}" height="${Y(acc)-Y(acc+v)}" class="fg-b fg-bar ${cls[k]}" rx="4"/>`; acc+=v; });
    s+=FG.t(l+i*w+w/2,H-b+16,cols[i][0],'','middle',11.5)+FG.t(l+i*w+w/2,H-b+30,cols[i][1],'m','middle',10.5); });
  s+=`<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="fg-base"/>`;
  [['predisponentes','s1'],['precipitantes','s2'],['perpetuantes','s3']].forEach(([t,c],i)=>{ s+=`<rect x="${l+6+i*(FG.cel?98:130)}" y="${top-2}" width="12" height="12" rx="3" class="fg-b fg-bar ${c}"/>`+FG.t(l+(FG.cel?21:24)+i*(FG.cel?98:130),top+8,t,'','start',11); });
  return fgFig(W,H,s,'Modelo 3P da insônia',cap);
}
function fgFigEPR(cap){
  const W=FG.L(640),H=250,l=46,r=20,top=34,b=36, X=t=>l+(W-l-r)*t/60, Y=v=>H-b-(H-b-top)*v;
  const curva=f=>{ let d=''; for(let t=0;t<=60;t+=1){ d+=(t?'L':'M')+X(t).toFixed(1)+' '+Y(f(t)).toFixed(1); } return d; };
  const ritual=t=>t<=6?.15+.12*t:t<=8?.87-.31*(t-6):t<30?.25:t<=36?.25+.12*(t-30):.97, exp1=t=>.15+.75*(t/8)*Math.exp(1-t/8), exp3=t=>.15+.45*(t/7)*Math.exp(1-t/7);
  let s=`<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="fg-base"/><line x1="${l}" y1="${top-10}" x2="${l}" y2="${H-b}" class="fg-base"/>`+
    FG.t(l-8,top,'alta','m','end',10.5)+FG.t(l-8,H-b,'baixa','m','end',10.5)+FG.t((l+W-r)/2,H-8,'tempo','m','middle',10.5)+
    `<path d="${curva(exp3)}" class="fg-cv g"/><path d="${curva(exp1)}" class="fg-cv a"/><path d="${curva(ritual)}" class="fg-cv r"/>`+
    FG.t(X(8)+8,Y(.25)+18,'ritual: alívio rápido','r','start',11)+FG.t(X(36),Y(.97)-8,'a obsessão volta mais forte','r','middle',11)+
    FG.t(X(9)+6,Y(.9)-4,'sem ritual: sobe e cai sozinha','a','start',11)+FG.t(X(40),Y(.45),'nas próximas exposições, sobe menos','g','start',11)+
    `<text transform="translate(${l-12} ${(top+H-b)/2}) rotate(-90)" text-anchor="middle" class="fg-x m">ansiedade</text>`;
  return fgFig(W,H,s,'Exposição com prevenção de resposta',cap);
}
function fgFigCompulsao(cap){ return fgFig(640,330,FG.ciclo([['Supervalorização do peso e da forma','autoestima depende do corpo'],['Dieta rígida','pular refeições, regras'],['Compulsão','perda de controle ao comer'],['Culpa e medo de engordar'],['Compensação','vômito, laxante, mais restrição']],{cy:164,R:118,bw:176,bh:62}),'Ciclo restrição e compulsão',cap); }
function fgFigMBT(cap){
  const W=FG.L(640),H=250,l=46,r=20,top=30,b=40, X=v=>l+(W-l-r)*v, Y=v=>H-b-(H-b-top)*v; let d='';
  for(let i=0;i<=100;i++){ const a=i/100; const v=a<.5?.2+1.3*a:Math.max(.08,.85-2.2*(a-.5)); d+=(i?'L':'M')+X(a).toFixed(1)+' '+Y(Math.min(.86,v)).toFixed(1); }
  let s=`<rect x="${X(.55)}" y="${top}" width="${X(1)-X(.55)}" height="${H-b-top}" class="fg-zona"/>`+
    `<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="fg-base"/><line x1="${l}" y1="${top-6}" x2="${l}" y2="${H-b}" class="fg-base"/>`+
    `<path d="${d}" class="fg-cv a"/>`+`<line x1="${X(.55)}" y1="${top}" x2="${X(.55)}" y2="${H-b}" class="fg-lim"/>`+
    FG.t(X(.28),Y(.86)-6,'mentaliza bem','a','middle',11.5)+(FG.cel?(FG.G.leg.push(['depois do limiar: modos pré-mentalizantes','n']),''):FG.t(X(.78),top+16,'modos pré-mentalizantes','m','middle',11.5))+FG.t(X(.78),top+32,'equivalência psíquica, teleológico, faz de conta','m','middle',10.5)+
    (FG.cel?(FG.G.leg.push(['limiar, baixo no TPB','lim']),''):FG.t(X(.55)+6,H-b-8,'limiar (baixo no TPB)','m','start',10.5))+FG.t((l+W-r)/2,H-10,'ativação emocional','m','middle',10.5)+`<text transform="translate(${l-12} ${(top+H-b)/2}) rotate(-90)" text-anchor="middle" class="fg-x m">mentalização</text>`;
  return fgFig(W,H,s,'Mentalização e ativação emocional',cap);
}
function fgTri(cx,y,v,tit){
  const p=[[cx,y+24],[cx-88,y+196],[cx+88,y+196]]; let s=`<path d="M${p[0][0]} ${p[0][1]}L${p[1][0]} ${p[1][1]}L${p[2][0]} ${p[2][1]}Z" class="fg-tri"/>`;
  v.forEach((t,i)=>{ const [x,yy]=p[i]; s+=FG.cel?FG.box(x-74,yy-26,148,52,t,i===0?'a':'',14):FG.box(x-62,yy-24,124,48,t,i===0?'a':'',11.5); });
  return s+FG.t(cx,y+250,tit,'','middle',12.5);
}

/* encaixe nas páginas de psicoterapia: dentro de "Visão geral", antes de "Como funciona o modelo" */
(()=>{ if(typeof PS_B==='undefined') return; const o=PS_B.visao; if(!o) return;
  PS_B.visao=m=>{ const h=o(m); const f=FIG_PS[m.id]; if(!f) return h; let fig=''; try{ fig=f(); }catch(e){ console.warn('figura',m.id,e); }
    return h.includes('<h3>Como funciona o modelo</h3>')?h.replace('<h3>Como funciona o modelo</h3>','<h3>Como funciona o modelo</h3>'+fig):fig+h; };
})();

/* ---------- condições: em uma imagem ---------- */
function fgGantt(linhas,o){
  if(FG.guarda('gantt',{linhas,o})) return {s:'',W:640,H:10};
  // linhas: [rótulo, início, fim, classe, nota]; o.log: escala logarítmica em horas; o.ticks: [[valor,'rótulo'],...]
  const W=640,l=o.l||170,r=24,top=30,rh=o.rh||40,H=top+linhas.length*rh+44;
  const lo=o.log?Math.log10(o.min):o.min, hi=o.log?Math.log10(o.max):o.max, X=v=>l+(W-l-r)*((o.log?Math.log10(v):v)-lo)/(hi-lo);
  let s='';
  (o.ticks||[]).forEach(([v,t])=>{ const x=X(v); s+=`<line x1="${x}" y1="${top-6}" x2="${x}" y2="${H-40}" class="fg-grade"/>`+FG.t(x,H-24,t,'m','middle',10.5); });
  linhas.forEach(([t,a,b,c,nota],i)=>{ const y=top+i*rh; s+=FG.t(l-12,y+rh/2+4,t,'','end',12)+`<rect x="${X(a)}" y="${y+8}" width="${Math.max(6,X(b)-X(a))}" height="${rh-16}" rx="${(rh-16)/2}" class="fg-b fg-bar ${c||'a'}"/>`;
    if(nota){ const tw=nota.length*5.6; if(X(b)+8+tw<=W-r) s+=FG.t(X(b)+8,y+rh/2+4,nota,'m','start',10.5); else if(X(a)-8-tw>=l) s+=FG.t(X(a)-8,y+rh/2+4,nota,'m','end',10.5); else s+=FG.t((X(a)+X(b))/2,y+rh/2+4,nota,'','middle',10.5); } });
  s+=`<line x1="${l}" y1="${H-40}" x2="${W-r}" y2="${H-40}" class="fg-base"/>`+(o.eixo?FG.t((l+W-r)/2,H-6,o.eixo,'m','middle',10.5):'');
  return {s,W,H};
}
const fgG=(linhas,o,label,cap)=>{ const g=fgGantt(linhas,o); return fgFig(g.W,g.H,g.s,label,cap); };
const FG_H={h:1,d:24,s:168,m:720,a:8760};

function fgCurso5R(){
  const W=FG.L(640),H=270,l=40,r=16,top=36,b=48, X=t=>l+(W-l-r)*t, Y=v=>H-b-(H-b-top)*v; const lim=.3;
  const fases=[[0,.3,'Aguda'],[.3,.62,'Continuação'],[.62,1,'Manutenção']];
  let s=''; fases.forEach(([a,c,t],i)=>{ s+=`<rect x="${X(a)}" y="${top-24}" width="${X(c)-X(a)-2}" height="20" rx="6" class="fg-b ${i?'':'a'}"/>`+FG.t((X(a)+X(c))/2,top-10,t,'','middle',11); s+=`<line x1="${X(c)}" y1="${top}" x2="${X(c)}" y2="${H-b}" class="fg-grade"/>`; });
  s+=`<line x1="${l}" y1="${Y(lim)}" x2="${W-r}" y2="${Y(lim)}" class="fg-lim"/>`+(FG.cel?(FG.G.leg.push(['limiar de remissão','lim']),''):FG.t(W-r-4,Y(lim)-6,'limiar de remissão','m','end',10.5));
  s+=`<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="fg-base"/>`;
  const p=(pts)=>pts.map((q,i)=>(i?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join(' ');
  s+=`<path d="M${X(0)} ${Y(.82)} L${X(.05)} ${Y(.9)} C${X(.12)} ${Y(.9)}, ${X(.16)} ${Y(.45)}, ${X(.2)} ${Y(.38)} S${X(.27)} ${Y(.15)}, ${X(.32)} ${Y(.14)} L${X(1)} ${Y(.12)}" class="fg-cv a"/>`;
  s+=`<path d="M${X(.4)} ${Y(.14)} C${X(.45)} ${Y(.15)}, ${X(.47)} ${Y(.62)}, ${X(.52)} ${Y(.7)}" class="fg-cv s2"/>`+`<path d="M${X(.74)} ${Y(.13)} C${X(.79)} ${Y(.14)}, ${X(.82)} ${Y(.66)}, ${X(.87)} ${Y(.74)}" class="fg-cv s2"/>`;
  const m=(x,y,t,c,anc,dy)=>`<circle cx="${X(x)}" cy="${Y(y)}" r="4" class="fg-pt ${c||''}"/>`+FG.t(X(x)+(anc==='end'?-8:8),Y(y)+(dy||4),t,c||'a',anc||'start',11);
  s+=m(.2,.38,'resposta (queda ≥ 50%)','a','start',-6)+m(.29,.15,'remissão','a','start',16)+m(.52,.7,'recaída','s2','start')+m(.62,.12,'recuperação','g','start',16)+m(.87,.74,'recorrência','s2','start');
  s+=`<text transform="translate(${l-14} ${(top+H-b)/2}) rotate(-90)" text-anchor="middle" class="fg-x m">sintomas</text>`+FG.t((l+W-r)/2,H-26,'tempo','m','middle',10.5);
  return fgFig(W,H,s,'Curso do tratamento da depressão','<b>Os cinco erres do tratamento (Kupfer, 1991).</b> Resposta é a queda de pelo menos 50% na escala; remissão, ficar abaixo do limiar. Voltar a piorar antes da recuperação é recaída (do mesmo episódio); depois dela, é recorrência (novo episódio). Por isso o tratamento continua após a melhora.');
}
function fgBipolar(){
  const W=FG.L(640),H=300,l=96,r=16,top=18,rh=86, X=t=>l+(W-l-r)*t;
  const tipos=[['Tipo I','mania e depressão',[[.1,.95],[.25,0],[.42,-.85],[.6,0],[.78,.95]]],['Tipo II','hipomania e depressão',[[.1,.5],[.24,0],[.42,-.85],[.6,0],[.78,.5]]],['Ciclotimia','oscilações menores, por 2 anos ou mais',[[.06,.35],[.16,-.35],[.28,.35],[.4,-.35],[.52,.35],[.64,-.35],[.76,.35],[.9,-.35]]]];
  let s='';
  tipos.forEach(([t,sub,pts],i)=>{ const y0=top+i*rh, mid=y0+rh/2, A=rh*.42; const Y=v=>mid-v*A;
    s+=`<rect x="${l}" y="${Y(1)}" width="${W-l-r}" height="${Y(.7)-Y(1)}" class="fg-faixa m1"/><rect x="${l}" y="${Y(.7)}" width="${W-l-r}" height="${Y(.3)-Y(.7)}" class="fg-faixa m2"/><rect x="${l}" y="${Y(-.3)}" width="${W-l-r}" height="${Y(-1)-Y(-.3)}" class="fg-faixa m3"/>`;
    s+=`<line x1="${l}" y1="${mid}" x2="${W-r}" y2="${mid}" class="fg-grade"/>`;
    let d=`M${X(0)} ${mid}`; let px=0; pts.forEach(([x,v])=>{ const cx=(px+x)/2; d+=` C${X(cx)} ${mid}, ${X(cx)} ${Y(v)}, ${X(x)} ${Y(v)}`; px=x; }); d+=` C${X((px+1)/2)} ${Y(pts[pts.length-1][1])}, ${X((px+1)/2)} ${mid}, ${X(1)} ${mid}`;
    s+=`<path d="${d}" class="fg-cv a"/>`+FG.t(l-10,mid+4,t,'','end',12.5); });
  s+=FG.t(W-r-4,top+rh*.5-rh*.42+11,'mania','s2','end',10)+FG.t(W-r-4,top+rh*1.5-rh*.42*.5+4,'hipomania','a','end',10)+FG.t(W-r-4,top+rh*.5+rh*.42-4,'depressão','s1','end',10);
  return fgFig(W,H,s,'Padrões de humor no transtorno bipolar','<b>Padrões de humor.</b> No tipo I há pelo menos um episódio de mania; no tipo II, hipomania e depressão maior, e a depressão costuma dominar o curso; na ciclotimia, oscilações hipomaníacas e depressivas que não fecham critérios de episódio, por pelo menos 2 anos. Esquema sem escala de tempo.');
}
function fgEsquizo(){
  const W=FG.L(640),H=260,l=40,r=16,top=26,b=48, X=t=>l+(W-l-r)*t, Y=v=>H-b-(H-b-top)*v;
  const fs=[[0,.2,'Pré-mórbida'],[.2,.36,'Prodrômica'],[.36,.5,'1º episódio'],[.5,1,'Recaídas e estabilização']];
  let s=''; fs.forEach(([a,c,t],i)=>{ s+=`<rect x="${X(a)+1}" y="${top-20}" width="${X(c)-X(a)-2}" height="20" rx="6" class="fg-b ${i===2?'am':i===1?'a':''}"/>`+FG.t((X(a)+X(c))/2,top-6,t,'','middle',10.5)+(i?`<line x1="${X(a)}" y1="${top}" x2="${X(a)}" y2="${H-b}" class="fg-grade"/>`:''); });
  s+=`<path d="M${X(0)} ${Y(.86)} L${X(.2)} ${Y(.84)} C${X(.27)} ${Y(.82)}, ${X(.32)} ${Y(.66)}, ${X(.36)} ${Y(.6)} L${X(.4)} ${Y(.2)} C${X(.44)} ${Y(.18)}, ${X(.47)} ${Y(.6)}, ${X(.52)} ${Y(.66)} L${X(.6)} ${Y(.66)} L${X(.63)} ${Y(.3)} C${X(.66)} ${Y(.3)}, ${X(.68)} ${Y(.56)}, ${X(.72)} ${Y(.58)} L${X(.8)} ${Y(.58)} L${X(.83)} ${Y(.26)} C${X(.86)} ${Y(.26)}, ${X(.88)} ${Y(.5)}, ${X(.92)} ${Y(.5)} L${X(1)} ${Y(.5)}" class="fg-cv a"/>`;
  s+=`<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="fg-base"/>`+FG.t(W-r,Y(.3)+18,'cada recaída pode deixar um prejuízo maior','s2','end',10.5);
  s+=`<text transform="translate(${l-14} ${(top+H-b)/2}) rotate(-90)" text-anchor="middle" class="fg-x m">funcionamento</text>`+FG.t((l+W-r)/2,H-26,'anos','m','middle',10.5);
  return fgFig(W,H,s,'Curso da esquizofrenia','<b>Curso típico da esquizofrenia.</b> Sinais sutis antes do adoecimento, pródromo com queda de funcionamento, primeiro episódio psicótico e depois períodos de estabilidade e recaídas. Tratar cedo e prevenir recaídas (adesão, injetável de longa ação, clozapina na resistência) protege o funcionamento. Esquema ilustrativo.');
}
function fgDemencias(){
  const W=FG.L(640),H=250,l=40,r=16,top=22,b=48, X=t=>l+(W-l-r)*t, Y=v=>H-b-(H-b-top)*v; let s='';
  s+=`<path d="M${X(0)} ${Y(.9)} C${X(.35)} ${Y(.88)}, ${X(.6)} ${Y(.6)}, ${X(1)} ${Y(.12)}" class="fg-cv a"/>`;
  let d=`M${X(0)} ${Y(.92)}`; [[.18,.78],[.42,.62],[.66,.44],[.86,.26]].forEach(([x,v],i)=>{ d+=` L${X(x)} ${Y(i?[.78,.62,.44][i-1]:.92)} L${X(x)+2} ${Y(v)}`; }); d+=` L${X(1)} ${Y(.26)}`; s+=`<path d="${d}" class="fg-cv s1"/>`;
  let e=`M${X(0)} ${Y(.88)}`; for(let i=1;i<=50;i++){ const t=i/50; e+=` L${X(t).toFixed(1)} ${Y(.88-.62*t+.08*Math.sin(t*38)).toFixed(1)}`; } s+=`<path d="${e}" class="fg-cv s2"/>`;
  s+=`<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="fg-base"/>`;
  [['Alzheimer: declínio gradual','a'],['Vascular: em degraus','s1'],['Corpos de Lewy: flutuações','s2']].forEach(([t,c],i)=>{ if(FG.cel){ FG.G.leg.push([t,c]); return; } s+=`<rect x="${l+10+i*196}" y="${H-24}" width="14" height="4" class="fg-lg ${c}"/>`+FG.t(l+30+i*196,H-19,t,'','start',10.5); });
  s+=`<text transform="translate(${l-14} ${(top+H-b)/2}) rotate(-90)" text-anchor="middle" class="fg-x m">cognição e autonomia</text>`+FG.t((l+W-r)/2,H-34,'anos','m','middle',10);
  return fgFig(W,H,s,'Curso das demências','<b>Formas de evolução.</b> Alzheimer: declínio lento e contínuo, com memória recente afetada cedo. Vascular: pioras em degraus ligadas a novos eventos vasculares. Corpos de Lewy: flutuação marcante da atenção e do alerta, com alucinações visuais e parkinsonismo. Esquema ilustrativo.');
}
function fgDelirium(){
  const W=FG.L(640),H=230,l=40,r=16,top=22,b=46, X=t=>l+(W-l-r)*t, Y=v=>H-b-(H-b-top)*v; let s='';
  let d=`M${X(0)} ${Y(.88)} L${X(.12)} ${Y(.88)}`; for(let i=0;i<=40;i++){ const t=.12+.36*i/40; d+=` L${X(t).toFixed(1)} ${Y(.45+.17*Math.sin(i*.75)).toFixed(1)}`; } d+=` C${X(.55)} ${Y(.5)}, ${X(.6)} ${Y(.85)}, ${X(.7)} ${Y(.86)} L${X(1)} ${Y(.86)}`;
  s+=`<path d="${d}" class="fg-cv s2"/>`+`<path d="M${X(0)} ${Y(.8)} C${X(.4)} ${Y(.76)}, ${X(.7)} ${Y(.5)}, ${X(1)} ${Y(.3)}" class="fg-cv s1"/>`;
  s+=`<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="fg-base"/>`+FG.t(X(.3),Y(.12),'delirium: início em horas a dias e flutuação ao longo do dia','s2','middle',10.5)+FG.t(X(.84),Y(.47)-10,'demência: meses a anos','s1','middle',10.5);
  s+=`<text transform="translate(${l-14} ${(top+H-b)/2}) rotate(-90)" text-anchor="middle" class="fg-x m">atenção e cognição</text>`+FG.t((l+W-r)/2,H-24,'tempo','m','middle',10.5);
  return fgFig(W,H,s,'Delirium e demência','<b>Delirium e demência.</b> O delirium começa de forma aguda, flutua e tem a desatenção como marca; costuma reverter quando a causa é tratada. A demência é insidiosa e progressiva. Um não exclui o outro: a demência é o maior fator de risco para delirium.');
}
const FG_ADICAO=()=>fgFig(640,330,FG.ciclo([['Compulsão e intoxicação','uso em excesso, recompensa'],['Abstinência e afeto negativo','disforia, ansiedade, irritação'],['Preocupação e antecipação','fissura, gatilhos, perda do controle']],{cy:160,R:112,xs:1.45,bw:190,bh:60,c:'a'}),'Ciclo da adição','<b>Ciclo da adição (Koob e Volkow).</b> Com o uso repetido, a recompensa diminui, a falta da substância gera mal-estar e os gatilhos geram fissura. A pessoa passa a usar mais para aliviar o mal-estar do que pelo prazer. O tratamento age nas três etapas: reduzir a recompensa, tratar a abstinência e prevenir a recaída.');
const FG_TOC=()=>fgFig(640,330,FG.ciclo([['Obsessão','pensamento intrusivo e indesejado'],['Ansiedade ou desconforto'],['Compulsão','ritual físico ou mental'],['Alívio passageiro'],['A obsessão volta mais forte']],{cy:162,R:116,bw:170,bh:56}),'Ciclo do TOC','<b>Ciclo do TOC.</b> A compulsão alivia por pouco tempo e por isso se repete; o alívio reforça a ideia de que a obsessão era perigosa. A exposição com prevenção de resposta e o ISRS em dose alta são as bases do tratamento.');
const FG_PANICO=()=>fgFig(640,330,FG.ciclo([['Gatilho','situação ou sensação no corpo'],['Percepção de ameaça'],['Ansiedade'],['Sensações físicas','taquicardia, falta de ar, tontura'],['Interpretação catastrófica','"vou morrer", "vou enlouquecer"']],{cy:162,R:116,bw:170,bh:56}),'Ciclo do pânico','<b>Modelo cognitivo do pânico (Clark, 1986).</b> Sensações físicas normais da ansiedade são interpretadas como perigo iminente, o que aumenta a ansiedade e as sensações, até a crise. A TCC ensina a reinterpretar as sensações e a enfrentá-las (exposição interoceptiva).');
const FG_TAG=()=>fgFig(640,330,FG.ciclo([['Incerteza','"e se acontecer algo?"'],['Preocupação','cadeia de "e se..."'],['Tensão e sintomas','insônia, irritação, cansaço'],['Tentar controlar','checar, evitar, pedir garantia'],['Alívio breve','reforça que preocupar ajuda']],{cy:162,R:116,bw:170,bh:56}),'Ciclo da preocupação','<b>Ciclo da preocupação no TAG.</b> A dificuldade de tolerar a incerteza alimenta a preocupação; estratégias de controle aliviam no momento e mantêm o ciclo. O tratamento combina TCC (tolerância à incerteza, exposição à preocupação) e, se necessário, ISRS ou IRSN.');
const FG_FOBIA=()=>fgFig(640,320,
  FG.box(220,14,200,50,['Situação social'],'')+FG.seta(320,66,320,90,'a')+FG.box(190,92,260,54,['Crenças ativadas','"vou parecer ridículo"'],'a')+FG.seta(320,148,320,170,'a')+
  FG.box(210,172,220,44,['Perigo social percebido'],'am')+FG.seta(266,218,140,252,'a')+FG.seta(320,218,320,250,'a')+FG.seta(374,218,500,252,'a')+
  FG.box(20,254,200,56,['Atenção voltada para si','monitora a própria imagem'],'s1')+FG.box(230,254,180,56,['Sintomas','rubor, tremor, branco'],'s2')+FG.box(420,254,200,56,['Comportamentos de segurança','evitar olhar, ensaiar, beber'],'s3')+
  FG.seta(120,252,190,120,'',[96,150])+FG.seta(520,252,450,120,'',[548,150]),
  'Modelo da ansiedade social','<b>Modelo cognitivo da ansiedade social (Clark e Wells).</b> Na situação social, crenças negativas geram sensação de perigo; a pessoa passa a se observar, sente os sintomas e usa comportamentos de segurança, que confirmam a crença e mantêm o medo.');
const FG_TEPT=()=>fgFig(640,320,FG.hub(['Evento traumático'],[['Intrusão','lembranças, pesadelos, flashbacks'],['Evitação','de lembranças, pessoas, lugares'],['Hiperexcitação','sobressalto, insônia, irritação'],['Cognição e humor negativos','culpa, medo, distanciamento']],{cy:164,rx:200,ry:108,bw:190,bh:60,cw:150,ch:56,cls:['a','s1','s3','s2'],a0:-Math.PI/2}),'Os quatro grupos de sintomas do TEPT','<b>Os quatro grupos de sintomas do TEPT (DSM-5-TR).</b> Por mais de um mês após o trauma. A evitação mantém o quadro, por impedir o processamento da memória; por isso a psicoterapia focada no trauma é a primeira linha.');
const FG_TPB=()=>fgFig(640,330,FG.ciclo([['Emoção intensa','sensibilidade e reatividade altas'],['Dificuldade de regular','pico rápido, volta lenta'],['Comportamento impulsivo','autolesão, briga, uso de substâncias'],['Alívio imediato','reforça o comportamento'],['Consequências e invalidação','culpa, conflitos, mais vulnerabilidade']],{cy:162,R:116,bw:180,bh:56}),'Desregulação emocional','<b>Ciclo da desregulação emocional no TPB.</b> No modelo biossocial, vulnerabilidade emocional e ambiente invalidante dificultam regular emoções; comportamentos impulsivos aliviam no momento e por isso se repetem. Psicoterapia estruturada (DBT, MBT, esquema) é o tratamento principal.');
const FG_TIQUE=()=>FIG_PS['cbit']();
const FG_AGIT=()=>fgFig(640,120,FG.passos([['Segurança e ambiente','menos estímulo, equipe'],['Abordagem verbal','escuta, acordo, limites'],['Medicação oral','oferecida ao paciente'],['Medicação IM','se o risco persiste'],['Contenção física','último recurso, por tempo mínimo']],{bh:78,cls:['g','g','a','r','r'],fs:11.5}),'Escada de intervenção na agitação','<b>Escada de intervenção.</b> Começar pelo menos restritivo e subir só se necessário. A medicação deve acalmar sem sedar demais; contenção física é exceção, com monitorização e registro.');
const FG_ALC=()=>fgG([['Tremor, ansiedade, sudorese',6,24,'s2'],['Alucinose alcoólica',12,48,'s3'],['Convulsões',12,48,'r'],['Delirium tremens',48,96,'r','pico entre 2 e 4 dias']],{min:0,max:120,ticks:[[0,'0'],[24,'24 h'],[48,'48 h'],[72,'72 h'],[96,'96 h'],[120,'5 dias']],eixo:'tempo desde a última dose',l:190},'Linha do tempo da abstinência alcoólica','<b>Quando cada complicação aparece.</b> Horas após a última dose. Convulsões e delirium tremens exigem tratamento hospitalar; benzodiazepínico guiado por sintomas (CIWA-Ar) e tiamina antes da glicose.');
const FG_OPI=()=>fgG([['Curta ação (heroína, morfina): início',6,24,'s2'],['Curta ação: pico',36,72,'a'],['Curta ação: duração',6,240,'s1'],['Metadona: início',24,48,'s2'],['Metadona: duração',24,480,'s1']],{min:0,max:480,ticks:[[0,'0'],[72,'3 d'],[168,'7 d'],[240,'10 d'],[336,'14 d'],[480,'20 d']],eixo:'tempo desde a última dose',l:230},'Linha do tempo da abstinência de opioides','<b>Abstinência de opioides.</b> Desconfortável, raramente perigosa em adultos saudáveis. Começa e termina mais cedo com opioides de curta ação; com metadona, começa mais tarde e dura mais. Esquema aproximado.');
const FG_EPS=()=>fgG([['Distonia aguda',1,120,'a','horas a 5 dias'],['Acatisia',24,24*42,'s2','dias a semanas'],['Parkinsonismo',24*7,24*90,'s1','semanas'],['Discinesia tardia',24*90,24*365*5,'s3','meses a anos']],{log:true,min:1,max:24*365*5,ticks:[[1,'1 h'],[24,'1 dia'],[168,'1 sem'],[720,'1 mês'],[8760,'1 ano'],[43800,'5 anos']],eixo:'tempo desde o início ou aumento do antipsicótico (escala logarítmica)'},'Quando surgem os efeitos extrapiramidais','<b>Quando surgem os efeitos extrapiramidais.</b> Os agudos aparecem nos primeiros dias e semanas após iniciar ou aumentar a dose; a discinesia tardia, após meses ou anos de uso. Saber o momento ajuda no diagnóstico.');
const FG_PP=()=>fgG([['Disforia puerperal (blues)',2*24,14*24,'s2','comum, passa sozinha'],['Psicose puerperal',3*24,28*24,'r','emergência'],['Depressão pós-parto',7*24,365*24,'s1','até 12 meses']],{log:true,min:24,max:365*24,ticks:[[24,'1 dia'],[72,'3 dias'],[168,'1 sem'],[336,'2 sem'],[720,'1 mês'],[2160,'3 meses'],[8760,'1 ano']],eixo:'tempo após o parto (escala logarítmica)',l:190},'Quadros do pós-parto','<b>Quadros do pós-parto.</b> O blues é leve e passa em até 2 semanas. A psicose puerperal começa em geral nas primeiras 2 semanas e é emergência. A depressão pós-parto pode começar na gestação ou ao longo do primeiro ano.');
const FG_SS=()=>fgG([['Síndrome serotoninérgica: início',1,24,'r','em horas'],['Síndrome serotoninérgica: melhora',24,72,'g','24 a 72 h após suspender'],['SNM: instalação',24,24*14,'s1','dias, em geral 1 a 2 semanas'],['SNM: resolução',24*7,24*14,'g','7 a 14 dias após suspender']],{log:true,min:1,max:24*30,ticks:[[1,'1 h'],[6,'6 h'],[24,'1 dia'],[72,'3 dias'],[168,'1 sem'],[720,'1 mês']],eixo:'tempo (escala logarítmica)',l:210},'Síndrome serotoninérgica e SNM','<b>Tempo de instalação.</b> A síndrome serotoninérgica começa em horas após dose nova, aumento ou associação, com clônus e hiper-reflexia. A SNM se instala em dias, com rigidez em cano de chumbo e bradicinesia. Ambas exigem suspender o fármaco e suporte clínico.');

const FIG_COND={
  'Depressão':fgCurso5R,'Depressão resistente':fgCurso5R,'Depressão psicótica':fgCurso5R,
  'Depressão bipolar':fgBipolar,'Mania':fgBipolar,'Manutenção bipolar':fgBipolar,
  'TAG':FG_TAG,'Transtornos de ansiedade':FG_TAG,'Transtorno de pânico':FG_PANICO,'Fobia social':FG_FOBIA,'TEPT':FG_TEPT,'TOC':FG_TOC,'Espectro obsessivo':FG_TOC,
  'Insônia':()=>fgFig3P('<b>Modelo 3P da insônia (Spielman, 1987).</b> Fatores predisponentes deixam a pessoa mais perto do limiar; um precipitante (estresse, doença) desencadeia a insônia aguda; fatores perpetuantes (ficar mais tempo na cama, cochilos, preocupação com o sono) a tornam crônica. A TCC-I age sobre os perpetuantes e é a primeira linha.'),
  'Esquizofrenia':fgEsquizo,'Esquizofrenia resistente':fgEsquizo,'Transtorno esquizoafetivo':fgEsquizo,
  'Delirium':fgDelirium,'Demência de Alzheimer':fgDemencias,'Demência vascular':fgDemencias,'Demência com corpos de Lewy':fgDemencias,
  'Alcoolismo':FG_ADICAO,'Dependência de opioides':FG_ADICAO,'Tabagismo':FG_ADICAO,'Cocaína e estimulantes':FG_ADICAO,'Cannabis':FG_ADICAO,'Dependência de benzodiazepínicos':FG_ADICAO,'Jogo patológico':FG_ADICAO,
  'Abstinência alcoólica':FG_ALC,'Abstinência de opioides':FG_OPI,
  'Agitação':FG_AGIT,'Agitação na demência':FG_AGIT,
  'Bulimia nervosa':()=>fgFigCompulsao('<b>Ciclo de restrição e compulsão (Fairburn).</b> A supervalorização do peso e da forma leva à dieta rígida; a restrição favorece a compulsão; a culpa leva a compensar, e o ciclo recomeça. Regularizar a alimentação é o primeiro passo.'),
  'Compulsão alimentar':()=>fgFigCompulsao('<b>Ciclo de restrição e compulsão.</b> Pular refeições e regras rígidas aumentam a chance de compulsão; a culpa leva a novas restrições. Regularizar a alimentação e trabalhar gatilhos emocionais quebra o ciclo.'),
  'EPS e acatisia':FG_EPS,'Discinesia tardia':FG_EPS,'Depressão pós-parto':FG_PP,'Síndrome serotoninérgica':FG_SS,'SNM':FG_SS,
  'TPB (borderline)':FG_TPB,'Tiques e Tourette':FG_TIQUE
};
function figCond(g){ const f=FIG_COND[g]; if(!f) return ''; try{ return f(); }catch(e){ console.warn('figura',g,e); return ''; } }

/* ---------- técnicas das psicoterapias: figuras-assinatura ---------- */
function fgEscada(itens,o){ o=o||{}; if(FG.guarda('escada',{itens,o})) return [640,10,'']; const W=640,n=itens.length,H=n*44+60,l=60,bw0=220; let s='';
  s+=FG.t(20,24,o.esc||'SUDS','m','start',10.5);
  itens.forEach(([t,v],i)=>{ const y=H-40-(i+1)*44, x=l+i*((W-l-20-bw0)/(n-1||1)), c=v>=70?'r':v>=40?'a':'g';
    s+=FG.box(x,y,bw0,36,t,c,12)+`<circle cx="${x-22}" cy="${y+18}" r="17" class="fg-sc ${c}"/>`+FG.t(x-22,y+22,String(v),'','middle',11.5);
  });
  s+=FG.t(W-20,H-12,o.rod||'subir um degrau quando a ansiedade do anterior cair pela metade','m','end',10.5);
  return [W,H,s]; }
const fgEsc=(it,o,label,cap)=>{ const [W,H,s]=fgEscada(it,o); return fgFig(W,H,s,label,cap); };

const FIG_TEC={
  'tcc:registro-pensamentos':()=>fgFig(640,170,(()=>{ const cols=[['Situação','Reunião, o chefe não me cumprimentou'],['Emoção (0 a 100)','Ansiedade 80'],['Pensamento automático','"Vou ser demitido"'],['Evidências a favor','Ele estava sério'],['Evidências contra','Elogiou meu relatório ontem'],['Pensamento alternativo','"Ele pode estar preocupado com outra coisa"'],['Emoção agora','Ansiedade 40']]; if(FG.guarda('lista',{it:cols,c:{2:'a',5:'a',6:'g'}})) return ''; const w=(640-20)/7; let s='';
    cols.forEach(([h,t],i)=>{ const x=10+i*w; s+=`<rect x="${x}" y="14" width="${w-4}" height="34" rx="8" class="fg-b ${i===2||i===5?'a':i===6?'g':''}"/>`+FG.wrap(h,14).map((l,k)=>FG.t(x+w/2-2,28+k*12,l,'','middle',10.5)).join('')+FG.box(x,54,w-4,104,t,'n',10.5); }); return s; })(),
    'Registro de pensamentos','<b>Registro de pensamentos em 7 colunas, preenchido.</b> O objetivo não é "pensar positivo", e sim chegar a um pensamento mais equilibrado e ver o efeito na emoção (de 80 para 40).'),
  'tcc:seta-descendente':()=>fgFig(640,300,FG.box(170,14,300,40,['"Errei a planilha"','pensamento automático'],'')+FG.seta(320,56,320,78,'a')+FG.t(330,72,'e se for verdade, o que isso significa?','m','start',10.5)+
    FG.box(170,80,300,40,['"Meu chefe vai ver que sou fraco"'],'')+FG.seta(320,122,320,144,'a')+FG.t(330,138,'e o que isso diria sobre você?','m','start',10.5)+
    FG.box(170,146,300,40,['"Não sirvo para nada"'],'a')+FG.seta(320,188,320,210,'a')+FG.t(330,204,'o que isso diz sobre quem você é?','m','start',10.5)+
    FG.box(170,212,300,48,['"Sou incompetente"','crença central'],'f'),'Seta descendente','<b>Seta descendente.</b> Perguntas em sequência que descem do pensamento da situação até a crença central, sem discutir cada degrau no caminho.'),
  'tcc:experimento-comportamental':()=>fgFig(640,320,FG.ciclo([['Previsão','"se eu falar na reunião, vão rir" (crença 80%)'],['Plano do teste','o que fazer, quando, o que observar'],['Fazer o teste','sem comportamentos de segurança'],['Resultado','ninguém riu; duas pessoas concordaram'],['Conclusão','crença revisada para 30%']],{cy:160,R:112,bw:178,bh:60}),'Experimento comportamental','<b>Experimento comportamental.</b> Em vez de discutir a crença, a pessoa a testa na prática, com uma previsão clara e um resultado observável.'),
  'tcc-i:restricao-sono':()=>fgRestricao(),
  'tcc-i:diario-sono-eficiencia':()=>fgFig(640,170,(()=>{ if(FG.guarda('lista',{it:[['Tempo na cama','22h às 7h: 9 horas'],['Tempo dormindo','5 horas e 50 minutos'],['Eficiência do sono','5,8 ÷ 9 × 100 = 65%']],c:{2:'a'}})) return ''; const X=h=>30+(h-21)*(380/12); let s='';
    [21,23,1,3,5,7,9].forEach(h=>{ const hh=h>24?h-24:h; s+=FG.t(X(h<21?h+24:h),156,(h%24)+'h','m','middle',10.5); });
    s+=`<rect x="${X(22)}" y="30" width="${X(31)-X(22)}" height="34" rx="8" class="fg-b n"/>`+FG.t(X(22)+6,24,'tempo na cama: 22h às 7h (9 h)','m','start',10.5);
    s+=`<rect x="${X(24)}" y="80" width="${X(26.5)-X(24)}" height="34" rx="8" class="fg-b a"/><rect x="${X(27.2)}" y="80" width="${X(30.5)-X(27.2)}" height="34" rx="8" class="fg-b a"/>`+FG.t(X(24)+6,130,'dormindo: 5 h 50 min','a','start',11);
    s+=FG.box(436,52,190,64,['Eficiência do sono','5,8 ÷ 9 × 100 = 65%'],'r',12); return s; })(),'Eficiência do sono','<b>Eficiência do sono</b> = tempo dormindo ÷ tempo na cama × 100. Abaixo de 85%, a TCC-I encurta a janela na cama; acima de 90%, aumenta 15 a 30 minutos por semana.'),
  'tcc-toc:avaliacao-hierarquia':()=>fgEsc([['Tocar a maçaneta da sala',30],['Tocar o corrimão da escada',45],['Usar o banheiro público',60],['Tocar o chão e comer sem lavar as mãos',75],['Abraçar alguém que voltou do hospital',90]],{},'Hierarquia de exposição','<b>Hierarquia de exposição.</b> Situações ordenadas pela ansiedade prevista (0 a 100). Começa-se por volta de 30 a 40, sem rituais, e sobe-se um degrau quando o anterior fica tolerável.'),
  'tcc-toc:prevencao-resposta':()=>fgFigEPR('<b>Prevenção de resposta.</b> Fazer a exposição sem o ritual (lavar, checar, pedir garantia) é o que permite aprender que a ansiedade cai sozinha e que o temido não acontece.'),
  'tcc-ansiedade:exposicao-in-vivo-ansiedade':()=>fgEsc([['Passar em frente ao shopping',25],['Entrar no shopping vazio, 10 minutos',40],['Ficar 30 minutos no horário cheio',60],['Pegar o metrô em uma estação',75],['Metrô lotado, sozinho, 5 estações',90]],{},'Hierarquia de exposição na agorafobia','<b>Exposição gradual.</b> Cada degrau é repetido até a ansiedade cair; comportamentos de segurança (acompanhante, garrafa de água, ficar perto da saída) são retirados aos poucos.'),
  'tcc-e:alimentacao-regular':()=>fgFig(640,150,(()=>{ if(FG.guarda('lista',{hora:1,it:[['7h','Café da manhã'],['10h','Lanche'],['13h','Almoço'],['16h','Lanche'],['19h30','Jantar'],['22h','Ceia (se precisar)']],pe:'no máximo 3 a 4 horas entre uma refeição e outra'})) return ''; const X=h=>30+(h-6)*(580/17); let s=`<line x1="${X(6)}" y1="70" x2="${X(23)}" y2="70" class="fg-base"/>`;
    [[7,'Café da manhã',1],[10,'Lanche',0],[13,'Almoço',1],[16,'Lanche',0],[19.5,'Jantar',1],[22,'Ceia (se precisar)',0]].forEach(([h,t,g])=>{ s+=`<circle cx="${X(h)}" cy="70" r="${g?13:9}" class="fg-sc ${g?'a':'g'}"/>`+FG.t(X(h),g?44:104,t,'','middle',11)+FG.t(X(h),g?30:118,(Math.floor(h))+'h'+(h%1?'30':''),'m','middle',10); });
    [[7,10],[10,13],[13,16],[16,19.5],[19.5,22]].forEach(([a,b])=>{ s+=FG.t((X(a)+X(b))/2,92,'≤ 3 a 4 h','m','middle',9.5); }); return s; })(),'Alimentação regular','<b>Alimentação regular.</b> Três refeições e dois ou três lanches, sem intervalos maiores que 3 a 4 horas e sem compensar depois. É a base da TCC-E: reduz a fome intensa que dispara a compulsão.'),
  'ativacao-comportamental:trap-trac-tec':()=>fgFig(640,220,
    FG.t(20,24,'TRAP: o padrão que mantém a depressão','r','start',11.5)+FG.box(20,34,180,52,['Gatilho','convite para sair'],'')+FG.seta(202,60,226,60,'r')+FG.box(228,34,180,52,['Resposta','desânimo, cansaço'],'')+FG.seta(410,60,434,60,'r')+FG.box(436,34,184,52,['Padrão de evitação','fica em casa, no celular'],'r')+
    FG.t(20,130,'TRAC: o caminho alternativo','g','start',11.5)+FG.box(20,140,180,52,['Gatilho','convite para sair'],'')+FG.seta(202,166,226,166,'g')+FG.box(228,140,180,52,['Resposta','desânimo, cansaço'],'')+FG.seta(410,166,434,166,'g')+FG.box(436,140,184,52,['Enfrentamento alternativo','vai por 1 hora, como combinado'],'g'),
    'TRAP e TRAC','<b>TRAP e TRAC.</b> O gatilho e a resposta são os mesmos; muda o que a pessoa faz depois. A evitação alivia na hora e aprofunda a depressão; a alternativa, mesmo sem vontade, dá chance ao reforço.'),
  'dbt:analise-cadeia-dbt':()=>fgFig(640,170,FG.passos([['Vulnerabilidades','dormiu mal, bebeu'],['Evento desencadeante','mensagem do ex'],['Elos','pensamentos, emoções, sensações'],['Comportamento','problema: autolesão'],['Consequências','alívio, culpa, briga']],{bh:82,cls:['s1','a','','r','n'],fs:11.5}),'Análise em cadeia','<b>Análise em cadeia.</b> Reconstrói, elo por elo, o que levou ao comportamento-problema e o que o manteve. Em cada elo, procura-se uma habilidade que poderia ter mudado o desfecho.'),
  'act:matriz-act':()=>fgFig(640,320,`<line x1="320" y1="34" x2="320" y2="300" class="fg-base"/><line x1="110" y1="166" x2="540" y2="166" class="fg-base"/>`+
    FG.t(212,22,'Afastando-se do que importa','r','middle',11.5)+FG.t(428,22,'Em direção ao que importa','g','middle',11.5)+
    FG.t(16,92,'Por fora:','','start',11)+FG.t(16,106,'o que faço','m','start',10.5)+FG.t(16,226,'Por dentro:','','start',11)+FG.t(16,240,'o que sinto','m','start',10.5)+FG.t(16,254,'e penso','m','start',10.5)+
    FG.box(116,62,192,74,['Fugir e evitar','beber, discutir, adiar'],'r')+FG.box(332,62,192,74,['Ações com valor','passos guiados pelo que importa'],'g')+
    FG.box(116,196,192,74,['O que me afasta','medo, "não vou dar conta"'],'r')+FG.box(332,196,192,74,['Quem e o que importa','valores, pessoas'],'g')+
    `<circle cx="320" cy="166" r="24" class="fg-sc a"/>`+FG.t(320,170,'eu','','middle',12)+FG.t(352,170,'o eu que observa','m','start',10.5),'Matriz da ACT','<b>Matriz da ACT.</b> A pessoa observa, do centro, o que sente por dentro e o que faz por fora, e se isso a aproxima ou afasta do que importa. Ajuda a notar padrões de evitação sem julgá-los.'),
  'esquema:mapa-modos':()=>fgFig(640,320,FG.hub(['Adulto saudável','cuida, limita, decide'],[['Criança vulnerável','medo, abandono, tristeza'],['Criança zangada ou impulsiva','raiva, rebeldia'],['Pais internalizados','punitivo ou exigente'],['Enfrentamento desadaptativo','protetor distanciado, hipercompensador']],{cy:164,rx:205,ry:108,bw:190,bh:58,cw:170,ch:58,cls:['s1','r','n','s3']}),'Mapa de modos','<b>Mapa de modos.</b> Os modos são estados que alternam ao longo do dia. A terapia fortalece o adulto saudável para cuidar da criança vulnerável, limitar a criança zangada e enfrentar os pais internalizados.'),
  'mindfulness:espaco-respiracao':()=>fgFig(640,230,`<path d="M170 20 L470 20 L345 110 L470 200 L170 200 L295 110 Z" class="fg-tri"/>`+
    FG.box(200,26,240,44,['1 minuto: notar','o que está presente agora'],'a',11.5)+FG.box(260,90,120,40,['2: respirar','foco no ar'],'f',11.5)+FG.box(200,150,240,44,['3: expandir','ao corpo inteiro'],'a',11.5),'Espaço de respiração de 3 minutos','<b>Espaço de respiração de 3 minutos.</b> Em forma de ampulheta: abrir a consciência ao que está acontecendo, estreitar a atenção na respiração e depois ampliá-la ao corpo todo. Uma prática curta para usar no meio do dia ou quando o humor cai.'),
  'mbt:parar-rebobinar':()=>fgFig(640,120,FG.passos([['Parar','"espera, vamos voltar um pouco"'],['Rebobinar','até antes da emoção subir'],['Explorar','o que cada um sentiu e pensou'],['Mentalizar de novo','outras leituras possíveis']],{bh:74}),'Parar e rebobinar','<b>Parar e rebobinar.</b> Quando a mentalização se perde na sessão, o terapeuta interrompe com calma, volta ao momento anterior e explora juntos os estados mentais envolvidos.'),
  'tip:inventario-interpessoal':()=>fgFig(640,300,(()=>{ let s=''; [130,95,60].forEach((r,i)=>{ s+=`<circle cx="230" cy="150" r="${r}" class="fg-anel n${i}"/>`; }); s+=`<circle cx="230" cy="150" r="22" class="fg-sc a"/>`+FG.t(230,154,'eu','','middle',12);
    [[230,92,'parceira'],[280,124,'mãe'],[180,180,'irmã'],[300,210,'chefe'],[150,90,'amigo'],[118,222,'pai (falecido)']].forEach(([x,y,t])=>{ s+=`<circle cx="${x}" cy="${y}" r="5" class="fg-pt"/>`+FG.t(x+8,y+4,t,'','start',10.5); });
    if(FG.guarda('desenho',{vb:'82 12 300 276',s})) s=''; s+=FG.box(400,40,220,58,['Círculo interno','pessoas mais próximas'],'a')+FG.box(400,116,220,58,['Para cada pessoa','o que é bom, o que é difícil, o que mudou'],'')+FG.box(400,192,220,58,['Liga os sintomas','a uma área-problema'],'s1'); return s; })(),'Inventário interpessoal','<b>Inventário interpessoal.</b> Mapeia as relações importantes por proximidade e, para cada uma, o que funciona e o que mudou. Mostra onde os sintomas se ligam à vida interpessoal.'),
  'psicodinamica-breve:ciclo-relacional-tecnica':()=>fgFig(640,320,FG.ciclo([['Desejo ou ação do self','"quero ser reconhecido"'],['O que espera dos outros','"vão me rejeitar"'],['Como os outros reagem','se afastam, ficam frios'],['Como trata a si mesmo','"sou insuficiente", se retrai']],{cy:160,R:106,bw:190,bh:58}),'Padrão relacional cíclico','<b>Padrão relacional cíclico.</b> Expectativas sobre os outros moldam o comportamento, que provoca reações que confirmam a expectativa. A terapia identifica o ciclo, inclusive na relação com o terapeuta.'),
  'apoio:crise-plano-seguranca':()=>fgFig(640,200,FG.passos([['Sinais de alerta','pessoais'],['O que faço sozinho','para me acalmar'],['Pessoas e lugares','para distrair'],['Quem posso chamar','para pedir ajuda'],['Serviços','CVV 188, SAMU 192, CAPS'],['Ambiente seguro','afastar meios']],{por:3,bh:58,cls:['s1','g','g','a','r','r']}),'Plano de segurança','<b>Plano de segurança (Stanley e Brown).</b> Escrito com a pessoa, em seis passos, do que ela pode fazer sozinha até quem chamar e como deixar os meios fora de alcance.'),
  'emdr:dessensibilizacao':()=>fgFig(FG.cel?350:640,230,(()=>{ const l=FG.cel?20:46,r=20,top=22,b=44,W=FG.L(640),H=230, X=i=>l+(W-l-r)*i/7, Y=(v,m)=>H-b-(H-b-top)*v/m; let s=`<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="fg-base"/>`;
    const sud=[8,7,7,5,4,2,1,0], voc=[2,2,3,3,4,5,6,7];
    s+=`<path d="${sud.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v,10)).join(' ')}" class="fg-cv r"/><path d="${voc.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v,7)).join(' ')}" class="fg-cv g"/>`;
    sud.forEach((v,i)=>{ s+=`<circle cx="${X(i)}" cy="${Y(v,10)}" r="4" class="fg-pt r"/>`+FG.t(X(i),H-b+16,String(i+1),'m','middle',10); });
    s+=FG.t(X(0)+8,Y(8,10)-8,'SUD (perturbação, 0 a 10)','r','start',11)+FG.t(X(7)-6,Y(7,7)-8,'VoC (crença positiva, 1 a 7)','g','end',11)+FG.t((l+W-r)/2,H-8,'séries de estimulação bilateral','m','middle',10.5); return s; })(),'Dessensibilização no EMDR','<b>Dessensibilização.</b> A cada série de estimulação bilateral, a perturbação da memória (SUD) tende a cair; depois, na instalação, a validade da crença positiva (VoC) sobe. Exemplo ilustrativo.'),
  'pe-cpt:cadeia-abc':()=>fgFig(640,130,FG.box(20,30,180,70,['A: evento','"fui assaltado à noite"'],'')+FG.seta(202,65,226,65,'a')+FG.box(228,30,180,70,['B: o que digo a mim','"foi culpa minha, eu não devia ter saído"'],'a')+FG.seta(410,65,434,65,'a')+FG.box(436,30,184,70,['C: o que sinto','culpa, vergonha, medo'],'s1'),'Planilha ABC','<b>Planilha ABC.</b> Separa o evento, o pensamento e a emoção. Ao perceber que a emoção vem do pensamento (B), a pessoa pode examiná-lo e encontrar os pontos de bloqueio.'),
  'entrevista-motivacional:balanca-decisional':()=>fgFig(640,240,FG.guarda('lista',{it:[['Vantagens de continuar','"beber me relaxa", "é com os amigos"'],['Desvantagens de continuar','"o fígado", "as brigas em casa"'],['Vantagens de mudar','"vou dormir melhor", "meu filho pediu"'],['Desvantagens de mudar','"vou ficar ansioso", "não sei o que fazer à noite"']],c:{1:'g',2:'g'},pe:'Em cor, as razões para mudar: a conversa dá mais espaço a elas.'})?'':FG.t(250,22,'Continuar como está','','middle',12)+FG.t(500,22,'Mudar','','middle',12)+
    FG.t(20,86,'Vantagens','','start',12)+FG.t(20,176,'Desvantagens','','start',12)+
    FG.box(130,40,240,84,['"beber me relaxa"','"é com os amigos"'],'n',11.5)+FG.box(384,40,240,84,['"vou dormir melhor"','"meu filho pediu"'],'g',11.5)+
    FG.box(130,132,240,84,['"o fígado"','"as brigas em casa"'],'g',11.5)+FG.box(384,132,240,84,['"vou ficar ansioso"','"não sei o que fazer à noite"'],'n',11.5)+
    FG.t(377,234,'em destaque, as razões para mudar: a conversa dá mais espaço a elas','g','middle',10.5),'Balança decisional','<b>Balança decisional.</b> Explora os dois lados da ambivalência sem pressionar. A entrevista motivacional dá mais espaço às razões da própria pessoa para mudar (em destaque), para que a balança penda por elas.'),
  'entrevista-motivacional:regua-importancia-confianca':()=>fgFig(FG.cel?350:640,FG.cel?176:170,(()=>{ const W=FG.L(640); let s=''; [['Importância',7,FG.cel?20:40],['Confiança',4,110]].forEach(([t,v,y])=>{ s+=FG.t(20,y+4,t,'','start',12); for(let i=0;i<=10;i++){ const x=FG.cel?22+i*30.6:140+i*45; s+=`<circle cx="${x}" cy="${FG.cel?y+20:y}" r="${i===v?13:9}" class="fg-sc ${i===v?'a':'n'}"/>`+FG.t(x,(FG.cel?y+20:y)+4,String(i),'','middle',10.5); } });
    s+=FG.t(FG.cel?175:140+7*45,FG.cel?78:74,'"por que 7 e não 3?" evoca razões para mudar','a','middle',10.5)+FG.t(FG.cel?175:140+4*45,FG.cel?164:144,'"o que faria chegar a 5?" evoca caminhos','a','middle',10.5); return s; })(),'Régua de importância e confiança','<b>Régua de importância e confiança.</b> A pergunta pelo número menor faz a pessoa defender a mudança com as próprias palavras; a pergunta pelo número maior aponta o que precisa para avançar.')
};
function fgRestricao(){
  const W=FG.L(640),H=250,l=50,r=20,top=24,b=46, sem=[0,1,2,3,4,5,6], X=i=>l+(W-l-r)*i/6, Y=h=>H-b-(H-b-top)*(h-4)/6;
  const cama=[9,6,6,6.25,6.5,6.75,7], sono=[5.8,5.4,5.6,5.9,6.1,6.3,6.5];
  let s=`<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="fg-base"/>`;
  [4,6,8,10].forEach(h=>{ s+=`<line x1="${l}" y1="${Y(h)}" x2="${W-r}" y2="${Y(h)}" class="fg-grade"/>`+FG.t(l-8,Y(h)+4,h+' h','m','end',10.5); });
  s+=`<path d="${cama.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v)).join(' ')}" class="fg-cv s1"/><path d="${sono.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v)).join(' ')}" class="fg-cv a"/>`;
  sem.forEach(i=>{ s+=FG.t(X(i),H-b+16,i?'sem '+i:'antes','m','middle',10); });
  s+=FG.t(X(0)+6,Y(9)-8,'tempo na cama','s1','start',11)+FG.t(X(5),Y(6.3)+18,'tempo dormindo','a','middle',11)+FG.t(X(4),Y(7.4),'eficiência ≥ 90%: aumenta 15 min','g','middle',10.5)+FG.t(X(2.5),Y(4.6),'janela inicial = tempo médio de sono (mín. 5 a 5,5 h)','m','middle',10.5);
  return fgFig(W,H,s,'Restrição de sono','<b>Restrição do tempo na cama.</b> A janela começa igual ao tempo médio de sono (nunca menos de 5 a 5,5 horas), o que aumenta a pressão de sono e a eficiência; depois é ampliada aos poucos. Exemplo ilustrativo.');
}
/* encaixe: a figura entra logo antes do "Passo a passo" da técnica */
(()=>{ if(typeof PS_B==='undefined') return; const o=PS_B.tecnicas; if(!o) return;
  PS_B.tecnicas=m=>{ let h=o(m);
    arr(m.tecnicas).forEach(t=>{ const f=FIG_TEC[m.id+':'+t.id]; if(!f) return; const i=h.indexOf(`id="t-${t.id}"`); if(i<0) return; const j=h.indexOf('<h4>Passo a passo</h4>',i); if(j<0) return;
      let fig=''; try{ fig=f(); }catch(e){ console.warn('figura',t.id,e); } h=h.slice(0,j)+fig+h.slice(j); });
    return h; };
})();


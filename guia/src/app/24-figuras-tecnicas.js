/* =====================================================================
   FIGURAS DAS TÉCNICAS (segunda leva): módulos que ainda não tinham
   figura nas técnicas. Usa os mesmos construtores de figuras.js (FG, fgFig)
   e entra pelo mesmo encaixe (antes do "Passo a passo").
   ===================================================================== */
(()=>{ if(typeof FIG_TEC==='undefined') return;
const T=FG.t, B=FG.box, S=FG.seta;
const linha=(pts,c)=>`<path d="${pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ')}" class="fg-cv ${c}"/>`;
/* curva suave (Catmull-Rom) para as figuras de evolução */
const suave=(pts,c)=>{ let d=`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for(let i=0;i<pts.length-1;i++){ const p0=pts[i-1]||pts[i], p1=pts[i], p2=pts[i+1], p3=pts[i+2]||p2;
    const c1=[p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6], c2=[p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6];
    d+=` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`; }
  return `<path d="${d}" class="fg-cv ${c}"/>`; };
const fio=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="fg-l"/>`;

Object.assign(FIG_TEC,{
/* ---------- TCC para psicoses ---------- */
'tcc-psicoses:formulacao-psicose':()=>fgFig(640,330,FG.ciclo([
    ['Evento','olhares na rua, barulho no vizinho'],['Interpretação de ameaça','"querem me fazer mal"'],['Medo e alerta','coração acelerado, vigilância'],
    ['Comportamento de segurança','vigiar, fugir, evitar sair'],['A ameaça não é testada','"só não aconteceu porque eu fugi"']],{cy:162,R:116,bw:178,bh:60}),
  'Ciclo de manutenção da paranoia','<b>Ciclo de manutenção, o centro da formulação.</b> O evento é lido como ameaça, o medo leva a comportamentos de segurança, e eles impedem de descobrir que o perigo é menor do que parece, o que confirma a ideia. Com as palavras do paciente, a formulação soma a linha do tempo, os fatores de estresse (sono, substâncias, perdas) e as forças.'),

'tcc-psicoses:vozes-mapeamento':()=>fgFig(640,232,
  B(16,24,176,78,['A: a voz','"você não presta", "vão te pegar"'],'')+S(194,63,226,63,'a')+
  B(228,24,184,78,['B: crença sobre a voz','quem é, que poder tem, o que quer'],'a')+S(414,63,446,63,'a')+
  B(448,24,176,78,['C: emoção e conduta','medo, obedecer, discutir, isolar-se'],'r')+
  [['"Quem é essa voz?"',16],['"Quanto poder ela tem?"',171],['"O que ela quer?"',326],['"E se eu não obedecer?"',481]].map(([q,x])=>fio(320,104,x+71,146)+B(x,146,143,40,q,'n',11)).join('')+
  T(320,214,'convicção em cada crença de 0 a 100; PSYRATS e BAVQ-R na linha de base','m','middle',10.5),
  'ABC das vozes','<b>Modelo ABC das vozes (Chadwick e Birchwood).</b> O sofrimento e a obediência dependem mais do que o paciente acredita sobre a voz (identidade, poder, intenção) do que do conteúdo dela. O mapeamento investiga essas crenças, e o trabalho terapêutico mira o B.'),

'tcc-psicoses:sinais-recaida':()=>fgFig(640,262,(()=>{ let s=T(78,16,'Nível','m','middle',10.5)+T(278,16,'Sinais pessoais (exemplo)','m','middle',10.5)+T(512,16,'O que fazer','m','middle',10.5);
  [['Verde','estou bem','sono regular, rotina, contato com as pessoas','manter a rotina, o remédio e as consultas','g'],
   ['Amarelo','sinais iniciais','dormir menos, mais desconfiança, irritação','reforçar o sono, usar as estratégias, avisar alguém de confiança','am'],
   ['Laranja','sinais fortes','vozes mais fortes, isolamento, ideias de referência','ligar para o serviço em até 24 a 48 horas','lj'],
   ['Vermelho','crise','risco para si ou para outros, sem comer ou dormir','pronto atendimento ou CAPS; SAMU 192','r']]
  .forEach(([n,d,si,fa,c],i)=>{ const y=26+i*58; s+=B(16,y,124,50,[n,d],c,12)+S(142,y+25,158,y+25,'')+B(160,y,236,50,si,'',11)+S(398,y+25,414,y+25,'')+B(416,y,208,50,fa,c==='g'?'':'a',11); });
  return s; })(),'Plano de bem-estar em semáforo','<b>Plano de bem-estar em semáforo.</b> Os sinais são de cada paciente e saem do último episódio; em cada nível, o plano diz o que o paciente faz, o que a família faz e quem chamar. Exemplo ilustrativo; revisar a cada 3 a 6 meses e depois de cada piora.'),

/* ---------- mindfulness ---------- */
'mindfulness:acolher-dificuldade':()=>fgFig(640,216,
  B(16,22,176,64,['Dor','desconforto que faz parte da vida'],'')+T(214,62,'+','m','middle',24)+
  B(236,22,184,64,['Resistência','lutar contra, ruminar, fugir'],'r')+T(442,62,'=','m','middle',24)+
  B(464,22,160,64,['Sofrimento','maior e mais longo'],'r')+
  T(16,124,'Acolher: em vez de lutar, abrir espaço','g','start',11.5)+
  B(16,138,184,58,['Notar no corpo','onde está, que sensação'],'g')+S(202,167,228,167,'g')+
  B(230,138,184,58,['Respirar com ela','levar a respiração até lá'],'g')+S(416,167,442,167,'g')+
  B(444,138,180,58,['Deixar estar','"já está aqui; posso sentir"'],'g'),
  'Dor e sofrimento','<b>Dor e sofrimento.</b> O desconforto em si faz parte da vida; o sofrimento cresce quando lutamos contra ele. A prática traz uma dificuldade leve a moderada para o corpo e a deixa estar, com curiosidade. A pessoa decide o quanto se aproxima.'),

'mindfulness:pensamentos-nao-fatos':()=>fgFig(640,232,
  B(16,16,330,54,['"Sou um fracasso"','fundido: o pensamento parece um fato'],'r')+S(180,72,250,90,'a')+
  B(110,92,400,54,['"Estou tendo o pensamento de que sou um fracasso"','notado como um evento mental'],'')+S(310,148,380,166,'a')+
  B(204,168,420,54,['"Lá vem de novo a história do fracasso"','descentrado: um padrão que vem e vai'],'g'),
  'Pensamentos não são fatos','<b>Pensamentos não são fatos.</b> O mesmo pensamento visto de três distâncias: fundido com a pessoa, notado como evento mental e reconhecido como um padrão que vem e vai. A prática não muda o conteúdo do pensamento; muda a relação com ele.'),

/* ---------- PE e CPT ---------- */
'pe-cpt:exposicao-imaginaria':()=>fgFig(FG.cel?350:640,262,(()=>{ const W=FG.L(640),H=262,l=46,r=24,top=46,b=40, X=i=>l+(W-l-r)*i/9, Y=v=>H-b-(H-b-top)*v/100;
  let s=`<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="fg-base"/>`;
  [0,50,100].forEach(v=>{ s+=`<line x1="${l}" y1="${Y(v)}" x2="${W-r}" y2="${Y(v)}" class="fg-grade"/>`+T(l-8,Y(v)+4,String(v),'m','end',10.5); });
  for(let i=0;i<10;i++) s+=T(X(i),H-b+16,String(i*5),'m','middle',10);
  s+=T(W-r,H-6,'minutos de exposição; SUD de 0 a 100','m','end',10.5);
  const L=[['r',[55,70,85,90,88,82,76,70,64,60],'1.ª sessão de exposição'],['a',[45,58,62,58,52,46,40,36,32,30],'4.ª sessão'],['g',[30,34,32,28,24,20,18,15,12,10],'7.ª sessão']];
  L.forEach(([c,v,t],k)=>{ s+=suave(v.map((y,i)=>[X(i),Y(y)]),c); if(FG.cel){ FG.G.leg.push([t,c]); return; } const x0=l+8+[0,200,320][k]; s+=`<line x1="${x0}" y1="18" x2="${x0+22}" y2="18" class="fg-cv ${c}"/>`+T(x0+28,22,t,'','start',10.5); });
  return s; })(),'SUD na exposição imaginária','<b>SUD a cada 5 minutos na exposição imaginária (exemplo ilustrativo).</b> O desconforto sobe no começo e tende a cair ao longo da sessão e, sobretudo, de uma sessão para a outra. A queda entre as sessões, junto com a escuta diária da gravação, acompanha melhor a melhora do que a queda dentro de uma sessão.'),

'pe-cpt:pontos-de-travamento':()=>fgFig(640,290,
  B(230,12,180,46,['Evento traumático'],'f',13)+S(290,60,170,94,'r')+S(350,60,470,94,'r')+
  B(16,96,270,80,['Assimilação','muda o evento para caber na crença antiga: "a culpa foi minha", "eu poderia ter evitado"'],'r')+
  B(354,96,270,80,['Superacomodação','muda demais as crenças: "nunca posso confiar em ninguém", "o mundo é perigoso"'],'r')+
  S(150,178,236,208,'g')+S(490,178,404,208,'g')+T(320,196,'questionamento socrático','g','middle',11)+
  B(170,210,300,62,['Acomodação','crença equilibrada: "fiz o que pude naquela hora"'],'g'),
  'Pontos de travamento','<b>Pontos de travamento na CPT.</b> Na assimilação, o paciente distorce o evento para manter a crença antiga; na superacomodação, generaliza demais (temas de segurança, confiança, poder e controle, estima e intimidade). O questionamento socrático leva à acomodação, sem que o terapeuta diga em que acreditar.'),

/* ---------- CBIT ---------- */
'cbit:resposta-competitiva':()=>fgFig(FG.cel?350:640,262,(()=>{ const W=FG.L(640),H=262,l=40,r=20,top=46,b=40, X=t=>l+(W-l-r)*t, Y=v=>H-b-(H-b-top)*v;
  let s=`<rect x="${X(.2)}" y="${top-4}" width="${X(.71)-X(.2)}" height="${H-b-top+4}" rx="6" class="fg-b a" opacity=".45"/>`;
  s+=`<line x1="${l}" y1="${H-b}" x2="${W-r}" y2="${H-b}" class="fg-base"/><line x1="${l}" y1="${top-4}" x2="${l}" y2="${H-b}" class="fg-base"/>`;
  s+=linha([[0,.12],[.1,.22],[.2,.42],[.3,.72],[.35,.9],[.385,.16],[.5,.22],[.6,.42],[.7,.72],[.75,.9],[.785,.16],[1,.22]].map(([t,v])=>[X(t),Y(v)]),'r');
  s+=suave([[.2,.42],[.28,.6],[.36,.64],[.46,.56],[.56,.44],[.66,.32],[.76,.22],[.9,.16],[1,.15]].map(([t,v])=>[X(t),Y(v)]),'g');
  [.35,.75].forEach(t=>{ s+=`<circle cx="${X(t)}" cy="${Y(.9)}" r="4.5" class="fg-pt r"/>`+T(X(t),Y(.9)-9,'tique','r','middle',10.5); });
  s+=`<circle cx="${X(.2)}" cy="${Y(.42)}" r="4.5" class="fg-pt"/>`+T(X(.2)-6,Y(.42)+4,'aviso','a','end',10.5);
  s+=T(X(.48),H-b+16,'resposta competitiva, mantida por cerca de 1 minuto','a','middle',10.5)+T(l+4,top+8,'urgência','m','start',10.5)+T(W-r,H-b+16,'tempo','m','end',10.5);
  if(FG.cel){ FG.G.leg.push(['sem resposta: o tique alivia e a urgência volta','r'],['com resposta: a urgência cai sem o tique','g']); return s; }
  s+=`<line x1="${l+6}" y1="18" x2="${l+28}" y2="18" class="fg-cv r"/>`+T(l+34,22,'sem resposta: o tique alivia e a urgência volta','','start',10.5);
  s+=`<line x1="${l+316}" y1="18" x2="${l+338}" y2="18" class="fg-cv g"/>`+T(l+344,22,'com resposta: a urgência cai sem o tique','','start',10.5);
  return s; })(),'Urgência premonitória e resposta competitiva','<b>Por que a resposta competitiva funciona.</b> O tique alivia a urgência na hora, e esse alívio reforça o tique (linha cheia). Ao perceber o aviso e manter um movimento incompatível por cerca de 1 minuto, a urgência cai sozinha, sem o tique (linha tracejada). Exemplo ilustrativo.'),

'cbit:intervencao-funcional':()=>fgFig(640,250,
  B(16,16,196,84,['Antes do tique','deveres, tédio, ansiedade, cansaço, empolgação'],'s1')+S(214,58,240,58,'a')+
  B(242,28,156,60,['Tique'],'a',14)+S(400,58,426,58,'a')+
  B(428,16,196,84,['Depois do tique','comentários, atenção, ser dispensado da tarefa'],'s2')+
  S(114,102,114,142,'g')+S(320,90,320,142,'g')+S(526,102,526,142,'g')+
  B(16,144,196,88,['Mudar o contexto','tarefas em partes, pausas combinadas, menos cobrança'],'g')+
  B(242,144,156,88,['Resposta competitiva','após o treino de percepção'],'g')+
  B(428,144,196,88,['Não reforçar','ignorar o tique, elogiar a prática, pedir pausa de outro jeito'],'g'),
  'Análise funcional dos tiques','<b>Análise funcional.</b> Os tiques mudam com o contexto: o que vem antes os aumenta, e o que vem depois pode mantê-los (por exemplo, sair da aula). A intervenção muda os dois lados e soma a resposta competitiva no meio.'),

/* ---------- remediação cognitiva ---------- */
'remediacao-cognitiva:aprendizagem-sem-erro':()=>fgFig(640,236,(()=>{ if(FG.guarda('passos',{it:[['Dica completa','"conte os itens da linha"'],['Dica parcial','"qual é o primeiro passo?"'],['Só um sinal','apontar, um gesto'],['Sem dica','faz sozinho e muda o contexto']],o:{pe:'se errar, volta ao nível anterior de apoio e repete com a dica'}})) return ''; let s=`<line x1="10" y1="196" x2="630" y2="196" class="fg-base"/>`;
  [['Dica completa','"conte os itens da linha"',150,'f'],['Dica parcial','"qual é o primeiro passo?"',112,'a'],['Só um sinal','apontar, um gesto',74,'a'],['Sem dica','faz sozinho e muda o contexto',36,'g']]
  .forEach(([t,d,h,c],i)=>{ const x=22+i*154; s+=`<rect x="${x}" y="${196-h}" width="136" height="${h}" rx="8" class="fg-b ${c}"/>`+T(x+68,196-h-26,t,'','middle',12)+T(x+68,196-h-11,d,'m','middle',10);
  });
  s+=T(320,220,'se errar, volta ao nível anterior de apoio e repete com a dica','r','middle',10.5);
  return s; })(),'Retirada gradual do apoio','<b>Retirada gradual do apoio.</b> O paciente acerta desde o início com a dica completa; o apoio diminui aos poucos e volta um nível quando há erro. Assim o erro não se fixa na memória e a motivação se mantém.'),

'remediacao-cognitiva:treino-estrategias':()=>fgFig(640,300,FG.ciclo([
    ['Antes: planejar','qual é a meta, que estratégia usar'],['Durante: monitorar','"estou no caminho?", dizer os passos baixinho'],
    ['Depois: avaliar','o que funcionou e o que não'],['Ajustar e levar para a vida','usar a estratégia fora do exercício']],{cy:150,R:100,bw:196,bh:60}),
  'Metacognição','<b>Metacognição.</b> Pensar sobre o próprio desempenho antes, durante e depois da tarefa. A estratégia aprendida no exercício só serve se for levada para situações reais, o que se treina no grupo de ponte.'),

/* ---------- solução de problemas ---------- */
'solucao-problemas:avaliar-escolher':()=>fgFig(640,250,(()=>{ const cols=[[10,206,'Solução'],[220,90,'Ajuda no objetivo (0 a 10)'],[314,90,'Consigo fazer (0 a 10)'],[408,96,'Custo'],[508,122,'Desvantagem']];
  if(FG.guarda('lista',{it:[['Renegociar a dívida no banco','ajuda 8, consigo 7, custo baixo; ligar em horário de trabalho'],['Pedir ajuda à irmã nas contas','ajuda 6, consigo 8, custo baixo; vergonha de pedir'],['Fazer um novo empréstimo','ajuda 5, consigo 6, custo alto; juros, dívida maior'],['Ignorar as cobranças','ajuda 1, consigo 9, sem custo agora; a dívida cresce']],c:{0:'g',1:'a',3:'r'},pe:'Escolhida: renegociar; plano B: pedir ajuda à irmã; as duas podem ser combinadas. Notas de 0 a 10.'})) return '';
  let s=cols.map(([x,w,t])=>B(x,10,w,40,t,'n',10.5)).join('');
  [['Renegociar a dívida no banco','8','7','baixo','ligar em horário de trabalho','g'],
   ['Pedir ajuda à irmã nas contas','6','8','baixo','vergonha de pedir','a'],
   ['Fazer um novo empréstimo','5','6','alto','juros, dívida maior',''],
   ['Ignorar as cobranças','1','9','nenhum agora','a dívida cresce','r']]
  .forEach((r,i)=>{ const y=58+i*42; cols.forEach(([x,w],k)=>{ s+=B(x,y,w,36,r[k],k===0?r[5]:'',k===0?11.5:11); }); });
  s+=T(10,58+4*42+10,'Escolhida: renegociar (verde); plano B: pedir ajuda à irmã; as duas podem ser combinadas.','m','start',10.5);
  return s; })(),'Quadro de decisão','<b>Quadro de decisão (exemplo).</b> Cada solução recebe nota para "ajuda no objetivo" e "consigo fazer", com custo e desvantagens para si e para os outros. Escolhe-se uma solução principal e um plano B, e então se monta o plano de ação com data e local.'),

'solucao-problemas:estilo-enfrentamento':()=>fgFig(640,246,
  B(16,12,296,62,['Orientação positiva','o problema como desafio: "dá para resolver aos poucos"'],'g')+
  B(328,12,296,62,['Orientação negativa','o problema como ameaça: "não tem jeito"'],'r')+
  S(164,76,114,108,'g')+S(420,76,322,108,'r')+S(476,76,526,108,'r')+
  B(16,110,196,84,['Racional','para, define, pensa em opções, planeja e testa'],'g')+
  B(222,110,196,84,['Impulsivo ou descuidado','age sem pensar, escolhe a primeira ideia'],'r')+
  B(428,110,196,84,['Evitativo','adia, nega, espera que passe ou que alguém resolva'],'r')+
  T(320,226,'a terapia fortalece a orientação positiva e o estilo racional: parar e pensar','a','middle',11.5),
  'Estilos de enfrentamento','<b>Estilos de enfrentamento.</b> A forma de ver o problema (orientação) e a forma de agir diante dele (estilo) se reforçam. O impulsivo e o evitativo aliviam na hora e costumam piorar o problema; o racional é o que a terapia treina.')
});
})();


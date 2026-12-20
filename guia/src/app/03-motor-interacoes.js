/* ---------- MOTOR DE INTERAÇÕES ---------- */
const GRAV = ['contraindicada','grave','moderada','leve'];
const gRank = g => GRAV.indexOf(g);
/* fármacos não psiquiátricos e substâncias (só para o verificador) */
const CLIN = arr(D.clinicos).map(c=>({...c, clinico:true, classe:'_clinico', farmacocinetica:{cyp:c.cyp||{}}}));
const TODOS = F.concat(CLIN);
const byAny = Object.fromEntries(TODOS.map(f=>[f.id,f]));
function casa(f, sel){
  // seletor: "id:x", "classe:x", "subclasse:x", "marcador:x", "grupo:x"
  const i=sel.indexOf(':'); const t=sel.slice(0,i), v=sel.slice(i+1);
  if(t==='id') return v.split(',').includes(f.id);
  if(t==='classe') return f.classe===v || arr(f.classes_secundarias).includes(v);
  if(t==='subclasse') return norm(f.subclasse)===norm(v) || norm(String(f.subclasse||'').replace(/\s*\(.*\)\s*$/,''))===norm(v);
  if(t==='marcador') return v.split(',').some(m=>arr(f.marcadores).includes(m));
  if(t==='grupo') return norm(f.grupo)===norm(v);
  return false;
}
/* nível 0 a 3 em palavras */
const NIVEL = v => ({1:'baixa',2:'moderada',3:'alta'})[v]||'ausente';
const nv = (f,k) => ((f.perfil||{})[k]||0);
/* farmacocinética normalizada: s (via: p principal, c parcial, m menor), i (inibe), n (induz): f forte, m moderado, w fraco */
const FORCA = {forte:'f',moderado:'m',fraco:'w',f:'f',m:'m',w:'w'};
function pkOf(f){
  if(f._pk) return f._pk;
  let r;
  if(f.pk) r={s:f.pk.s||{}, i:f.pk.i||{}, n:f.pk.n||{}, renal:!!f.pk.renal, ativo:arr(f.pk.ativo), nota:f.pk.nota||''};
  else {
    const c=(f.farmacocinetica||{}).cyp||{}; const s={}; const sub=arr(c.substrato);
    sub.forEach(e=>{ s[e]=sub.length===1?'p':'c'; }); arr(c.substrato_menor).forEach(e=>{ if(!s[e]) s[e]='m'; });
    const conv=o=>Object.fromEntries(Object.entries(o||{}).map(([e,v])=>[e,FORCA[v]||'w']));
    r={s, i:conv(c.inibe), n:conv(c.induz), renal:false, ativo:[], nota:''};
  }
  Object.defineProperty(f,'_pk',{value:r,enumerable:false}); return r;
}
const ENZN = e => (e==='P-gp'||e==='UGT')?e:'CYP'+e;
const FTXT = {f:'forte',m:'moderada',w:'fraca'};
const VTXT = {p:'via principal',c:'via relevante',m:'via menor'};
const juntar = l => l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l[l.length-1];
const lc=n=>(n&&n.length>1&&n[1]===n[1].toLowerCase())?n.charAt(0).toLowerCase()+n.slice(1):n;
const fem=f=>({forte:'forte',moderado:'moderada',fraco:'fraca'}[f]||f);
/* mesma molécula (oral e depósito) */
const baseMol = f => f.ficha_ligada||f.id;

function interacoesPar(a,b){
  if(a.procedimento||b.procedimento) return ivInterPar(a,b);
  const out=[];
  const pa=a.perfil||{}, pb=b.perfil||{};
  const add=(g,t,m,c,orig,canal)=>out.push({g,t,m,c,orig,canal:canal||'Outros'});
  const has=(x,m)=>arr(x.marcadores).includes(m);
  const both=m=>has(a,m)&&has(b,m);
  const one=(m1,m2)=>(has(a,m1)&&has(b,m2))||(has(b,m1)&&has(a,m2));
  const pick=m=>has(a,m)?[a,b]:has(b,m)?[b,a]:null;
  const pickF=fn=>fn(a,b)?[a,b]:fn(b,a)?[b,a]:null;
  const A=a.nome, B=lc(b.nome);
  const PD='Regra farmacodinâmica';
  const par = k => `${a.nome} (${NIVEL(nv(a,k))}) e ${lc(b.nome)} (${NIVEL(nv(b,k))})`;

  if(!a.clinico&&!b.clinico&&baseMol(a)===baseMol(b)){
    add('leve','Mesma molécula em duas formulações',`${a.nome} e ${lc(b.nome)} são o mesmo princípio ativo (oral e depósito): os efeitos e os riscos se somam como aumento de dose.`,'Associar apenas na fase de cobertura oral do início do depósito ou em reagudização, com prazo definido; somar as doses ao avaliar efeitos adversos.','Duplicidade','Duplicidade');
    return out;
  }

  /* pares específicos */
  arr(D.pares).forEach(p=>{
    if((casa(a,p.a)&&casa(b,p.b))||(casa(a,p.b)&&casa(b,p.a))) { add(p.gravidade,p.titulo,p.mecanismo,p.conduta,'Par específico',p.canal||'Específico'); if(p.pk) out[out.length-1].pk=true; }
  });

  /* ===== SEROTONINA E MAO ===== */
  const sa=nv(a,'serotoninergico'), sb=nv(b,'serotoninergico');
  const imao=pickF((x,y)=>has(x,'imao_irreversivel')&&!has(y,'imao_irreversivel'));
  const rima=pickF((x,y)=>has(x,'imao_reversivel')&&!has(y,'imao_reversivel')&&!has(y,'imao_irreversivel'));
  const outraMao=pickF((x,y)=>has(x,'inibidor_mao_outro'));
  if(imao&&nv(imao[1],'serotoninergico')>=2){ const [m,o]=imao; add('contraindicada',`Síndrome serotoninérgica: ${lc(m.nome)} com ${lc(o.nome)}`,`${m.nome} bloqueia de forma irreversível a degradação da serotonina; ${lc(o.nome)} tem ação serotoninérgica ${NIVEL(nv(o,'serotoninergico'))}. A combinação produz síndrome serotoninérgica grave (hipertermia, rigidez, clônus, instabilidade autonômica), com óbitos descritos.`,`Não associar. Após suspender o IMAO, aguardar 14 dias para iniciar ${lc(o.nome)}; no sentido inverso, 14 dias (5 semanas após fluoxetina, 3 semanas após vortioxetina).`,PD,'MAO'); }
  else if(imao&&nv(imao[1],'serotoninergico')===1){ const [m,o]=imao; add('moderada',`IMAO com fármaco de ação serotoninérgica fraca: ${lc(o.nome)}`,`${o.nome} tem ação serotoninérgica pequena; com ${lc(m.nome)} há relatos isolados de toxicidade serotoninérgica e de hipotensão ou hipertensão.`,`Associação possível apenas com indicação clara (ex.: lítio ou trazodona em depressão resistente), dose baixa, titulação lenta e orientação de sinais de toxicidade.`,PD,'MAO'); }
  else if(outraMao&&nv(outraMao[1],'serotoninergico')>=2){ const [m,o]=outraMao; add('contraindicada',`Síndrome serotoninérgica: ${lc(m.nome)} inibe a MAO`,`${m.nome} tem ação inibidora da MAO; associado a ${lc(o.nome)} (ação serotoninérgica ${NIVEL(nv(o,'serotoninergico'))}) há relatos de síndrome serotoninérgica grave e fatal.`,`Evitar. Se ${lc(m.nome)} for indispensável (ex.: infecção grave), suspender ${lc(o.nome)} e monitorar por 2 semanas (5 após fluoxetina); em emergências, usar com vigilância intensiva.`,PD,'MAO'); }
  else if(rima&&nv(rima[1],'serotoninergico')>=2){ const [m,o]=rima; add('contraindicada',`Síndrome serotoninérgica: moclobemida com ${lc(o.nome)}`,`IMAO-A reversível associado a ${lc(o.nome)} (ação serotoninérgica ${NIVEL(nv(o,'serotoninergico'))}); superdosagens combinadas já foram fatais.`,'Não associar. Aguardar 24 a 48 horas após a moclobemida para iniciar serotoninérgico; 2 semanas no sentido inverso (5 após fluoxetina).',PD,'MAO'); }
  else if(sa>=2&&sb>=2){
    const g=(sa>=3&&sb>=3)?'grave':'moderada';
    add(g,'Somação serotoninérgica',`Ação serotoninérgica de ${par('serotoninergico')}. Risco de síndrome serotoninérgica: tremor, clônus induzível ou espontâneo, hiper-reflexia, midríase, diarreia, sudorese, agitação e hipertermia; o risco sobe nos primeiros dias e após aumentos de dose.`, g==='grave'?'Evitar fora de troca cruzada planejada. Se inevitável, doses baixas, aumento lento e vigilância de clônus e temperatura.':'Associação possível com cautela: orientar sinais de toxicidade e reavaliar após cada aumento de dose.',PD,'Serotonina');
  } else if((has(a,'triptano')&&sb>=2)||(has(b,'triptano')&&sa>=2)) add('leve','Triptano com serotoninérgico','Alerta regulatório de síndrome serotoninérgica; o risco real é baixo porque o triptano age em 5-HT1B/1D.','Associação permitida; orientar sintomas.',PD,'Serotonina');
  else if((sa>=2&&sb===1)||(sb>=2&&sa===1)){ if(!has(a,'triptano')&&!has(b,'triptano')) add('leve','Associação serotoninérgica de baixo risco',`Ação serotoninérgica de ${par('serotoninergico')}. Toxicidade serotoninérgica é rara com essa combinação, mas já foi descrita.`,'Associação habitual; orientar sinais de toxicidade serotoninérgica.',PD,'Serotonina'); }
  const cip=pickF((x,y)=>has(x,'antagonista_5ht2')&&nv(y,'serotoninergico')>=3);
  if(cip) add('leve',`${cip[0].nome} pode reduzir o efeito de ${lc(cip[1].nome)}`,`${cip[0].nome} bloqueia receptores 5-HT2; em uso contínuo pode atenuar o efeito antidepressivo ou ansiolítico de ${lc(cip[1].nome)}.`,'Preferir uso pontual (antes da atividade sexual ou como antídoto); vigiar recaída.',PD,'Serotonina');

  /* ===== SIMPATICOMIMÉTICOS E PRESSÃO ===== */
  if(both('simpaticomimetico')) add('moderada','Somação simpaticomimética',`${a.nome} e ${lc(b.nome)} elevam noradrenalina e dopamina: aumento de PA e FC, ansiedade, insônia, perda de apetite e maior risco de arritmias.`,'Aferir PA e FC antes e após cada ajuste; evitar em hipertensos, cardiopatas e em uso de substâncias.',PD,'Pressão');
  else if((has(a,'pressor')||has(a,'simpaticomimetico'))&&(has(b,'pressor')||has(b,'simpaticomimetico'))) add('leve','Efeito pressor aditivo',`${a.nome} e ${lc(b.nome)} elevam a PA e a FC por ação noradrenérgica.`,'Aferir PA e FC na introdução e em doses altas; cuidado em hipertensos.',PD,'Pressão');

  /* ===== QT ===== */
  const qa=nv(a,'qt'), qb=nv(b,'qt');
  if((qa>=2&&qb>=2)||(qa>=3&&qb>=1)||(qb>=3&&qa>=1)){
    const g=((qa>=3&&qb>=2)||(qb>=3&&qa>=2))?'grave':'moderada';
    add(g,'Prolongamento aditivo do QTc',`Risco de QT de ${par('qt')}. A soma aumenta o risco de torsades de pointes, maior com hipocalemia, hipomagnesemia, bradicardia, sexo feminino, idade avançada, cardiopatia e doses altas.`,'ECG antes e após atingir a dose; corrigir potássio e magnésio; evitar se QTc acima de 500 ms ou aumento acima de 60 ms; preferir alternativa de menor risco.',PD,'QT');
  }
  const hk=pickF((x,y)=>has(x,'hipocalemia')&&nv(y,'qt')>=2);
  if(hk) add('moderada',`Hipocalemia por ${lc(hk[0].nome)} com fármaco que prolonga QT`,`${hk[0].nome} pode reduzir potássio e magnésio, potencializando o risco de torsades com ${lc(hk[1].nome)}.`,'Dosar e repor potássio e magnésio; ECG.',PD,'QT');
  const bq=pickF((x,y)=>has(x,'bradicardia')&&x.id!=='litio'&&nv(y,'qt')>=2&&!has(y,'bradicardia'));
  if(bq) add('leve',`Bradicardia por ${lc(bq[0].nome)} com fármaco que prolonga QT`,`A bradicardia prolonga o QT e facilita torsades de pointes com ${lc(bq[1].nome)}.`,'ECG com atenção à FC e ao QTc.',PD,'QT');

  /* ===== DEPRESSÃO DO SNC ===== */
  const ra=nv(a,'depressao_respiratoria'), rb=nv(b,'depressao_respiratoria');
  const opA=has(a,'agonista_opioide'), opB=has(b,'agonista_opioide');
  const gabaDup=both('agonista_gaba_a');
  const forteSNC=ra>=3||rb>=3||opA||opB||has(a,'alcool')||has(b,'alcool');
  if(gabaDup) add('moderada','Dois agonistas do receptor GABA-A',`${a.nome} e ${lc(b.nome)} agem no mesmo sítio (benzodiazepínicos e drogas Z): somam sedação, amnésia, quedas e depressão respiratória, sem ganho terapêutico, e aumentam tolerância e dependência.`,'Evitar a duplicidade. Manter um único agente, de preferência de meia-vida mais longa, com plano de redução.',PD,'SNC');
  else if(ra>=2&&rb>=2) add(forteSNC?'grave':'moderada',forteSNC?'Depressão respiratória aditiva':'Depressão do SNC aditiva',`Depressão do SNC com efeito respiratório: ${par('depressao_respiratoria')}. ${forteSNC?'Combinação responsável pela maioria das mortes por sobredose com mais de uma substância.':'Somação de sedação, prejuízo psicomotor e risco de hipoventilação.'}`,`${forteSNC?'Evitar; se indispensável, menores doses, monitorização e naloxona disponível quando houver opioide.':'Menores doses e orientação.'} Cuidado máximo em DPOC, apneia do sono, idosos e hepatopatas.`,PD,'SNC');
  else if((opA&&nv(b,'sedacao')>=2)||(opB&&nv(a,'sedacao')>=2)){ const o=opA?b:a, op=opA?a:b; const gv=(nv(o,'depressao_respiratoria')>=1||nv(o,'sedacao')>=3)?'grave':'moderada'; add(gv,'Opioide com depressor do SNC',`${op.nome} com ${lc(o.nome)} (sedação ${NIVEL(nv(o,'sedacao'))}): somação de sedação e depressão respiratória (advertência das bulas brasileiras de opioides).`,'Evitar ou reduzir doses; orientar paciente e família; naloxona disponível.',PD,'SNC'); }
  else if(nv(a,'sedacao')>=2&&nv(b,'sedacao')>=2){ const g=(nv(a,'sedacao')>=3&&nv(b,'sedacao')>=3)?'moderada':'leve'; add(g,'Sedação aditiva',`Sedação de ${par('sedacao')}: somação de sonolência, lentificação psicomotora e prejuízo na direção.`,'Concentrar as doses sedativas à noite; orientar sobre direção e quedas; ajustar em idosos.',PD,'SNC'); }

  /* ===== OPIOIDES ===== */
  if(one('agonista_opioide','antagonista_opioide')){ const [x,y]=pick('antagonista_opioide');
    if(x.id==='naloxona') add('moderada',`Naloxona reverte ${lc(y.nome)}`,'Uso intencional na intoxicação por opioide. Em dependentes, doses altas precipitam abstinência abrupta (vômitos, agitação, taquicardia). A ação da naloxona dura 30 a 90 minutos, menos que a de metadona, buprenorfina e opioides de liberação prolongada.',`Titular em doses pequenas (0,04 a 0,4 mg IV) buscando respiração adequada, não o despertar completo. Observar por horas pela recorrência (metadona: 24 horas ou mais; considerar infusão).${y.id==='buprenorfina'?' Com buprenorfina, podem ser necessárias doses maiores.':''}`,PD,'Opioides');
    else add('contraindicada',`${x.nome} bloqueia ${lc(y.nome)}`,`${x.nome} ocupa o receptor mu: precipita abstinência em usuários de ${lc(y.nome)} e anula a analgesia.`,'Não associar. Iniciar o antagonista apenas após 7 a 10 dias sem opioides de ação curta (10 a 14 para metadona); em dor aguda, usar analgesia não opioide ou regional.',PD,'Opioides'); }
  const bup=pickF((x,y)=>has(x,'agonista_parcial_opioide')&&has(y,'agonista_opioide')&&!has(y,'agonista_parcial_opioide'));
  if(bup) add('grave',`${bup[0].nome} desloca ${lc(bup[1].nome)}`,`${bup[0].nome} é agonista parcial de alta afinidade: em quem usa ${lc(bup[1].nome)} (agonista pleno), precipita abstinência; em sentido inverso, bloqueia parcialmente a analgesia do agonista pleno.`,'Transição apenas com protocolo (abstinência leve a moderada antes da primeira dose, ou microindução). Em dor aguda, preferir analgesia multimodal e ajustar com especialista.',PD,'Opioides');

  /* ===== ANTICOLINÉRGICO ===== */
  const aa=nv(a,'anticolinergico'), ab=nv(b,'anticolinergico');
  if(aa>=2&&ab>=2) add(aa>=3&&ab>=3?'grave':'moderada','Carga anticolinérgica aditiva',`Bloqueio muscarínico de ${par('anticolinergico')} (soma aproximada na escala ACB: ${aa+ab}). Constipação, íleo, retenção urinária, visão borrada, taquicardia, hipertermia, delirium e prejuízo cognitivo.`,'Evitar em idosos, demência, glaucoma de ângulo fechado e prostatismo; buscar alternativa sem ação muscarínica; vigiar hábito intestinal.',PD,'Anticolinérgico');
  else if((aa>=3&&ab===1)||(ab>=3&&aa===1)) add('leve','Carga anticolinérgica somada',`Bloqueio muscarínico de ${par('anticolinergico')} (soma aproximada na escala ACB: ${aa+ab}); cargas acima de 3 associam-se a declínio cognitivo e quedas em idosos.`,'Revisar a necessidade de cada fármaco em idosos.',PD,'Anticolinérgico');
  const il=pickF((x,y)=>has(x,'ileo')&&(nv(y,'anticolinergico')>=2||has(y,'agonista_opioide')));
  if(il) add('grave','Íleo paralítico: clozapina com fármaco constipante',`A clozapina reduz a motilidade intestinal (efeito anticolinérgico e 5-HT3); ${lc(il[1].nome)} soma constipação. Íleo e perfuração intestinal por clozapina têm mortalidade de 15 a 30%.`,'Evitar o fármaco constipante. Se necessário, laxativo osmótico ou estimulante profilático, perguntar sobre evacuações a cada consulta e investigar dor ou distensão abdominal.',PD,'Anticolinérgico');
  const col=pickF((x,y)=>has(x,'colinergico')&&nv(y,'anticolinergico')>=2);
  if(col) add('moderada',`${col[1].nome} antagoniza ${lc(col[0].nome)}`,`Efeitos opostos sobre a transmissão colinérgica: ${lc(col[1].nome)} (anticolinérgico ${NIVEL(nv(col[1],'anticolinergico'))}) anula o benefício cognitivo e pode piorar confusão.`,'Rever a necessidade do anticolinérgico; preferir alternativas sem ação muscarínica.',PD,'Anticolinérgico');

  /* ===== HIPOTENSÃO, CONVULSÕES, SANGRAMENTO ===== */
  const ha=nv(a,'hipotensao'), hb=nv(b,'hipotensao');
  if(ha>=2&&hb>=2){ const g=(ha>=3&&hb>=3)?'grave':(ha>=3||hb>=3)?'moderada':'leve'; add(g,'Hipotensão ortostática aditiva',`Hipotensão de ${par('hipotensao')} (bloqueio alfa-1 e outros mecanismos): tontura, síncope e quedas.`,'Titulação lenta, PA deitado e em pé, orientar levantar devagar e hidratação; cuidado em idosos.',PD,'Hipotensão'); }
  const ca=nv(a,'convulsao'), cb=nv(b,'convulsao');
  if(ca>=2&&cb>=2){ const g=(ca>=3&&cb>=3)?'grave':(ca>=3||cb>=3)?'moderada':'leve'; add(g,'Redução aditiva do limiar convulsivo',`Redução do limiar convulsivo de ${par('convulsao')}; o risco é dose-dependente.`,'Doses mínimas eficazes; evitar em epilepsia não controlada, TCE, abstinência de álcool ou benzodiazepínico e distúrbios eletrolíticos.',PD,'Convulsão'); }
  const sga=nv(a,'sangramento'), sgb=nv(b,'sangramento');
  if(sga>=2&&sgb>=2) add((sga>=3||sgb>=3)?'grave':'moderada','Risco aditivo de sangramento',(sga>=3||sgb>=3)?`Anticoagulante associado a fármaco que prejudica a agregação plaquetária (${a.nome} e ${lc(b.nome)}): a serotonina plaquetária depende do SERT; sangramentos digestivos e intracranianos.`:`Somação de efeitos sobre a hemostasia (${a.nome} e ${lc(b.nome)}); ISRS com AINE aumenta o sangramento digestivo várias vezes.`,'Preferir antidepressivo sem ação no SERT quando possível (mirtazapina, bupropiona); se mantido, inibidor de bomba de prótons em risco digestivo, vigiar sangramentos e INR.',PD,'Sangramento');
  const aml=pickF((x,y)=>has(x,'anti_amiloide')&&(has(y,'anticoagulante')||nv(y,'sangramento')>=2));
  if(aml) add(has(aml[1],'anticoagulante')?'grave':'moderada',`${aml[0].nome} com ${lc(aml[1].nome)}: hemorragia cerebral`,`Anticorpos anti-amiloide causam ARIA com micro-hemorragias; ${has(aml[1],'anticoagulante')?'com anticoagulante houve hemorragias intracerebrais fatais':'antiagregantes e fármacos que prejudicam a hemostasia podem somar risco'}.`,has(aml[1],'anticoagulante')?'Não iniciar anti-amiloide em quem precisa de anticoagulação; se surgir indicação, discutir suspensão do anticorpo.':'Avaliar a necessidade; RM de vigilância conforme a bula.',PD,'Sangramento');

  /* ===== LÍTIO ===== */
  const lit=a.id==='litio'?a:b.id==='litio'?b:null, o2=lit===a?b:a;
  if(lit&&has(o2,'eleva_litio')) add('grave',`${o2.nome} eleva a litemia`,'Redução da excreção renal de lítio (menor filtração ou maior reabsorção proximal de sódio); intoxicação em dias a semanas: tremor grosseiro, ataxia, disartria, confusão, vômitos e diarreia.',`Evitar. Se necessário, reduzir a dose de lítio em 25 a 50% e dosar litemia em 5 a 7 dias e após cada ajuste.${has(o2,'aine')?' Para analgesia, preferir paracetamol ou dipirona.':''}`,PD,'Lítio');
  if(lit&&has(o2,'reduz_litio')) add('moderada',`${o2.nome} reduz a litemia`,'Aumento da excreção renal de lítio; ao suspender o fármaco, a litemia sobe.','Monitorar litemia ao iniciar e ao suspender.',PD,'Lítio');

  /* ===== SÓDIO, CORAÇÃO, MEDULA, FÍGADO, METABOLISMO ===== */
  if(both('hiponatremia')) add('moderada','Risco aditivo de hiponatremia',`${a.nome} e ${lc(b.nome)} podem causar SIADH ou perda de sódio; risco maior em idosos, mulheres, baixo peso e uso de diurético.`,'Sódio basal e em 2 a 4 semanas; orientar sobre confusão, náuseas, cefaleia e quedas.',PD,'Sódio');
  if(both('bradicardia')) add('moderada','Bradicardia aditiva',`${a.nome} e ${lc(b.nome)} têm efeito cronotrópico negativo ou sobre a condução: bradicardia, bloqueio AV, síncope.`,'FC e ECG; cautela em idosos e em doença do nó sinusal.',PD,'Bradicardia');
  if(both('mielotoxico')) add('grave','Mielotoxicidade aditiva',`${a.nome} e ${lc(b.nome)} associam-se a neutropenia ou agranulocitose.`,'Evitar; se inevitável, hemograma frequente e orientação de febre e dor de garganta.',PD,'Medula');
  if(both('hepatotoxico')) add('moderada','Hepatotoxicidade aditiva',`${a.nome} e ${lc(b.nome)} podem causar lesão hepática; a combinação soma o risco.`,'Transaminases antes e periodicamente; suspender se TGP acima de 3 vezes com sintomas ou acima de 5 vezes.',PD,'Fígado');
  const amo=pickF((x,y)=>has(x,'hiperamonemia')&&has(y,'potencializa_amonia'));
  if(amo) add('moderada',`Hiperamonemia: ${lc(amo[0].nome)} com ${lc(amo[1].nome)}`,`${amo[1].nome} potencializa a hiperamonemia do valproato: encefalopatia (sonolência, confusão, vômitos, asterixe) mesmo com nível sérico e transaminases normais.`,'Dosar amônia se houver sonolência ou confusão; considerar L-carnitina; reavaliar a associação.',PD,'Fígado');
  if(both('acidose')) add('leve','Acidose metabólica aditiva',`${a.nome} e ${lc(b.nome)} podem causar acidose (inibição da anidrase carbônica ou acidose lática).`,'Bicarbonato sérico periódico; cuidado na insuficiência renal.',PD,'Metabólico');
  if(nv(a,'metabolico')>=2&&nv(b,'metabolico')>=2) add('moderada','Risco metabólico aditivo',`Efeito metabólico de ${par('metabolico')}: ganho de peso, resistência à insulina, dislipidemia e diabetes.`,'Peso, cintura, glicemia e lipídios no início, em 12 semanas e depois anualmente; considerar metformina.',PD,'Metabólico');
  else if(nv(a,'peso')>=2&&nv(b,'peso')>=2) add('leve','Ganho de peso aditivo',`Ganho de peso de ${par('peso')}.`,'Peso mensal nos primeiros meses; orientação nutricional.',PD,'Metabólico');

  /* ===== DOPAMINA ===== */
  if(one('antagonista_d2','agonista_dopaminergico')) add('moderada','Antagonismo dopaminérgico',`Efeitos opostos sobre o receptor D2 (${a.nome} e ${lc(b.nome)}): perda de eficácia de um ou de outro; agonistas podem piorar a psicose.`,'Na doença de Parkinson, preferir quetiapina ou clozapina; evitar metoclopramida e antipsicóticos de alta potência.',PD,'Dopamina');
  if(both('antagonista_d2')) add('moderada','Associação de dois bloqueadores D2',`${a.nome} e ${lc(b.nome)} somam bloqueio D2: mais EPS, acatisia, hiperprolactinemia, risco de síndrome neuroléptica maligna e de discinesia tardia, além dos efeitos metabólicos e de QT de cada um.`,'Justificar a polifarmácia antipsicótica (evidência: clozapina com amissulprida ou aripiprazol). Na náusea, preferir antiemético sem ação D2.',PD,'Dopamina');
  else if(nv(a,'prolactina')>=2&&nv(b,'prolactina')>=2) add('leve','Hiperprolactinemia aditiva',`Elevação de prolactina de ${par('prolactina')}.`,'Perguntar sobre galactorreia, amenorreia e disfunção sexual; dosar prolactina se sintomas.',PD,'Dopamina');
  const dep=pickF((x,y)=>has(x,'depletor_dopamina')&&has(y,'antagonista_d2'));
  if(dep) add('moderada',`${dep[0].nome} com antipsicótico`,'Depleção e bloqueio dopaminérgico somados: parkinsonismo, sedação, depressão e risco de síndrome neuroléptica maligna.','Doses baixas e vigilância motora.',PD,'Dopamina');
  const est=pickF((x,y)=>has(x,'simpaticomimetico')&&has(y,'antagonista_d2'));
  if(est) add('leve',`Estimulante com antipsicótico`,`${est[0].nome} aumenta dopamina e ${lc(est[1].nome)} a bloqueia: efeitos opostos; em psicose, estimulantes podem precipitar recaída.`,'Associação aceitável com indicação clara (ex.: TDAH com irritabilidade grave); vigiar psicose e movimentos anormais.',PD,'Dopamina');
  if(both('acatisia')) add('leve','Acatisia aditiva',`${a.nome} e ${lc(b.nome)} causam acatisia.`,'Perguntar ativamente sobre inquietação; reduzir dose ou usar propranolol.',PD,'Dopamina');

  /* ===== OUTROS ANTAGONISMOS ===== */
  const alf=pickF((x,y)=>has(x,'agonista_alfa2')&&has(y,'antagoniza_alfa2'));
  if(alf) add('moderada',`${alf[1].nome} antagoniza ${lc(alf[0].nome)}`,`${alf[1].nome} bloqueia receptores alfa-2 ou aumenta noradrenalina e reduz o efeito anti-hipertensivo e sedativo de ${lc(alf[0].nome)}; a retirada de ${lc(alf[0].nome)} nessa situação favorece rebote hipertensivo.`,'Monitorar PA; retirar a clonidina ou guanfacina gradualmente.',PD,'Pressão');
  const flu=pickF((x,y)=>has(x,'antagonista_bzd')&&has(y,'agonista_gaba_a'));
  if(flu) add('moderada',`Flumazenil reverte ${lc(flu[1].nome)}`,`Reversão competitiva do efeito de ${lc(flu[1].nome)}; em usuários crônicos precipita abstinência e convulsões; a ressedação ocorre porque o flumazenil dura menos.`,'Usar só em sedação iatrogênica em pessoa sem uso crônico; nunca em intoxicação mista desconhecida.',PD,'SNC');
  const opos=pickF((x,y)=>has(x,'simpaticomimetico')&&nv(y,'sedacao')>=3&&!has(y,'antagonista_d2'));
  if(opos) add('leve','Efeitos opostos sobre a vigília',`${opos[0].nome} estimula e ${lc(opos[1].nome)} seda: um pode mascarar o outro (ex.: estimulante mascarando intoxicação por sedativo).`,'Revisar horários; atenção a uso para contrabalançar efeitos.',PD,'SNC');

  /* ===== FARMACOCINÉTICA ===== */
  const RKF={f:3,m:2,w:1}, RKV={p:3,c:2,m:1};
  const baixa=g=>({grave:'moderada',moderada:'leve',leve:null})[g];
  const sobe=g=>({leve:'moderada',moderada:'grave',grave:'grave'})[g];
  const pk=(x,y)=>{
    const X=pkOf(x), Y=pkOf(y);
    const narrow=has(y,'janela_estreita'), sens=has(y,'substrato_sensivel');
    const prof=arr(y.profarmaco);
    // pró-fármacos
    const pInib=Object.entries(X.i).filter(([e,f])=>f!=='w'&&prof.includes(e));
    if(pInib.length){ const es=juntar(pInib.map(([e])=>ENZN(e))); const f=pInib.some(([,f])=>f==='f')?'f':'m';
      add(y.gravidade_profarmaco||'moderada',`${x.nome} inibe ${es} e reduz a ativação de ${lc(y.nome)}`,`${y.nome} é pró-fármaco ativado pelo ${es}; inibição ${FTXT[f]} por ${lc(x.nome)}. ${y.efeito_reducao||''}`,`Evitar; preferir alternativa sem inibição do ${es}.`,'Farmacocinética','Pró-fármaco'); }
    // inibição
    let gi=null; const vi=[];
    Object.entries(X.i).forEach(([e,f])=>{ const v=Y.s[e]; if(!v||prof.includes(e)) return;
      let g=null; const sc=RKF[f]+RKV[v];
      if(f==='f'&&v==='p') g=(narrow||sens)?'grave':'moderada';
      else if(f==='m'&&v==='p') g=narrow?'grave':'moderada';
      else if(sc>=5) g='moderada';
      else if(sc===4) g=(narrow||sens)?'moderada':'leve';
      if(v==='m') g=(g&&narrow&&f==='f')?'leve':null;
      if(f==='w') g=(v==='p'&&(narrow||sens))?'leve':null;
      if(g&&Y.ativo.includes(e)) g=baixa(g);
      if(!g) return; vi.push([e,f,v,g]); if(!gi||gRank(g)<gRank(gi)) gi=g; });
    if(gi){ if(vi.filter(v=>v[3]!=='leve').length>=2) gi=sobe(gi);
      const es=juntar(vi.map(([e])=>ENZN(e))); const fmax=vi.reduce((m,[,f])=>RKF[f]>RKF[m]?f:m,'w'); const vmax=vi.reduce((m,[,,v])=>RKV[v]>RKV[m]?v:m,'m');
      const mag=gi==='grave'?'aumento esperado da exposição de 2 a 5 vezes ou mais':gi==='moderada'?'aumento esperado de cerca de 1,5 a 2,5 vezes':'aumento pequeno, em geral menor que 1,5 vez';
      add(gi,`${x.nome} inibe ${es} e aumenta ${lc(y.nome)}`,`${x.nome} é inibidor ${juntar(vi.map(([e,f])=>FTXT[f]+' do '+ENZN(e)))}; para ${lc(y.nome)} essa é ${juntar([...new Set(vi.map(([,,v])=>VTXT[v]))])} de eliminação: ${mag}.${vi.length>=2?' Mais de uma via bloqueada ao mesmo tempo.':''}${Y.ativo.some(e=>vi.some(([k])=>k===e))?' Parte do efeito é compensada porque o metabólito formado por essa via também é ativo.':''}${y.efeito_aumento?' Risco: '+y.efeito_aumento:''}${X.nota?' '+X.nota:''}`,
        narrow?`Reduzir a dose de ${lc(y.nome)}, dosar nível sérico ou vigiar toxicidade após 1 a 2 semanas e ao suspender ${lc(x.nome)}.`:gi==='grave'?`Evitar ou usar a menor dose de ${lc(y.nome)} (bula costuma recomendar redução de 50% ou mais).`:gi==='moderada'?`Iniciar ${lc(y.nome)} em dose menor, titular pela tolerabilidade e reavaliar ao suspender ${lc(x.nome)}.`:`Em geral sem ajuste; atenção a efeitos adversos dose-dependentes.`,'Farmacocinética',vi.some(([e])=>e==='UGT')?'UGT':vi.some(([e])=>e==='P-gp')?'P-gp':'CYP'); }
    // indução
    let gn=null; const vn=[]; const contra=has(y,'contraceptivo');
    Object.entries(X.n).forEach(([e,f])=>{ const v=Y.s[e]; if(!v||prof.includes(e)) return;
      let g=null; const sc=RKF[f]+RKV[v];
      if(f==='f'&&v==='p') g=(narrow||sens||contra||y.efeito_reducao)?'grave':'moderada';
      else if(sc>=5) g=(narrow||contra)?'grave':'moderada';
      else if(sc===4) g=(narrow||contra)?'moderada':'leve';
      if(v==='m') g=null;
      if(f==='w') g=(v==='p'&&(narrow||contra))?'leve':null;
      if(g&&Y.ativo.includes(e)&&!contra) g=baixa(g);
      if(!g) return; vn.push([e,f,v,g]); if(!gn||gRank(g)<gRank(gn)) gn=g; });
    if(gn){ if(vn.filter(v=>v[3]!=='leve').length>=2) gn=sobe(gn);
      const es=juntar(vn.map(([e])=>ENZN(e)));
      const mag=gn==='grave'?'redução esperada de 50 a 90% dos níveis':gn==='moderada'?'redução esperada de cerca de 30 a 50%':'redução pequena, em geral menor que 30%';
      add(gn,`${x.nome} induz ${es} e reduz ${lc(y.nome)}`,`${x.nome} é indutor ${juntar(vn.map(([e,f])=>FTXT[f]+' do '+ENZN(e)))}; para ${lc(y.nome)} essa é ${juntar([...new Set(vn.map(([,,v])=>VTXT[v]))])} de eliminação: ${mag}. A indução se instala em 1 a 3 semanas e desaparece em 2 a 4 semanas após suspender o indutor, quando os níveis voltam a subir.${y.efeito_reducao?' Risco: '+y.efeito_reducao:''}`,
        contra?'Usar DIU (cobre ou levonorgestrel) ou medroxiprogesterona injetável; manter por 4 semanas após suspender o indutor.':`Monitorar resposta${narrow?' e nível sérico':''}; pode ser preciso aumentar a dose de ${lc(y.nome)} e reduzi-la de novo 2 a 4 semanas após suspender ${lc(x.nome)}.`,'Farmacocinética',vn.some(([e])=>e==='UGT')?'UGT':vn.some(([e])=>e==='P-gp')?'P-gp':'CYP'); }
  };
  pk(a,b); pk(b,a);

  /* pares específicos prevalecem sobre regras genéricas do mesmo mecanismo */
  out.filter(x=>x.orig==='Par específico'&&!x.pk).forEach(p=>{ for(let i=out.length-1;i>=0;i--){ const x=out[i]; if(x.orig===PD&&x.canal===p.canal&&gRank(x.g)>=gRank(p.g)) out.splice(i,1); } });
  if(out.some(x=>x.orig==='Par específico'&&x.pk)) { for(let i=out.length-1;i>=0;i--) if(out[i].orig==='Farmacocinética') out.splice(i,1); }
  if(out.some(x=>x.orig==='Par específico'&&x.g==='contraindicada')) { for(let i=out.length-1;i>=0;i--) if(out[i].orig===PD&&out[i].canal==='MAO') out.splice(i,1); }
  const seen=new Set(); return out.filter(x=>{ const k=x.t; if(seen.has(k)) return false; seen.add(k); return true; }).sort((x,y)=>gRank(x.g)-gRank(y.g));
}

/* carga combinada de vários fármacos (verificador) */
const CANAIS_CARGA = [
  {k:'serotoninergico', t:'Carga serotoninérgica', lim:4, msg:'Três ou mais serotoninérgicos, ou soma alta, elevam o risco de síndrome serotoninérgica mesmo quando cada par parece aceitável.'},
  {k:'qt', t:'Prolongamento do QT', lim:4, conta:2, msg:'Dois ou mais fármacos com risco de QT moderado ou alto: ECG obrigatório e correção de potássio e magnésio.'},
  {k:'anticolinergico', t:'Carga anticolinérgica (escala ACB aproximada)', lim:3, msg:'Soma de 3 ou mais associa-se a declínio cognitivo, delirium, quedas e mortalidade em idosos.'},
  {k:'sedacao', t:'Sedação', lim:5, msg:'Sedação combinada alta: risco de quedas, acidentes e prejuízo cognitivo.'},
  {k:'depressao_respiratoria', t:'Depressão respiratória', lim:4, msg:'Vários depressores respiratórios: principal mecanismo das mortes por sobredose combinada.'},
  {k:'hipotensao', t:'Hipotensão ortostática', lim:4, msg:'Hipotensão combinada: síncope e quedas; titular um de cada vez.'},
  {k:'convulsao', t:'Redução do limiar convulsivo', lim:4, msg:'Soma de fármacos pró-convulsivantes: usar doses mínimas e evitar em fatores de risco.'},
  {k:'sangramento', t:'Risco de sangramento', lim:4, msg:'Vários fármacos que afetam a hemostasia: proteção gástrica e vigilância.'},
  {k:'metabolico', t:'Risco metabólico', lim:4, msg:'Somação de efeitos metabólicos: monitorização intensiva de peso, glicemia e lipídios.'},
  {k:'prolactina', t:'Prolactina', lim:4, msg:'Hiperprolactinemia provável; perguntar sobre efeitos sexuais e menstruais.'},
  {k:'eps', t:'Sintomas extrapiramidais', lim:4, msg:'Somação de EPS e risco de discinesia tardia.'}
];
const MARC_CARGA = [
  ['antagonista_d2','Bloqueadores D2 (antipsicóticos e antieméticos)',2,'Polifarmácia antipsicótica ou antiemético D2 associado: mais EPS, prolactina e síndrome neuroléptica maligna.'],
  ['hiponatremia','Risco de hiponatremia',2,'Dosar sódio em 2 a 4 semanas, sobretudo em idosos.'],
  ['bradicardia','Bradicardia',2,'FC e ECG; risco de síncope.'],
  ['hepatotoxico','Hepatotoxicidade',2,'Transaminases periódicas.'],
  ['mielotoxico','Mielotoxicidade',2,'Hemograma frequente.'],
  ['agonista_gaba_a','Benzodiazepínicos e drogas Z',2,'Duplicidade de agonistas GABA-A.'],
  ['pressor','Efeito pressor',2,'Aferir PA e FC.']
];
function cargaCombinada(fs){
  const linhas=[];
  CANAIS_CARGA.forEach(c=>{ const ct=fs.map(f=>[f,nv(f,c.k)]).filter(([,v])=>v>0); if(ct.length<2) return;
    const tot=ct.reduce((s,[,v])=>s+v,0); const n2=ct.filter(([,v])=>v>=2).length;
    const alerta=tot>=c.lim||(c.conta&&n2>=c.conta);
    linhas.push({t:c.t,ct,tot,alerta,msg:c.msg}); });
  MARC_CARGA.forEach(([m,t,lim,msg])=>{ const ct=fs.filter(f=>arr(f.marcadores).includes(m)).map(f=>[f,1]); if(ct.length<2) return; linhas.push({t,ct,tot:ct.length,alerta:ct.length>=lim,msg,conta:true}); });
  linhas.sort((x,y)=>(y.alerta-x.alerta)||(y.tot-x.tot));
  return linhas;
}
/* mapa metabólico da combinação: quem aumenta e quem reduz cada fármaco */
function mapaMetabolico(fs){
  const linhas=[];
  fs.forEach(y=>{ const Y=pkOf(y); const up=[], down=[];
    fs.forEach(x=>{ if(x===y) return; const X=pkOf(x);
      Object.entries(X.i).forEach(([e,f])=>{ if(f!=='w'&&Y.s[e]&&Y.s[e]!=='m') up.push(`${x.nome} (${ENZN(e)}, ${FTXT[f]})`); });
      Object.entries(X.n).forEach(([e,f])=>{ if(f!=='w'&&Y.s[e]&&Y.s[e]!=='m') down.push(`${x.nome} (${ENZN(e)}, ${FTXT[f]})`); }); });
    if(up.length||down.length) linhas.push({f:y,up,down,vias:Object.entries(Y.s).filter(([,v])=>v!=='m').map(([e,v])=>ENZN(e)+(v==='p'?' principal':''))});
  });
  return linhas;
}


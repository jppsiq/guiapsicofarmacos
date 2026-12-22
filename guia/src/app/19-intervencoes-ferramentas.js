/* ---------- FERRAMENTAS DENTRO DAS FICHAS DE INTERVENÇÃO ---------- */
const IV_TOOLS = {};
(function(){
const $n = (el,s) => el.querySelector(s);
const num = v => { const x=parseFloat(String(v).replace(',','.')); return isFinite(x)?x:NaN; };
const f1 = (x,d=1) => isFinite(x) ? x.toFixed(d).replace('.',',') : '·';
const DS = ['dom','seg','ter','qua','qui','sex','sáb'];
const hoje = () => { const d=new Date(); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10); };
const pd = s => { const [a,b,c]=String(s||hoje()).split('-').map(Number); return new Date(a,b-1,c); };
const fd = d => `${DS[d.getDay()]} ${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`;
const fdl = d => `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`;
const add = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const hm = min => { min=((Math.round(min)%1440)+1440)%1440; return `${String(Math.floor(min/60)).padStart(2,'0')}:${String(min%60).padStart(2,'0')}`; };
const tmin = s => { const m=/^(\d{1,2}):(\d{2})$/.exec(s||''); return m ? (+m[1])*60+(+m[2]) : NaN; };

/* impressão de um resultado isolado: usa a regra body.print-tool do CSS */
function ivPrint(titulo, html){
  const emFrame=(()=>{ try{ return window.self!==window.top; }catch(e){ return true; } })();
  if(emFrame){ toast('Na versão publicada como artifact, a impressão é bloqueada. Use o site ou o arquivo offline para imprimir.'); return; }
  const main=document.querySelector('main'); if(!main) return;
  main.querySelectorAll(':scope>.iv-print').forEach(x=>x.remove());
  const d=document.createElement('div'); d.className='iv-print';
  d.innerHTML=`<h1 style="font-size:16pt;margin:0 0 6pt">${esc(titulo)}</h1>${html}<p style="font-size:8pt;color:#555;margin-top:10pt">Gerado em ${fdl(new Date())} no Guia de Psicofármacos. Apoio à decisão: conferir com o protocolo do serviço e com a avaliação clínica.</p>`;
  main.appendChild(d); document.body.classList.add('print-tool');
  const fim=()=>{ document.body.classList.remove('print-tool'); d.remove(); window.removeEventListener('afterprint',fim); };
  window.addEventListener('afterprint',fim); window.print(); setTimeout(fim,60000);
}
/* moldura comum */
function caixa(el, titulo, sub, corpo){
  el.innerHTML=`<section class="iv-t"><h3>${esc(titulo)}</h3><p class="small">${sub}</p>${corpo}</section>`;
  return el.firstElementChild;
}
const campo = (rot,html) => `<label>${esc(rot)}${html}</label>`;
const inN = (n,v,extra='') => `<input type="number" inputmode="decimal" name="${n}" value="${v}" ${extra}>`;
const sel = (n,ops,v) => `<select name="${n}">${ops.map(o=>`<option value="${esc(o[0])}"${String(o[0])===String(v)?' selected':''}>${esc(o[1])}</option>`).join('')}</select>`;
const vals = box => { const o={}; box.querySelectorAll('input[name],select[name]').forEach(i=>{ o[i.name]= i.type==='checkbox' ? i.checked : i.value; }); return o; };
const liga = (box,fn) => { box.addEventListener('input',fn); box.addEventListener('change',fn); fn(); };
const chk = itens => `<ul class="iv-chk">${itens.map(t=> t.startsWith('#') ? `<li><h4>${esc(t.slice(1))}</h4></li>` : `<li><label><input type="checkbox"><span>${t.startsWith('!')?`<span class="al">${esc(t.slice(1))}</span>`:esc(t)}</span></label></li>`).join('')}</ul>`;
const chkPrint = box => `<ul style="list-style:none;padding:0;font-size:10pt">${[...box.querySelectorAll('.iv-chk>li')].map(li=>{ const h=li.querySelector('h4'); if(h) return `<li style="font-weight:700;margin-top:6pt">${esc(h.textContent)}</li>`; const c=li.querySelector('input'); return `<li style="margin:2pt 0">${c.checked?'☑':'☐'} ${esc(li.textContent.trim())}</li>`; }).join('')}</ul>`;
const tabPrint = t => t.outerHTML.replace('<table','<table style="width:100%;border-collapse:collapse;font-size:9.5pt" border="1" cellpadding="4"');

/* ===== Cetamina: dose por peso e via ===== */
IV_TOOLS['cetamina-dose'] = (el) => {
  const VIAS = {
    'iv-r': ['IV, cetamina racêmica', 0.5, 'Infusão em 40 minutos, em bomba'],
    'iv-s': ['IV, escetamina', 0.25, 'Infusão em 40 minutos, em bomba'],
    'im-r': ['IM, cetamina racêmica', 0.5, 'Pico em 5 a 15 minutos, mais abrupto'],
    'sc-r': ['SC, cetamina racêmica', 0.5, 'Titular até 0,9 mg/kg conforme resposta e tolerância'],
    'sc-s': ['SC, escetamina', 0.5, 'Faixa de 0,5 a 1,0 mg/kg']
  };
  const box = caixa(el,'Calculadora de dose de cetamina','Dose por peso e via, com peso ideal ou ajustado na obesidade, volume a aspirar e taxa de infusão. Confira a concentração da ampola em uso.',
   `<div class="iv-t-g">
     ${campo('Via e fármaco', sel('via',Object.entries(VIAS).map(([k,v])=>[k,v[0]]),'iv-r'))}
     ${campo('Peso real (kg)', inN('peso',70,'min="30" max="250" step="0.5"'))}
     ${campo('Altura (cm)', inN('alt',170,'min="130" max="210"'))}
     ${campo('Sexo (para peso ideal)', sel('sexo',[['m','Masculino'],['f','Feminino']],'m'))}
     ${campo('Dose (mg/kg)', inN('dose',0.5,'min="0.1" max="2" step="0.05"'))}
     ${campo('Peso usado no cálculo', sel('modo',[['auto','Automático (ajustado se IMC de 30 ou mais)'],['real','Peso real'],['ideal','Peso ideal'],['aj','Peso ajustado']],'auto'))}
     ${campo('Concentração da ampola (mg/mL)', inN('conc',50,'min="1" max="100"'))}
     ${campo('Volume final da infusão (mL)', inN('vol',100,'min="10" max="500"'))}
     ${campo('Tempo de infusão (min)', inN('tempo',40,'min="1" max="120"'))}
    </div>
    <div class="iv-t-out" data-out></div>
    <details><summary><b>Checklist da sessão</b></summary>${chk(['#Antes','Consentimento assinado e indicação registrada','Jejum: 6 horas para sólidos, 2 horas para líquidos claros','Pressão abaixo de 160/100 mmHg','Sem sinais de intoxicação, psicose ou mania','Acompanhante confirmado para a saída','Acesso venoso e monitor (pressão, frequência, oximetria)','#Durante','Pressão e frequência a cada 10 a 15 minutos','Oximetria contínua','Dissociação e ansiedade observadas; ambiente calmo','!Interromper se pressão acima de 180/110 mmHg ou sintomas','#Alta (60 a 90 minutos após o fim, no mínimo)','Sinais vitais próximos do basal','Orientado, sem dissociação relevante, marcha estável','Sem náusea importante','Sai com acompanhante; não dirige até o dia seguinte','Retorno e contato de emergência informados'])}</details>
    <div class="iv-t-a"><button class="btn" data-print>Imprimir cálculo e checklist</button></div>`);
  const out=$n(box,'[data-out]'); let ultimaVia='iv-r';
  liga(box,()=>{
    const v=vals(box);
    if(v.via!==ultimaVia){ ultimaVia=v.via; box.querySelector('[name=dose]').value=VIAS[v.via][1]; v.dose=VIAS[v.via][1]; }
    const p=num(v.peso), a=num(v.alt), d=num(v.dose), c=num(v.conc), vol=num(v.vol), t=num(v.tempo);
    if(!(p>0&&a>0&&d>0&&c>0)){ out.innerHTML='<p>Preencha peso, altura, dose e concentração.</p>'; return; }
    const imc=p/Math.pow(a/100,2);
    const pid=(v.sexo==='m'?50:45.5)+2.3*((a/2.54)-60);
    const pideal=Math.max(pid,30), paj=pideal+0.4*(p-pideal);
    let modo=v.modo; if(modo==='auto') modo = imc>=30 ? 'aj' : 'real';
    const pu = modo==='real'?p : modo==='ideal'?pideal : paj;
    const mg=pu*d, ml=mg/c, iv=v.via.startsWith('iv');
    const nomeModo={real:'peso real',ideal:'peso ideal',aj:'peso ajustado'}[modo];
    const al=[]; if(d>1) al.push('Dose acima de 1,0 mg/kg: fora da faixa habitual em depressão.'); if(d<0.5&&v.via==='iv-r') al.push('Doses abaixo de 0,5 mg/kg de cetamina racêmica são menos eficazes.'); if(imc>=30&&modo==='real') al.push('IMC de 30 ou mais: o peso real aumenta a dose e os efeitos hemodinâmicos; considerar peso ajustado.');
    out.innerHTML=`<dl>
      <div><dt>Dose total</dt><dd class="big">${f1(mg)} mg</dd></div>
      <div><dt>Volume da ampola (${f1(c,0)} mg/mL)</dt><dd class="big">${f1(ml,2)} mL</dd></div>
      ${iv&&vol>0&&t>0?`<div><dt>Taxa da bomba (${f1(vol,0)} mL em ${f1(t,0)} min)</dt><dd class="big">${f1(vol/(t/60),0)} mL/h</dd></div>`:''}
      <div><dt>Peso usado</dt><dd>${f1(pu)} kg (${nomeModo})</dd></div>
      <div><dt>IMC</dt><dd>${f1(imc)} kg/m²</dd></div>
      <div><dt>Peso ideal e ajustado</dt><dd>${f1(pideal)} e ${f1(paj)} kg</dd></div>
     </dl><p class="small" style="margin:.6em 0 0">${esc(VIAS[v.via][2])}.${iv?` Diluir a dose em soro fisiológico até ${f1(vol,0)} mL.`:''} Peso ideal pela fórmula de Devine; peso ajustado = ideal + 0,4 × (real − ideal).</p>${al.map(x=>`<p class="small" style="color:var(--g-ci);margin:.3em 0 0"><b>${esc(x)}</b></p>`).join('')}`;
  });
  $n(box,'[data-print]').onclick=()=>ivPrint('Cetamina: dose e checklist da sessão', `<div style="font-size:10.5pt">${out.innerHTML}</div>${chkPrint(box)}`);
};

/* ===== Escetamina intranasal: esquema por fase ===== */
IV_TOOLS['escetamina-esquema'] = (el) => {
  const box = caixa(el,'Esquema de escetamina intranasal','Gera as datas de cada fase conforme a bula brasileira e o roteiro da sessão.',
   `<div class="iv-t-g">
     ${campo('Indicação', sel('ind',[['drt','Depressão resistente'],['si','Depressão com ideação ou comportamento suicida agudo']],'drt'))}
     ${campo('Idade (anos)', inN('idade',40,'min="18" max="100"'))}
     ${campo('Primeira sessão', `<input type="date" name="ini" value="${hoje()}">`)}
     ${campo('Dias da semana na indução', sel('dias',[['1,4','Segunda e quinta'],['2,5','Terça e sexta'],['1,3','Segunda e quarta'],['3,5','Quarta e sexta']],'1,4'))}
     ${campo('Dose após o dia 1', sel('dose',[['56','56 mg (2 dispositivos)'],['84','84 mg (3 dispositivos)']],'84'))}
    </div><div data-out></div>
    <details><summary><b>Roteiro de cada sessão</b></summary>${chk(['#Antes','Sem alimentos há 2 horas e sem líquidos há 30 minutos','Sem descongestionante ou corticoide nasal na última hora','Pressão medida: abaixo de 140/90 mmHg (150/90 mmHg a partir de 65 anos)','Acompanhante ou transporte confirmado','#Aplicação','Paciente reclinado a 45 graus; assoar o nariz apenas antes do primeiro dispositivo','Dispositivo 1 (28 mg): um jato em cada narina','Aguardar 5 minutos; dispositivo 2','Aguardar 5 minutos; dispositivo 3, se a dose for 84 mg','#Depois','Pressão aos 40 minutos e depois, até a queda','Observar dissociação, sedação e náusea','Observação de pelo menos 2 horas, até estabilidade clínica','Não dirigir nem operar máquinas até o dia seguinte, após uma noite de sono'])}</details>
    <div class="iv-t-a"><button class="btn" data-print>Imprimir esquema</button></div>`);
  const out=$n(box,'[data-out]');
  liga(box,()=>{
    const v=vals(box), ini=pd(v.ini), dias=v.dias.split(',').map(Number), idade=num(v.idade);
    const sess=[]; let d=new Date(ini), guard=0;
    while(sess.length<8 && guard++<80){ if(sess.length===0 || dias.includes(d.getDay())) sess.push(new Date(d)); d=add(d,1); }
    const fimInd=sess[7], s5=add(sess[0],28);
    const dose=v.dose;
    let linhas;
    if(v.ind==='si') linhas=[['Semanas 1 a 4','2 vezes por semana','84 mg (reduzir para 56 mg se não tolerar)',`${fd(sess[0])} a ${fd(fimInd)}`],['Depois de 4 semanas','Reavaliar','A bula não estabelece continuidade nessa indicação; decidir conforme resposta, mantendo o antidepressivo oral','A partir de '+fd(s5)]];
    else linhas=[['Indução, semanas 1 a 4','2 vezes por semana',`Dia 1: 56 mg. Depois: ${dose} mg`,`${fd(sess[0])} a ${fd(fimInd)}`],['Manutenção, semanas 5 a 8','1 vez por semana',`${dose} mg (56 ou 84 mg)`,`${fd(s5)} a ${fd(add(s5,27))}`],['Manutenção, semana 9 em diante','A cada 2 semanas ou semanal','56 ou 84 mg; usar a menor frequência que mantém a resposta','A partir de '+fd(add(s5,28))]];
    out.innerHTML=`<table class="iv-cal"><thead><tr><th>Fase</th><th>Frequência</th><th>Dose</th><th>Período</th></tr></thead><tbody>${linhas.map(l=>`<tr>${l.map((c,i)=>`<td${i===0?' class="s"':''} style="text-align:left">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
     <p class="small"><b>Sessões da indução:</b> ${sess.map(fd).join(' · ')}</p>
     <p class="small">Avaliar a resposta ao fim da indução (${fd(fimInd)}): sem benefício, interromper. Sempre associada a antidepressivo oral.</p>
     ${idade>=65?`<p class="small" style="color:var(--g-ci)"><b>65 anos ou mais:</b> a bula brasileira não recomenda o uso nessa faixa etária, por dados insuficientes de eficácia. Se a decisão for tratar, registrar a justificativa, começar por 28 mg quando disponível ou pela menor dose, e aceitar pressão prévia de até 150/90 mmHg.</p>`:''}`;
  });
  $n(box,'[data-print]').onclick=()=>ivPrint('Escetamina intranasal: esquema e roteiro da sessão', out.innerHTML.replace('class="iv-cal"','style="width:100%;border-collapse:collapse;font-size:9.5pt" border="1" cellpadding="4"')+chkPrint(box));
};

/* ===== Calendários de sessões (ECT e EMT) ===== */
function calendario(el, cfg){
  const box = caixa(el, cfg.titulo, cfg.sub,
   `<div class="iv-t-g">
     ${campo('Esquema', sel('esq',cfg.esquemas.map(e=>[e.id,e.nome]),cfg.esquemas[0].id))}
     ${campo('Primeira sessão', `<input type="date" name="ini" value="${hoje()}">`)}
     ${campo('Número de sessões da fase aguda', inN('n',cfg.esquemas[0].n,'min="1" max="60"'))}
     ${campo('Continuação', sel('cont',cfg.continuacoes.map(c=>[c.id,c.nome]),cfg.continuacoes[0].id))}
    </div><div data-out></div>
    <div class="iv-t-a"><button class="btn" data-print>Imprimir calendário</button></div>`);
  const out=$n(box,'[data-out]'); let ult=cfg.esquemas[0].id;
  liga(box,()=>{
    const v=vals(box); const e=cfg.esquemas.find(x=>x.id===v.esq);
    if(v.esq!==ult){ ult=v.esq; box.querySelector('[name=n]').value=e.n; v.n=e.n; }
    const n=Math.max(1,Math.min(60,parseInt(v.n)||e.n)); const ini=pd(v.ini);
    const linhas=[]; let d=new Date(ini), k=0, guard=0;
    for(let i=0;i<7&&!e.dias.includes(d.getDay());i++) d=add(d,1);   // começa no primeiro dia válido do esquema
    if(e.porDia>1){ // esquemas acelerados: várias sessões por dia
      while(k<n && guard++<200){ if(e.dias.includes(d.getDay())){ const q=Math.min(e.porDia,n-k); linhas.push({d:new Date(d),rot:`Sessões ${k+1} a ${k+q}`,k:k+q,fase:'Aguda'}); k+=q; } d=add(d,1); }
    } else {
      while(k<n && guard++<400){ if(e.dias.includes(d.getDay())){ k++; linhas.push({d:new Date(d),rot:`Sessão ${k}`,k,fase:'Aguda'}); } d=add(d,1); }
    }
    const ultima=linhas[linhas.length-1].d; const c=cfg.continuacoes.find(x=>x.id===v.cont); let dc=new Date(ultima), kc=0;
    (c.passos||[]).forEach(p=>{ for(let i=0;i<p.vezes;i++){ dc=add(dc,p.intervalo); kc++; linhas.push({d:new Date(dc),rot:`${c.rotulo||'Continuação'} ${kc}`,fase:p.fase,cont:true}); } });
    const marca = l => l.cont ? (cfg.marcaCont||'') : cfg.marcas.filter(m=>m.quando(l.k,n,e)).map(m=>m.txt).join(' · ');
    // agrupar por semana
    let html='<table class="iv-cal"><thead><tr><th>Data</th><th>Sessão</th><th>Fase</th><th>Avaliações previstas</th><th>Feita</th></tr></thead><tbody>';
    linhas.forEach(l=>{ html+=`<tr><td class="${l.cont?'r':'s'}">${fd(l.d)}</td><td>${esc(l.rot)}</td><td>${esc(l.fase)}</td><td style="text-align:left">${esc(marca(l))}</td><td class="x">☐</td></tr>`; });
    html+='</tbody></table>';
    out.innerHTML=`${html}<p class="small">Fase aguda de ${fdl(linhas[0].d)} a ${fdl(ultima)}. ${esc(e.nota||'')} ${esc(c.nota||'')}</p>`;
  });
  $n(box,'[data-print]').onclick=()=>ivPrint(cfg.titulo, `<p style="font-size:10pt">Paciente: ______________________________________ &nbsp; Prontuário: ______________</p>`+out.innerHTML.replace('class="iv-cal"','style="width:100%;border-collapse:collapse;font-size:9.5pt" border="1" cellpadding="4"'));
}
IV_TOOLS['calendario-ect'] = el => calendario(el,{
  titulo:'Calendário do curso de ECT', sub:'Datas da fase aguda e da continuação, com os pontos de reavaliação. O número de sessões é uma previsão: o curso termina na remissão ou quando a melhora estaciona.',
  esquemas:[{id:'3x',nome:'3 por semana (segunda, quarta, sexta)',dias:[1,3,5],n:12,nota:'Reavaliar a indicação a cada 6 sessões.'},{id:'2x',nome:'2 por semana (terça e quinta)',dias:[2,4],n:12,nota:'Duas sessões por semana têm eficácia final semelhante, com resposta um pouco mais lenta e menos efeito cognitivo.'},{id:'2xb',nome:'2 por semana (segunda e quinta)',dias:[1,4],n:12,nota:'Reavaliar a indicação a cada 6 sessões.'}],
  continuacoes:[{id:'pad',nome:'Redução gradual: semanal, quinzenal, mensal',rotulo:'Continuação',passos:[{vezes:4,intervalo:7,fase:'Semanal'},{vezes:4,intervalo:14,fase:'Quinzenal'},{vezes:3,intervalo:28,fase:'Mensal'}],nota:'Continuação: 4 semanais, 4 quinzenais e mensais até completar 6 meses; ajustar aos sinais de recaída.'},{id:'curta',nome:'Redução curta: 4 semanais',rotulo:'Continuação',passos:[{vezes:4,intervalo:7,fase:'Semanal'}],nota:'Seguir com farmacoterapia de continuação.'},{id:'nao',nome:'Sem ECT de continuação (apenas fármacos)',passos:[],nota:'Iniciar a farmacoterapia de continuação antes do fim do curso.'}],
  marcas:[{quando:k=>k===1,txt:'Titulação do limiar'},{quando:k=>k%3===0,txt:'Escala de sintomas'},{quando:k=>k%6===0,txt:'Cognição (orientação, memória); decisão de continuar'},{quando:(k,n)=>k===n,txt:'Avaliação de remissão; plano de continuação'}],
  marcaCont:'Escala de sintomas; sinais de recaída; cognição a cada 3 sessões'
});
IV_TOOLS['calendario-emt'] = el => calendario(el,{
  titulo:'Calendário do curso de EMT', sub:'Datas das sessões em dias úteis, com as reavaliações de limiar motor e de escala. Feriados não são descontados.',
  esquemas:[{id:'conv30',nome:'Convencional: 1 sessão por dia útil, 30 sessões',dias:[1,2,3,4,5],n:30,nota:'EMTr de 10 Hz, 1 Hz ou iTBS diária.'},{id:'conv20',nome:'Convencional: 1 sessão por dia útil, 20 sessões',dias:[1,2,3,4,5],n:20,nota:'Reavaliar na sessão 20; estender até 30 a 36 se houver resposta parcial.'},{id:'3x',nome:'3 sessões por semana, 30 sessões',dias:[1,3,5],n:30,nota:'Opção quando a frequência diária é inviável; resposta mais lenta.'},{id:'ac10',nome:'Acelerado: 10 sessões por dia, 5 dias',dias:[1,2,3,4,5],n:50,porDia:10,nota:'iTBS acelerada com intervalo de 50 minutos entre as sessões; protocolo emergente.'},{id:'ac2',nome:'Duas sessões por dia útil, 30 sessões',dias:[1,2,3,4,5],n:30,porDia:2,nota:'Intervalo mínimo de 50 a 60 minutos entre as sessões.'}],
  continuacoes:[{id:'red',nome:'Redução gradual em 3 semanas (3, 2 e 1 por semana)',rotulo:'Redução',passos:[{vezes:1,intervalo:3,fase:'3 por semana'},{vezes:2,intervalo:2,fase:'3 por semana'},{vezes:1,intervalo:3,fase:'2 por semana'},{vezes:1,intervalo:3,fase:'2 por semana'},{vezes:1,intervalo:4,fase:'1 por semana'}],nota:'Redução usada nos ensaios pivotais.'},{id:'man',nome:'Manutenção: quinzenal por 2 meses e mensal por 4 meses',rotulo:'Manutenção',passos:[{vezes:4,intervalo:14,fase:'Quinzenal'},{vezes:4,intervalo:28,fase:'Mensal'}],nota:'Esquemas de manutenção variam; evidência limitada.'},{id:'nao',nome:'Sem sessões após a fase aguda',passos:[],nota:'Reintroduzir se houver recaída.'}],
  marcas:[{quando:k=>k===1,txt:'Limiar motor e localização do alvo'},{quando:(k,n,e)=>k>1&&((e.porDia>1)?false:(k-1)%5===0),txt:'Escala de sintomas'},{quando:(k,n,e)=>k>1&&((e.porDia>1)?false:(k-1)%10===0),txt:'Novo limiar motor'},{quando:(k,n,e)=>!(e.porDia>1)&&k===20&&n>20,txt:'Decisão formal: continuar, modificar ou encerrar'},{quando:(k,n,e)=>e.porDia>1,txt:'Escala de sintomas ao fim do dia; tolerância'},{quando:(k,n)=>k===n,txt:'Avaliação final de resposta'}],
  marcaCont:'Escala de sintomas'
});

/* ===== ECT: checklist pré-procedimento ===== */
IV_TOOLS['ect-checklist'] = (el) => {
  const box = caixa(el,'Checklist pré-ECT','Marque os itens conferidos. Nada é gravado: a lista serve para a conferência do momento e para impressão.',
   `${chk(['#Indicação e consentimento','Indicação e diagnóstico registrados em prontuário','Consentimento livre e esclarecido assinado pelo paciente ou responsável legal','Capacidade de consentir avaliada; conduta definida se ausente','Escalas basais aplicadas (sintomas e cognição)','#Avaliação clínica','Avaliação pré-anestésica concluída','História cardiovascular, pulmonar e neurológica revista','!Sem lesão expansiva com hipertensão intracraniana, infarto ou AVC recente, aneurisma instável ou feocromocitoma não avaliados','Dentes soltos, próteses e via aérea examinados','Marca-passo ou desfibrilador: conduta definida com a cardiologia','Gestação: teste realizado ou obstetra informado','#Exames','ECG','Hemograma, eletrólitos, função renal e glicemia','Neuroimagem, se houver sinal neurológico ou primeira apresentação tardia','Radiografia de coluna ou tórax, se indicada','#Medicações','Benzodiazepínicos reduzidos; dose da véspera omitida','Anticonvulsivantes reduzidos ou dose da véspera omitida (manter se epilepsia)','Lítio: dose da véspera omitida ou nível baixo','Teofilina suspensa','Anti-hipertensivos e medicação cardíaca mantidos com pouca água','Hipoglicemiantes ajustados para o jejum','#No dia','Jejum: 8 horas para sólidos, 2 horas para líquidos claros','Bexiga esvaziada; próteses, lentes e adornos retirados','Cabelo limpo e seco, sem cremes','Sinais vitais e glicemia capilar, se diabético','Identificação e lateralidade dos eletrodos conferidas','Acompanhante para a alta (ambulatorial)'])}
    <div class="iv-t-out" data-out></div>
    <div class="iv-t-a"><button class="btn" data-print>Imprimir checklist</button><button class="btn" data-clear>Limpar</button></div>`);
  const out=$n(box,'[data-out]');
  liga(box,()=>{ const t=box.querySelectorAll('.iv-chk input'); const f=[...t].filter(x=>x.checked).length; out.innerHTML=`<b>${f} de ${t.length}</b> itens conferidos${f===t.length?'. Checklist completo.':'.'}`; });
  $n(box,'[data-clear]').onclick=()=>{ box.querySelectorAll('.iv-chk input').forEach(x=>x.checked=false); box.dispatchEvent(new Event('change')); };
  $n(box,'[data-print]').onclick=()=>ivPrint('Checklist pré-ECT', `<p style="font-size:10pt">Paciente: ______________________________________ &nbsp; Data: ____/____/______</p>`+chkPrint(box)+`<p style="font-size:10pt;margin-top:14pt">Conferido por: ______________________________________</p>`);
};

/* ===== ECT: carga e dose a partir do limiar ===== */
IV_TOOLS['ect-carga'] = (el) => {
  const box = caixa(el,'Carga do estímulo e dose de tratamento','Calcula a carga a partir dos parâmetros do aparelho e a dose a partir do limiar titulado ou, na falta de titulação, da idade.',
   `<h4 style="margin:.4em 0 0">Carga a partir dos parâmetros</h4>
    <div class="iv-t-g">
     ${campo('Corrente (mA)', inN('i',900,'min="500" max="900" step="50"'))}
     ${campo('Largura do pulso (ms)', inN('w',0.5,'min="0.25" max="2" step="0.05"'))}
     ${campo('Frequência (Hz)', inN('f',40,'min="10" max="140" step="5"'))}
     ${campo('Duração do trem (s)', inN('t',4,'min="0.5" max="8" step="0.5"'))}
     ${campo('Carga máxima do aparelho (mC)', inN('max',504,'min="100" max="1200"'))}
    </div><div class="iv-t-out" data-o1></div>
    <h4 style="margin:.8em 0 0">Dose de tratamento</h4>
    <div class="iv-t-g">
     ${campo('Posição dos eletrodos', sel('pos',[['rul','Unilateral direita'],['bt','Bitemporal'],['bf','Bifrontal']],'rul'))}
     ${campo('Limiar titulado (mC)', inN('lim',50,'min="5" max="600"'))}
     ${campo('Múltiplo do limiar', inN('mult',6,'min="1" max="12" step="0.5"'))}
     ${campo('Idade (anos), para o método sem titulação', inN('idade',60,'min="18" max="100"'))}
    </div><div class="iv-t-out" data-o2></div>`);
  const o1=$n(box,'[data-o1]'), o2=$n(box,'[data-o2]'); let up='rul';
  liga(box,()=>{
    const v=vals(box);
    if(v.pos!==up){ up=v.pos; const m=v.pos==='rul'?6:1.5; box.querySelector('[name=mult]').value=m; v.mult=m; }
    const I=num(v.i), w=num(v.w), f=num(v.f), t=num(v.t), mx=num(v.max);
    const q=I*w*2*f*t/1000;
    o1.innerHTML = isFinite(q) ? `<dl><div><dt>Carga</dt><dd class="big">${f1(q,0)} mC</dd></div><div><dt>Fração da carga máxima</dt><dd>${mx>0?f1(100*q/mx,0)+'%':'·'}</dd></div><div><dt>Número de pulsos</dt><dd>${f1(2*f*t,0)}</dd></div></dl><p class="small" style="margin:.5em 0 0">Carga (mC) = corrente (mA) × largura (ms) × 2 × frequência (Hz) × duração (s) ÷ 1.000.${w<0.5&&v.pos!=='rul'?' <b style="color:var(--g-ci)">Pulso ultrabreve perde eficácia em posições bilaterais.</b>':''}</p>` : '<p>Preencha os parâmetros.</p>';
    const lim=num(v.lim), mult=num(v.mult), id=num(v.idade);
    const alvo=lim*mult; const faixa = v.pos==='rul' ? [5,8] : [1.5,2.5];
    const pctIdade = v.pos==='rul' ? id : id/2; const mcIdade = mx>0 ? mx*pctIdade/100 : NaN;
    const al=[]; if(mx>0&&alvo>mx) al.push(`A dose calculada excede a carga máxima do aparelho (${f1(mx,0)} mC): usar o máximo e rever fatores que elevam o limiar (benzodiazepínicos, anticonvulsivantes, propofol, desidratação, hiperventilação insuficiente) ou a posição dos eletrodos.`);
    if(mult<faixa[0]||mult>faixa[1]) al.push(`Múltiplo fora da faixa habitual para essa posição (${String(faixa[0]).replace('.',',')} a ${String(faixa[1]).replace('.',',')} vezes o limiar).`);
    o2.innerHTML=`<dl><div><dt>Dose pelo limiar titulado</dt><dd class="big">${f1(alvo,0)} mC</dd></div><div><dt>Em relação ao máximo</dt><dd>${mx>0?f1(100*alvo/mx,0)+'%':'·'}</dd></div><div><dt>Sem titulação: método da ${v.pos==='rul'?'idade':'meia-idade'}</dt><dd>${f1(pctIdade,0)}% (${f1(mcIdade,0)} mC)</dd></div></dl>
     <p class="small" style="margin:.5em 0 0">Unilateral direita: 6 vezes o limiar (5 a 8). Bitemporal e bifrontal: 1,5 a 2 vezes. O método da idade (percentual da carga máxima igual à idade na unilateral, e à metade da idade nas bilaterais) é alternativa quando a titulação não é possível; tende a exceder a dose necessária em parte dos pacientes. O limiar sobe ao longo do curso: se a crise encurtar ou perder qualidade, aumentar a carga em 25% a 50%.</p>${al.map(x=>`<p class="small" style="color:var(--g-ci);margin:.3em 0 0"><b>${esc(x)}</b></p>`).join('')}`;
  });
};

/* ===== EMT: localização de F3 (Beam) e intensidade ===== */
IV_TOOLS['emt-f3'] = (el) => {
  const box = caixa(el,'Localização de F3 e intensidade de tratamento','Estimativa de F3 a partir de três medidas da cabeça, por aproximação geométrica do método Beam F3, e conversão do limiar motor em intensidade.',
   `<h4 style="margin:.4em 0 0">F3 pelas medidas da cabeça</h4>
    <div class="iv-t-g">
     ${campo('Násio ao ínio (cm)', inN('ni',36,'min="28" max="44" step="0.5"'))}
     ${campo('Trago a trago, pelo vértice (cm)', inN('tt',36,'min="28" max="44" step="0.5"'))}
     ${campo('Circunferência (cm)', inN('c',56,'min="48" max="66" step="0.5"'))}
    </div><div class="iv-t-out" data-o1></div>
    <h4 style="margin:.8em 0 0">Intensidade</h4>
    <div class="iv-t-g">
     ${campo('Limiar motor de repouso (% da saída)', inN('lm',50,'min="20" max="100"'))}
     ${campo('Intensidade do protocolo', sel('p',[['120','120% (10 Hz e iTBS convencionais)'],['110','110%'],['100','100% (1 Hz na área motora suplementar)'],['90','90% (iTBS acelerada, com correção de profundidade)'],['80','80% do limiar ativo (iTBS, protocolos antigos)']],'120'))}
    </div><div class="iv-t-out" data-o2></div>`);
  const o1=$n(box,'[data-o1]'), o2=$n(box,'[data-o2]');
  liga(box,()=>{
    const v=vals(box), ni=num(v.ni), tt=num(v.tt), c=num(v.c);
    if(ni>0&&tt>0&&c>0){
      const a=0.4*ni, b=0.4*tt, th=54*Math.PI/180;       // raios do vértice até a circunferência (anterior e lateral); F7 a 15% da circunferência
      const r=a*b/Math.sqrt(Math.pow(b*Math.cos(th),2)+Math.pow(a*Math.sin(th),2));
      const f7x=r*Math.sin(th), f7y=r*Math.cos(th), fzy=0.2*ni;
      const x=f7x/2, y=(fzy+f7y)/2;                       // F3 = ponto médio entre Fz e F7
      const Y=Math.sqrt(x*x+y*y), phi=Math.atan2(x,y)*180/Math.PI, X=c*phi/360;
      o1.innerHTML=`<dl><div><dt>X: ao longo da circunferência, a partir da linha média anterior, para a esquerda</dt><dd class="big">${f1(X)} cm</dd></div><div><dt>Y: do vértice em direção ao ponto X</dt><dd class="big">${f1(Y)} cm</dd></div><div><dt>Vértice (Cz)</dt><dd>${f1(ni/2)} cm do násio; ${f1(tt/2)} cm de cada trago</dd></div></dl>
       <p class="small" style="margin:.5em 0 0"><b>Como marcar:</b> 1) marque o vértice no cruzamento das metades das medidas násio-ínio e trago-trago; 2) com a fita na circunferência (passando por Fpz e Oz), marque o ponto X à esquerda da linha média anterior; 3) estique a fita do vértice até o ponto X e marque F3 a Y centímetros do vértice. Para F4, espelhe à direita.</p>
       <p class="small" style="margin:.3em 0 0">Aproximação geométrica do método de Beam et al. (2009), cujo resultado pode diferir um pouco do programa original. Não substitui a neuronavegação quando disponível.</p>`;
    } else o1.innerHTML='<p>Preencha as três medidas.</p>';
    const lm=num(v.lm), p=num(v.p), it=lm*p/100;
    o2.innerHTML = lm>0 ? `<dl><div><dt>Intensidade de tratamento</dt><dd class="big">${f1(it,0)}% da saída</dd></div><div><dt>Subida gradual sugerida na primeira sessão</dt><dd>${f1(lm*0.8,0)}% → ${f1(lm,0)}% → ${f1(Math.min(it,100),0)}%</dd></div></dl>${it>100?`<p class="small" style="color:var(--g-ci);margin:.4em 0 0"><b>Acima da saída máxima do aparelho.</b> Tratar na maior intensidade tolerada e registrar o percentual do limiar efetivamente atingido.</p>`:''}<p class="small" style="margin:.4em 0 0">Refazer o limiar a cada 1 a 2 semanas e a cada mudança de fármacos que alteram a excitabilidade (benzodiazepínicos, anticonvulsivantes, estimulantes).</p>` : '<p>Informe o limiar motor.</p>';
  });
};

/* ===== tDCS: densidade de corrente e carga ===== */
IV_TOOLS['tdcs-densidade'] = (el) => {
  const box = caixa(el,'Densidade de corrente e carga da sessão','Confere a dose elétrica de uma montagem em relação à faixa com segurança documentada.',
   `<div class="iv-t-g">
     ${campo('Corrente (mA)', inN('i',2,'min="0.5" max="4" step="0.5"'))}
     ${campo('Lado do eletrodo (cm)', inN('a',5,'min="1" max="10" step="0.5"'))}
     ${campo('Outro lado (cm)', inN('b',7,'min="1" max="10" step="0.5"'))}
     ${campo('Duração (min)', inN('t',30,'min="5" max="60"'))}
    </div><div class="iv-t-out" data-out></div>`);
  const out=$n(box,'[data-out]');
  liga(box,()=>{
    const v=vals(box), i=num(v.i), ar=num(v.a)*num(v.b), t=num(v.t);
    if(!(i>0&&ar>0&&t>0)){ out.innerHTML='<p>Preencha os campos.</p>'; return; }
    const dens=i/ar, q=i*t*60/1000, dq=q/ar;
    const al=[]; if(i>4) al.push('Corrente acima de 4 mA.'); if(t>40) al.push('Duração acima de 40 minutos.'); if(q>7.2) al.push('Carga acima de 7,2 C.');
    out.innerHTML=`<dl><div><dt>Área do eletrodo</dt><dd>${f1(ar,0)} cm²</dd></div><div><dt>Densidade de corrente</dt><dd class="big">${f1(dens,3)} mA/cm²</dd></div><div><dt>Carga total</dt><dd class="big">${f1(q,2)} C</dd></div><div><dt>Densidade de carga</dt><dd>${f1(dq*1000,0)} mC/cm²</dd></div></dl>
     <p class="small" style="margin:.5em 0 0">Protocolos habituais na depressão: 2 mA em eletrodos de 25 a 35 cm² (0,057 a 0,08 mA/cm²) por 30 minutos (3,6 C). A revisão de segurança de Bikson et al. (2016) não encontrou lesão em humanos com até 4 mA, 40 minutos e 7,2 C por sessão.</p>${al.length?`<p class="small" style="color:var(--g-ci);margin:.3em 0 0"><b>${esc(al.join(' '))} Fora da faixa com segurança documentada em humanos.</b></p>`:''}${dens>0.1?`<p class="small" style="margin:.3em 0 0">Densidade acima da habitual: maior risco de ardor e de lesão de pele; conferir a umidade da esponja e o contato.</p>`:''}`;
  });
};

/* ===== Fototerapia: horário pelo cronotipo ===== */
IV_TOOLS['foto-horario'] = (el) => {
  // início recomendado da luz conforme a pontuação do MEQ (Terman e Terman, 2005)
  const MEQ=[[16,18,'08:45'],[19,22,'08:30'],[23,26,'08:15'],[27,30,'08:00'],[31,34,'07:45'],[35,38,'07:30'],[39,41,'07:15'],[42,45,'07:00'],[46,49,'06:45'],[50,53,'06:30'],[54,57,'06:15'],[58,61,'06:00'],[62,65,'05:45'],[66,68,'05:30'],[69,72,'05:15'],[73,76,'05:00'],[77,80,'04:45'],[81,84,'04:30'],[85,86,'04:15']];
  const box = caixa(el,'Horário da fototerapia pelo cronotipo','Estima o melhor horário de início da luz a partir da pontuação do questionário de matutinidade e vespertinidade (MEQ) ou dos horários de sono em dias livres.',
   `<div class="iv-t-g">
     ${campo('Quadro', sel('q',[['uni','Depressão unipolar ou sazonal'],['bip','Depressão bipolar (com estabilizador)'],['fase','Atraso de fase do sono']],'uni'))}
     ${campo('Pontuação do MEQ (16 a 86), se disponível', inN('meq','','min="16" max="86" placeholder="opcional"'))}
     ${campo('Dias livres: hora de dormir', `<input type="time" name="dorm" value="00:00">`)}
     ${campo('Dias livres: hora de acordar', `<input type="time" name="acor" value="08:00">`)}
     ${campo('Hora em que precisa acordar nos dias úteis', `<input type="time" name="util" value="07:00">`)}
    </div><div class="iv-t-out" data-out></div>
    <div class="iv-t-a"><button class="btn" data-print>Imprimir plano</button></div>`);
  const out=$n(box,'[data-out]');
  liga(box,()=>{
    const v=vals(box), meq=num(v.meq), d=tmin(v.dorm), a=tmin(v.acor), u=tmin(v.util);
    if(v.q==='bip'){
      out.innerHTML=`<dl><div><dt>Horário</dt><dd class="big">12:00 a 14:30</dd></div><div><dt>Dose inicial</dt><dd>15 minutos, 7.000 a 10.000 lux</dd></div><div><dt>Aumento</dt><dd>15 minutos por semana, até 45 a 60 minutos</dd></div></dl><p class="small" style="margin:.5em 0 0">Na depressão bipolar, a luz ao meio-dia reduz o risco de virada. Estabilizador em uso é condição. Se a resposta for parcial após 4 a 6 semanas, antecipar para a manhã com vigilância. Suspender ou reduzir se houver menos necessidade de sono, aceleração ou irritabilidade.</p>`; return;
    }
    let alvo=NaN, fonte='';
    if(meq>=16&&meq<=86){ const r=MEQ.find(x=>meq>=x[0]&&meq<=x[1]); alvo=tmin(r[2]); fonte=`MEQ de ${meq}: ${meq<=41?'vespertino':meq>=59?'matutino':'intermediário'}`; }
    else if(isFinite(d)&&isFinite(a)){ let dur=a-d; if(dur<=0) dur+=1440; const meio=d+dur/2; alvo=meio+150; fonte=`ponto médio do sono em dias livres às ${hm(meio)}`; }
    if(!isFinite(alvo)){ out.innerHTML='<p>Informe a pontuação do MEQ ou os horários de sono.</p>'; return; }
    alvo=((alvo%1440)+1440)%1440;
    const acordaHab = isFinite(a)?a:alvo; let passos='';
    // se o horário ideal é mais cedo do que o despertar atual: começar ao acordar e adiantar
    if(isFinite(a) && alvo < a-10){
      const etapas=[]; let h=a; let dia=1; while(h>alvo+1 && etapas.length<10){ etapas.push([dia,h]); h-=30; dia+=3; } etapas.push([dia,alvo]);
      passos=`<p class="small" style="margin:.5em 0 0"><b>Aproximação gradual:</b> o horário ideal é mais cedo que o despertar atual. Começar ao acordar e adiantar 30 minutos a cada 3 dias, levantando no horário da luz:</p><table class="iv-cal"><thead><tr><th>A partir do dia</th><th>Acordar e iniciar a luz</th></tr></thead><tbody>${etapas.map(e=>`<tr><td>${e[0]}</td><td class="s">${hm(e[1])}</td></tr>`).join('')}</tbody></table>`;
    }
    const mel = v.q==='fase' ? `<p class="small" style="margin:.4em 0 0"><b>Atraso de fase:</b> associar melatonina 0,5 a 3 mg cerca de 5 horas antes do horário atual de adormecer (por volta das ${isFinite(d)?hm(d-300):'19:00'}), adiantando junto com a luz; pouca luz e sem telas na última hora antes de dormir. Meta: acordar às ${isFinite(u)?hm(u):'horário desejado'}.</p>` : '';
    out.innerHTML=`<dl><div><dt>Início recomendado da luz</dt><dd class="big">${hm(alvo)}</dd></div><div><dt>Dose</dt><dd>10.000 lux por 30 minutos</dd></div><div><dt>Base do cálculo</dt><dd style="font-family:inherit;font-weight:400">${esc(fonte)}</dd></div></dl>${passos}${mel}
     <p class="small" style="margin:.5em 0 0">Tabela do MEQ de Terman e Terman (2005): a luz é mais eficaz cerca de 8,5 horas após o início da secreção de melatonina. Sem o MEQ, usa-se a regra de 2,5 horas após o ponto médio do sono. Manter o mesmo horário todos os dias. Se surgir despertar precoce ou agitação, atrasar a sessão em 30 minutos ou reduzir o tempo.</p>`;
  });
  $n(box,'[data-print]').onclick=()=>ivPrint('Fototerapia: plano de horário', `<p style="font-size:10pt">Paciente: ______________________________________</p><div style="font-size:10.5pt">${out.innerHTML.replace(/class="iv-cal"/g,'style="border-collapse:collapse;font-size:9.5pt" border="1" cellpadding="4"')}</div>`);
};
})();



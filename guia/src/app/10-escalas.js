/* ---------- ESCALAS (aplicação Psicometria Clínica incorporada) ---------- */
const ESC_NOMES={phq9:'PHQ-9',hamd17:'HAM-D 17',madrs:'MADRS',epds:'EPDS',gds15:'GDS-15',mdq:'MDQ',hcl32:'HCL-32',ymrs:'YMRS',gad7:'GAD-7',hama:'HAM-A',lsas:'LSAS',ybocs:'Y-BOCS',pcl5:'PCL-5',mchat:'M-CHAT-R',aq50:'AQ-50',asrs:'ASRS',snapiv:'SNAP-IV',sdq:'SDQ',bprs:'BPRS',panss:'PANSS',cdss:'Calgary (CDSS)',bfcrs:'Bush-Francis',audit:'AUDIT',cage:'CAGE',ciwaar:'CIWA-Ar',cows:'COWS',dast10:'DAST-10',ftnd:'Fagerström',meem:'MEEM',moca:'MoCA',tdr:'Desenho do relógio',fab:'FAB',cam:'CAM',cdr:'CDR',pfeffer:'Pfeffer',katz:'Katz',lawton:'Lawton',whodas:'WHODAS 2.0',gaf:'GAF',zarit:'Zarit',eat26:'EAT-26',isi:'ISI',cgi:'CGI',aims:'AIMS',sas:'Simpson-Angus',bars:'Barnes (acatisia)',cssrs:'C-SSRS'};
const ESC_COND={
 'Depressão':['phq9','madrs','hamd17','cssrs','cgi'],'Depressão resistente':['madrs','hamd17','phq9','cgi'],'Depressão psicótica':['hamd17','madrs','bprs'],'Depressão pós-parto':['epds','phq9','cssrs'],'TDPM':['phq9'],
 'Depressão bipolar':['madrs','mdq','hcl32','phq9'],'Mania':['ymrs','cgi','bprs'],'Manutenção bipolar':['ymrs','madrs','mdq','hcl32'],'Suicídio':['cssrs','phq9'],
 'TAG':['gad7','hama'],'Transtorno de pânico':['gad7','hama'],'Fobia social':['lsas','gad7'],'Ansiedade de desempenho':['lsas'],'Transtornos de ansiedade':['gad7','hama','lsas'],'TEPT':['pcl5','cssrs'],'TOC':['ybocs'],'Espectro obsessivo':['ybocs'],
 'Insônia':['isi'],'Esquizofrenia':['bprs','panss','cdss','aims','sas','bars'],'Esquizofrenia resistente':['panss','bprs','cgi'],'Sintomas negativos':['panss','cdss'],'Transtorno esquizoafetivo':['panss','ymrs','cdss'],'Psicose no Parkinson':['bprs','moca'],
 'Agitação':['bprs','cgi'],'Delirium':['cam','meem'],'Catatonia':['bfcrs'],'SNM':['bfcrs'],
 'Irritabilidade no TEA':['mchat','aq50','sdq'],'TDAH':['asrs','snapiv','sdq'],'Tiques e Tourette':['snapiv','ybocs'],
 'Demência de Alzheimer':['meem','moca','tdr','cdr','pfeffer','katz','lawton','zarit'],'Agitação na demência':['cdr','zarit','cam'],'Demência com corpos de Lewy':['moca','meem','fab','cdr'],'Demência vascular':['moca','fab','tdr','cdr'],'Apatia':['fab','cdr'],
 'Alcoolismo':['audit','cage'],'Abstinência alcoólica':['ciwaar'],'Dependência de opioides':['dast10','cows'],'Abstinência de opioides':['cows'],'Tabagismo':['ftnd'],'Cocaína e estimulantes':['dast10'],'Cannabis':['dast10'],'Dependência de benzodiazepínicos':['dast10'],
 'Anorexia nervosa':['eat26'],'Bulimia nervosa':['eat26'],'Compulsão alimentar':['eat26'],
 'EPS e acatisia':['sas','bars','aims'],'Discinesia tardia':['aims'],'Ganho de peso por psicofármacos':['cgi'],
 'Dor crônica':['phq9','gad7','audit','cssrs'],'Dor neuropática':['phq9','gad7'],'Fibromialgia':['phq9','gad7','pcl5'],'Epilepsia':['gad7','cssrs'],'Sintomas vasomotores':['phq9','isi'],'Prurido':['phq9'],'TPB (borderline)':['cssrs']
};
const escLink=id=>`<a class="fchip" href="#escalas-${id}">${esc(ESC_NOMES[id]||id)}</a>`;
function escSecao(g){ const l=arr(ESC_COND[g]).filter(id=>ESC_NOMES[id]); if(!l.length||!(window.ESCALAS_HTML||window.ESCALAS_URL)) return ''; return `<div class="sel esc-chips">${l.map(escLink).join('')}</div><p class="small muted">Abrem na aba Escalas, com aplicação, cálculo do escore, interpretação e folha para imprimir.</p>`; }
let escAlvo=null;
function escFrame(){ return document.getElementById('esc-frame'); }
function escPost(msg){ const f=escFrame(); try{ f&&f.contentWindow&&f.contentWindow.postMessage(Object.assign({origem:'guia'},msg),'*'); }catch(e){} }
function renderEscalasAntigo(id){
  const M=document.getElementById('main'); escAlvo=id||null;
  if(escFrame()){ escPost({tipo:'ir',id:escAlvo}); return; }
  if(!(window.ESCALAS_HTML||window.ESCALAS_URL)){ M.innerHTML='<div class="panel empty">Aplicação de escalas indisponível nesta versão.</div>'; return; }
  const n=Object.keys(ESC_NOMES).length;
  M.innerHTML=`<div class="page-h esc-h"><h1>Escalas</h1><p>${n} instrumentos de rastreio e gravidade, com escore automático, interpretação, alertas de risco e folha para imprimir. As respostas ficam só neste navegador.</p></div>
    <iframe id="esc-frame" class="esc-frame" title="Psicometria Clínica: aplicação de escalas" loading="eager"></iframe>`;
  try{ localStorage.setItem('psicometria:theme',curTheme()); }catch(e){}
  document.querySelector('.esc-h').classList.toggle('esc-h-off',!!escAlvo);
  const f=escFrame(); f.style.height='80vh';
  if(window.ESCALAS_HTML) f.srcdoc=window.ESCALAS_HTML; else f.src=window.ESCALAS_URL;
}
window.addEventListener('message',e=>{
  const d=e.data||{}; if(d.origem!=='psicometria') return; const f=escFrame(); if(!f||e.source!==f.contentWindow) return;
  if(d.tipo==='pronto'){ escPost({tipo:'tema',valor:curTheme()}); if(escAlvo) escPost({tipo:'ir',id:escAlvo}); }
  else if(d.tipo==='altura'){ f.style.height=Math.max(400,d.h+4)+'px'; }
  else if(d.tipo==='topo'){ const top=document.querySelector('.top'); const y=f.getBoundingClientRect().top+window.scrollY-(top?top.getBoundingClientRect().height:0)-8; if(window.scrollY>y) window.scrollTo(0,Math.max(0,y)); }
  else if(d.tipo==='rota'){ escAlvo=d.id||null; { const h1=document.querySelector('.esc-h'); if(h1) h1.classList.toggle('esc-h-off',!!escAlvo); } const h='#escalas'+(d.id?'-'+d.id:''); if(location.hash!==h){ try{ history.replaceState(null,'',h); }catch(err){} } document.title=(d.id&&ESC_NOMES[d.id]?ESC_NOMES[d.id]+' · ':'')+'Escalas · Guia de Psicofármacos'; }
  else if(d.tipo==='aviso-impressao'){ toast('Na versão publicada, a impressão é bloqueada. Abra o arquivo offline (guia-psicofarmacos.html) para imprimir ou salvar em PDF.'); }
});


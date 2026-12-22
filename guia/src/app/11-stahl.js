/* ---------- CAMADA DO GUIA DE PRESCRIÇÃO (Stahl, 6.ª ed., 2017) ---------- */
const ST_TAG='<sup class="st-s" title="Stahl’s Prescriber’s Guide, 6.ª edição (2017)">S</sup>';
const stH=t=>`<h3 class="st-h">${t} ${ST_TAG}</h3>`;
function psFr(t){ const s=String(t||'').trim(), out=[]; let d=0,c=''; for(let i=0;i<s.length;i++){ const ch=s[i]; c+=ch; if(ch==='(')d++; else if(ch===')')d=Math.max(0,d-1); else if(d===0&&(ch==='.'||ch==='!'||ch==='?')&&(i===s.length-1||(s[i+1]===' '&&/[A-ZÀ-Ý"“(0-9]/.test(s[i+2]||'')))){ out.push(c.trim()); c=''; } } if(c.trim()) out.push(c.trim()); return out; }
function psItens(t){ const f=psFr(t); if(f.length!==1) return f; const s=f[0].replace(/\.$/,''), out=[]; let d=0,c=''; for(const ch of s){ if(ch==='(')d++; if(ch===')')d--; if((ch===','||ch===';')&&d===0){ out.push(c.trim()); c=''; } else c+=ch; } if(c.trim()) out.push(c.trim()); if(out.length<3) return f; return out.map(x=>{ x=x.replace(/^e\s+/,''); return x.charAt(0).toUpperCase()+x.slice(1); }); }
function psResumo(r){
  const ul=(l,c)=>l.length?`<ul class="ps-rl ${c||''}">${l.map(x=>`<li>${md(x)}</li>`).join('')}</ul>`:'';
  const q=psFr(r.o_que_e), ini=q.slice(0,2).join(' '), resto=q.slice(2).join(' ');
  const neg=x=>/^(Não |Nao |Evitar|Contraindicad|Pouco útil|Menos indicad|Menos útil)/.test(x);
  const pq=psFr(r.para_quem), sim=pq.filter(x=>!neg(x)), nao=pq.filter(neg);
  return `<div class="ps-r">
    ${q.length?`<div class="ps-r-oq"><h3>O que é</h3><p>${md(ini)}</p>${resto?`<details class="ps-mais"><summary>Ler mais</summary><p>${md(resto)}</p></details>`:''}</div>`:''}
    <div class="ps-r-2">
      ${pq.length?`<div><h3>Para quem</h3>${ul(sim)}${nao.length?`<h4 class="ps-r-nao">Quando não é a melhor escolha</h4>${ul(nao,'nao')}`:''}</div>`:''}
      ${r.como_se_aplica?`<div><h3>Como se aplica</h3>${ul(psFr(r.como_se_aplica))}</div>`:''}
    </div>
    ${r.o_que_entregar?`<div class="ps-r-ent"><h3>O que entregar ao paciente</h3>${ul(psItens(r.o_que_entregar),'cols')}</div>`:''}
  </div>`;
}
const stL=l=>arr(l).length?lista(l):'';
function stAlvos(f){ const s=f.stahl; if(!s||!arr(s.alvos).length) return ''; return `${stH('Sintomas-alvo principais')}<div class="tags st-alvos">${s.alvos.map(a=>`<span class="chip">${esc(a)}</span>`).join('')}</div>`; }
function stPresc(f){ const s=f.stahl; if(!s) return ''; let h='';
  if(s.latencia||arr(s.se_funciona).length||arr(s.se_nao_funciona).length) h+=stH('Resposta ao tratamento')+kv([['Tempo até o efeito',s.latencia],['Se funcionar',s.se_funciona],['Se não funcionar',s.se_nao_funciona],['Melhores associações',arr(s.potencializacao)]]);
  if(arr(s.dicas_dose).length) h+=stH('Dicas de dose')+stL(s.dicas_dose);
  if(s.tabela){ const t=s.tabela; h+=stH(esc(t.titulo))+`<div class="scroll-x"><table class="itable"><thead><tr>${t.colunas.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.linhas.map(r=>`<tr>${r.map((c,i)=>`<td>${i===0?'<b>'+esc(c)+'</b>':md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${t.nota?`<p class="small muted">${md(t.nota)}</p>`:''}`; }
  return h; }
function stAdv(f){ const s=f.stahl; if(!s) return ''; let h='';
  if(arr(s.mecanismo_ea).length) h+=stH('Por que causa efeitos adversos')+stL(s.mecanismo_ea);
  if(s.peso||s.sedacao) h+=kv([['Ganho de peso',s.peso],['Sedação',s.sedacao]]);
  if(arr(s.manejo).length) h+=stH('Manejo detalhado')+stL(s.manejo);
  return h; }
function stInter(f){ const s=f.stahl; if(!s||!arr(s.interacoes).length) return ''; return stH('Interações destacadas')+stL(s.interacoes); }
function stPop(f){ const s=f.stahl; if(!s) return ''; let h='';
  const P=s.pop||{}; const lab=[['renal','Insuficiência renal'],['hepatica','Insuficiência hepática'],['cardiaca','Cardiopatia'],['idosos','Idosos'],['criancas','Crianças e adolescentes'],['gestacao','Gestação'],['lactacao','Lactação']];
  const pp=lab.filter(([k])=>P[k]); if(pp.length) h+=stH('Populações especiais: detalhes')+kv(pp.map(([k,l])=>[l,P[k]]));
  return h; }
function stSusp(f){ const s=f.stahl; if(!s) return ''; let h='';
  if(s.longo_prazo||s.dependencia||arr(s.suspender).length) h+=stH('Uso prolongado e retirada')+kv([['Uso prolongado',s.longo_prazo],['Potencial de dependência',s.dependencia],['Como suspender',s.suspender]]);
  if(arr(s.troca).length) h+=stH('Como trocar')+stL(s.troca);
  return h; }
function stOver(f){ const s=f.stahl; if(!s||!s.superdosagem) return ''; return kv([['Segundo o Stahl',s.superdosagem]]); }
function stArte(f){ const s=f.stahl; if(!s) return ''; let h='';
  if(arr(s.vantagens).length||arr(s.desvantagens).length) h+=`${stH('Vantagens e desvantagens')}<div class="cols2"><div class="rc-b sim"><h3>Vantagens potenciais</h3>${stL(s.vantagens)}</div><div class="rc-b nao"><h3>Desvantagens potenciais</h3>${stL(s.desvantagens)}</div></div>`;
  return h; }

/* rolagem até uma seção, descontando cabeçalho e índice fixos */
let rolando=0;
function irPara(el, barra){
  if(!el) return;
  if(el.tagName==='DETAILS') el.open=true;
  const top=document.querySelector('.top'); let off=(top?top.getBoundingClientRect().height:0)+12;
  if(barra){ const cs=getComputedStyle(barra); if(cs.position==='sticky' && cs.flexDirection!=='column') off+=barra.getBoundingClientRect().height; }
  const alvo=()=>Math.max(0, el.getBoundingClientRect().top + window.scrollY - off), y=alvo();
  rolando=Date.now();
  try{ window.scrollTo({top:y, behavior:'smooth'}); }catch(e){ window.scrollTo(0,y); }
  /* confere no fim: seções fora da tela têm altura estimada e só ganham a real quando aparecem */
  const confere=n=>{ if(!el.isConnected) return; const f=Math.min(alvo(),document.documentElement.scrollHeight-window.innerHeight); if(Math.abs(window.scrollY-f)>8){ window.scrollTo(0,f); if(n) setTimeout(()=>confere(n-1),120); } };
  setTimeout(()=>confere(4), 900);
}
function centraChip(bar,a){ if(!bar||!a) return; const l=a.offsetLeft-bar.clientWidth/2+a.clientWidth/2; bar.scrollTo?bar.scrollTo({left:Math.max(0,l)}):(bar.scrollLeft=l); }

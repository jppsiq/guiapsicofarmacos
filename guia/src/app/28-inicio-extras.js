/* ---------- PÁGINA INICIAL: o que é o guia, pérola do dia e casos prontos ---------- */
const PEROLAS=(()=>{ const l=[]; F.forEach(f=>arr((f.pratica||{}).perolas).forEach(t=>l.push({f,t}))); return l; })();
let perolaI=null;
function perolaHTML(){
  if(!PEROLAS.length) return '';
  if(perolaI===null) perolaI=Math.floor(Date.now()/864e5)%PEROLAS.length;
  const {f,t}=PEROLAS[perolaI];
  return `<span class="pl-k">Pérola</span><span class="pl-t">${md(t)} <a href="#ficha-${f.id}">${esc(f.nome)}</a></span><button type="button" class="pl-outra" data-perola="1">Outra</button>`;
}
const CASOS_CMP=[['Sertralina × escitalopram',['sertralina','escitalopram']],['Olanzapina × aripiprazol × quetiapina',['olanzapina','aripiprazol','quetiapina']],['Clonazepam × alprazolam × lorazepam',['clonazepam','alprazolam','lorazepam']],['Lítio × valproato × lamotrigina',['litio','valproato','lamotrigina']]];
function inicioExtra(){ return ''; }
document.addEventListener('click',e=>{
  const p=e.target.closest('[data-perola]');
  if(p){ if(PEROLAS.length>1){ let k; do{ k=Math.floor(Math.random()*PEROLAS.length); }while(k===perolaI); perolaI=k; } const el=document.getElementById('perola'); if(el){ el.innerHTML=perolaHTML(); } return; }
  const c=e.target.closest('[data-caso]'); if(!c) return;
  const ids=c.dataset.ids.split(',');
  if(c.dataset.caso==='itx'){ S.itx=ids.filter(id=>byAny[id]); if(typeof itxF!=='undefined') itxF={g:new Set(),canal:new Set(),par:null}; saveSets(); counters(); location.hash='interacoes'; }
  else { S.cmp=ids.filter(id=>byId[id]); saveSets(); counters(); location.hash='comparar'; }
});

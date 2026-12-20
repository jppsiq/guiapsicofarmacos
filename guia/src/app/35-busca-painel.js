/* ---------- painel de resultados por tipo, acima da lista de fármacos ---------- */
const BG_ROT={cli:'No verificador de interações',fer:'Ferramentas',cond:'Condições',psi:'Psicoterapias',tec:'Técnicas de psicoterapia',iv:'Psiquiatria intervencionista',esc:'Escalas',pe:'Psicoeducação'};
const BG_IC={cli:()=>I.alert||'',fer:()=>IC.tools||'',cond:()=>I.search||'',psi:()=>IC.psi||'',tec:()=>IC.psi||'',iv:()=>IC.iv||'',esc:()=>I.lista||'',pe:()=>I.pdf||''};
const NV_TX={preferencial:'preferencial',aceitavel:'aceitável',cautela:'cautela',evitar:'evitar',contraindicado:'contraindicado'};
function bgSecao(f,k,pk){
  if(pk){ const p=(f.populacoes||{})[pk]; if(!p) return null; const o=typeof p==='string'?{texto:p}:p; const rot=(POPS.find(x=>x[0]===pk)||[])[1];
    return {t:`${f.nome} · ${rot}`,nv:o.nivel,sub:String(o.texto||'').slice(0,160),href:`#ficha-${f.id}~populacoes~${pk}`}; }
  const pr=f.prescricao||{}, su=f.suspensao||{}, od=f.superdosagem||{}, ea=f.efeitos_adversos||{};
  if(k==='prescricao'&&arr(pr.monitoramento).length) return {t:`${f.nome} · Monitoramento`,sub:arr(pr.monitoramento).slice(0,2).join(' '),href:`#ficha-${f.id}~prescricao`};
  if(k==='interacoes'&&arr(f.interacoes).length){ const g=arr(f.interacoes).filter(x=>x.gravidade==='contraindicada'||x.gravidade==='grave'); return {t:`${f.nome} · Interações`,sub:`${arr(f.interacoes).length} cadastradas${g.length?'; graves ou contraindicadas: '+g.slice(0,4).map(x=>x.com).join(', '):''}`,href:`#ficha-${f.id}~interacoes`}; }
  if(k==='suspensao'&&(su.reducao||su.troca)) return {t:`${f.nome} · Suspensão e troca`,sub:String(su.reducao||su.troca).slice(0,160),href:`#ficha-${f.id}~suspensao`};
  if(k==='superdosagem'&&(od.quadro||od.toxicidade)) return {t:`${f.nome} · Superdosagem`,sub:[od.toxicidade,od.quadro].filter(Boolean).join(' ').slice(0,160),href:`#ficha-${f.id}~superdosagem`};
  if(k==='adversos') return {t:`${f.nome} · Efeitos adversos`,sub:'Muito comuns: '+arr(ea.muito_comuns).slice(0,5).join(', '),href:`#ficha-${f.id}~adversos`};
  return null;
}
function bgLista(id,itens,lim){
  if(!itens.length) return '';
  const vis=itens.slice(0,lim), resto=itens.length-vis.length;
  return `${vis.join('')}${resto>0?`<button type="button" class="bg-mais" data-bgmais="${id}">Mostrar mais ${resto}</button><div class="bg-resto" id="bgr-${id}" hidden>${itens.slice(lim).join('')}</div>`:''}`;
}
function buscaGrupos(q){
  const nq=norm(q).trim(); if(nq.length<2) return '';
  const R=BQ.farmacos(q), A=R.A, O=BQ.outros(q);
  const lk=(h,t,s,extra)=>`<a class="bg-hit" href="${h}"><b>${esc(t)}</b>${extra||''}${s?`<span>${esc(s)}</span>`:''}</a>`;
  let html='';
  if(A.corr.length) html+=`<p class="bg-corr">${I.search||''}<span>Mostrando resultados para <b>${A.corr.map(c=>esc(c[1])).join(', ')}</b>. Você digitou ${A.corr.map(c=>`“${esc(c[0])}”`).join(', ')}.</span></p>`;
  const blocos=[];
  /* atalho: dois fármacos citados pelo nome */
  const nomes=BQ.porNome(q);
  if(nomes.length>=2) blocos.push(`<div class="bg-g bg-atalho"><button type="button" class="btn bg-itx" data-bgitx="${nomes.join(',')}">${I.alert||''}Verificar interações entre ${esc(nomes.map(id=>byAny[id].nome).join(', '))}</button></div>`);
  /* direto na seção da ficha */
  const mods=A.grupos.filter(g=>g.mod), temNucleo=A.grupos.some(g=>!g.mod);
  if(mods.length&&temNucleo){ const pn=R.res.filter(r=>r.nome); const fs=(pn.length?pn:R.res.slice(0,3)).slice(0,6).map(r=>r.f); const it=[];
    fs.forEach(f=>mods.forEach(g=>{ const s=bgSecao(f,g.sec,g.pop); if(s) it.push(lk(s.href,s.t,s.sub,s.nv?` <span class="nv ${esc(s.nv)}">${esc(NV_TX[s.nv]||s.nv)}</span>`:'')); }));
    if(it.length) blocos.push(`<div class="bg-g bg-sec"><h3 class="bg-h">${I.link||''}Direto na seção da ficha <span>${it.length}</span></h3><div class="bg-hits">${bgLista('sec',it,6)}</div></div>`); }
  /* só população: quadro por nível */
  if(R.pop){ const rot=(POPS.find(x=>x[0]===R.pop)||[])[1]; const por={}; R.res.forEach(r=>{ const n=(r.f.populacoes[R.pop]||{}).nivel||'outro'; (por[n]=por[n]||[]).push(r.f); });
    blocos.push(`<div class="bg-g bg-pop"><h3 class="bg-h">${I.lista||''}${esc(rot)}: orientação em ${R.res.length} fichas</h3><div class="bg-niv">${['preferencial','aceitavel','cautela','evitar','contraindicado'].filter(n=>por[n]).map(n=>`<div class="bg-n"><span class="nv ${n}">${NV_TX[n]} · ${por[n].length}</span><div>${bgLista('pop-'+n,por[n].map(f=>`<a class="bg-f" href="#ficha-${f.id}~populacoes~${R.pop}">${esc(f.nome)}</a>`),10)}</div></div>`).join('')}</div></div>`); }
  const cli=(O.cli||[]).filter(({d})=>nomes.length<2||!nomes.includes(BQ.cliId(d))).slice(0,6);
  if(cli.length&&!R.res.length) blocos.push(`<div class="bg-g"><h3 class="bg-h">${BG_IC.cli()}${BG_ROT.cli} <span>${cli.length}</span></h3><div class="bg-hits">${cli.map(({d})=>`<button type="button" class="bg-hit" data-bgitx="${esc(BQ.cliId(d))}"><b>${esc(d.t)}</b><span>${esc(d.sub)}. Não tem ficha própria; abrir no verificador.</span></button>`).join('')}</div></div>`);
  ['fer','cond','psi','tec','iv','esc','pe'].forEach(t=>{ const l=O[t]||[]; if(!l.length) return;
    blocos.push(`<div class="bg-g"><h3 class="bg-h">${BG_IC[t]()}${BG_ROT[t]} <span>${l.length}</span></h3><div class="bg-hits">${bgLista(t,l.map(({d})=>lk(d.href,d.t,d.sub)),3)}</div></div>`); });
  if(!blocos.length&&!A.corr.length) return '';
  return `<section class="panel bgr" aria-label="Resultados por tipo">${html}${blocos.join('')}</section>`;
}
document.addEventListener('click',e=>{
  const m=e.target.closest&&e.target.closest('[data-bgmais]'); if(m){ const r=document.getElementById('bgr-'+m.dataset.bgmais); if(r){ r.hidden=false; m.remove(); } return; }
  const it=e.target.closest&&e.target.closest('[data-bgitx]'); if(it){ S.itx=it.dataset.bgitx.split(',').filter(id=>byAny[id]); if(typeof itxF!=='undefined') itxF={g:new Set(),canal:new Set(),par:null}; saveSets(); counters(); location.hash='interacoes'; }
});


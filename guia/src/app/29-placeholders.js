/* ---------- placeholders das buscas: o texto mais longo que cabe inteiro no campo ---------- */
const PH_OPC={
  q:['Buscar por fármaco, nome comercial, classe, indicação, efeito adverso, psicoterapia ou intervenção','Buscar fármaco, condição, efeito adverso ou psicoterapia','Buscar fármaco, condição ou sintoma','Buscar no guia'],
  hq:['Buscar fármaco, nome comercial, condição, efeito adverso ou psicoterapia','Buscar fármaco, condição ou efeito adverso','Fármaco, condição ou sintoma','Buscar no guia']
};
let phCtx=null;
function ajustaPlaceholders(){
  Object.entries(PH_OPC).forEach(([id,ops])=>{ const i=document.getElementById(id); if(!i||!i.offsetWidth) return;
    const cs=getComputedStyle(i); phCtx=phCtx||document.createElement('canvas').getContext('2d'); phCtx.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const livre=i.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-8;
    const t=ops.find(o=>phCtx.measureText(o).width<=livre)||ops[ops.length-1];
    if(i.placeholder!==t) i.placeholder=t; });
}
window.addEventListener('resize',()=>{ clearTimeout(window._phT); window._phT=setTimeout(ajustaPlaceholders,120); });
window.addEventListener('hashchange',()=>setTimeout(ajustaPlaceholders,60));
setTimeout(ajustaPlaceholders,200);
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(ajustaPlaceholders);


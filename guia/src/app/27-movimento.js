/* ---------- SEM MOVIMENTO: a página troca sem animação; nada se move ao rolar ----------
   (a revisão de interface de dezembro de 2026 retirou a revelação ao rolar, a transição de vista,
   a barra de leitura e as animações dos painéis) */
function vtRender(){ render(); }
window.addEventListener('beforeprint',()=>document.documentElement.classList.add('imprimindo'));
window.addEventListener('afterprint',()=>document.documentElement.classList.remove('imprimindo'));

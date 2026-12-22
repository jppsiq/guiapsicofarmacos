/* ---------- SEM MOVIMENTO: a página troca sem animação; nada se move ao rolar ----------
   (a revisão de interface de dezembro de 2026 retirou a revelação ao rolar, a transição de vista,
   a barra de leitura e as animações dos painéis) */
function vtRender(){ render(); }
window.addEventListener('beforeprint',()=>document.documentElement.classList.add('imprimindo'));
window.addEventListener('afterprint',()=>document.documentElement.classList.remove('imprimindo'));

/* metade da largura útil: 50vw inclui a barra de rolagem visível (Windows, mouse no Mac) e fazia o cabeçalho passar da tela */
{ const R=document.documentElement, mede=()=>R.style.setProperty('--meia',R.clientWidth/2+'px');
  new ResizeObserver(mede).observe(R); mede();
  window.addEventListener('beforeprint',()=>R.style.removeProperty('--meia')); window.addEventListener('afterprint',mede); }

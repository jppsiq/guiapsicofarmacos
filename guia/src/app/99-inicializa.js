/* ---------- INICIALIZAÇÃO (último arquivo: fecha a função principal) ---------- */
shell();
window.addEventListener('hashchange',()=>{ window.onscroll=null; vtRender(); });
window.guiaFicha={reguaDados,numGrande};
window.guiaMotor={interacoesPar,byAny,pkOf,cargaCombinada,mapaMetabolico};
window.guiaAreas={carregaArea,areaPronta,arquivos:AREAS_ARQ};
render();
areasFundo();
})();

# Correções de 22/12/2026

Ponto de volta: commit `c9a87bb` (versão de 20/12/2026).

## Erros graves
- Fichas de psicoterapia e intervenção: a segunda coluna só existe quando há notas de margem (`84-ficha.css`).
- Preferências: painel com estilo próprio, flutuante no computador e folha inferior no celular (`82-topo-busca.css`); fecha ao trocar de página.
- Páginas mais largas que a tela no celular: etiquetas longas quebram linha e campos de escolha respeitam a largura (`85-listas.css`).

## Acabamento
- QTc sem espaço interno (a classe `vazio` da calculadora colidia com a das listas), etiquetas da lista de fármacos, esquema de troca com desenho próprio para celular, barra "Nesta ficha", ações da ficha, seção Dose no sumário, "Apresentações" no lugar de "Comprimidos", rótulos da régua de dose, barra de gravidade, matriz de interações, cabeçalho das escalas e da comparação, etiquetas sem texto, títulos repetidos nas folhas, legenda da lista e contraste das etiquetas.

## Checagem
Larguras de 320, 360, 390, 768, 834, 1024, 1280, 1440 e 1920 px: nenhuma página mais larga que a tela. `checa.py`, `checa_filtros.py`, `checa_biblioteca.py` e `checa_extra.py` sem falhas (usar a URL base, sem `index.html`).

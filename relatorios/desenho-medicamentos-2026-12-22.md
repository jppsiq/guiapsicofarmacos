# Desenho dos medicamentos (22/12/2026)

Opção C, escolhida entre quatro: contorno verde dos ícones do guia, preenchido com a cor descrita na bula.

- Vale para lista, sugestões de busca, topo da ficha, bloco Dose, cartões de apresentação e impressão, nos modos claro e escuro.
- Código em `guia/src/app/02-ilustracoes.js` (`pillSVG`); traço, vidro e tampa em `guia/src/estilos/76-medicamentos.css`; variáveis `--med-*` em `10-base.css`.
- Sem cor descrita, o contorno fica tracejado e vazio.
- No bloco Dose, uma linha por forma farmacêutica (até três); as demais ficam em Identificação e apresentações.
- 18 apresentações ganharam `por_dose` a partir do texto de aparência que já estava na ficha (ex.: Rivotril 0,5 mg laranja-claro e 2 mg branco). Dose cuja cor o texto não informa aparece só escrita.
- Teste: `python3 guia/ferramentas/checa_desenhos.py URL_BASE`.

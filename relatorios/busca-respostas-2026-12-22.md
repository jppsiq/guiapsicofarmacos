# Busca que responde na sugestão (22/12/2026)

- Fármaco e dose: equivalentes de toda a classe, com aviso quando passam da maior dose citada na ficha. Lê vírgula ou ponto, g, gotas, "2x ao dia", "8/8 h", "1-0-1", "0,5-0-2 mg", nome comercial e siglas (`siglas` em `dados/busca.json`).
- Dois fármacos sem conectivo: equivalência, interação com gravidade, tipo de troca e comparação. Contraindicada vem primeiro. Com duas ou mais doses, a soma em equivalentes.
- Classe com população, efeito a evitar, meia-vida ou outro fármaco; condição com população, efeito, primeira linha ou psicoterapia.
- Palavra a mais não zera a busca. Fármaco sem ficha (`fora_do_guia` em `dados/busca.json`) não é trocado por outro parecido.
- Página de equivalências: coluna calculada com a dose escrita; no celular, tabela em vez de cartões.
- Filtro de indicação da lista não inclui mais usos marcados como "não recomendado".
- Teste: `ferramentas/checa_respostas.py`.

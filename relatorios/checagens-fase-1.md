# Checagens da fase 1: busca, enfeites e cores

Data: 20 de dezembro de 2026. Todas as checagens feitas no navegador sem tela (Chrome), com o build desta fase.

## Contagens

| Item | Esperado | Encontrado | |
|---|---|---|---|
| farmacos | 124 | 124 | ok |
| classes | 8 | 8 | ok |
| condicoes | 71 | 71 | ok |
| psicoterapias | 21 | 21 | ok |
| intervencoes | 25 | 25 | ok |
| escalas | 47 | 47 | ok |
| psicoeducacao | 266 | 266 | ok |
| pares | 167 | 167 | ok |

## Busca

| Consulta | Esperado | Primeiros itens da lista | |
|---|---|---|---|
| `li` | far:litio (até a posição 1) | Carbonato de lítio Estabilizadores do  · Lisdexanfetamina TDAH › Estimulante ·  · Liotironina (T3) Outros e manejo de ef · Liraglutida Outros e manejo de efeitos | ok |
| `lit` | far:litio (até a posição 1) | Carbonato de lítio Estabilizadores do  · Tremor causado por remédios e o lítio  · Lítio: situações de risco e cartão de  · Lítio: guia para o paciente Paciente e | ok |
| `lít` | far:litio (até a posição 1) | Carbonato de lítio Estabilizadores do  · Tremor causado por remédios e o lítio  · Lítio: situações de risco e cartão de  · Lítio: guia para o paciente Paciente e | ok |
| `esc` | far:escitalopram (até a posição 1) | Escitalopram Antidepressivos › ISRS ·  · Cetamina e escetamina injetável (IV, I · Escetamina intranasal Escetamina IN · Aliança terapêutica, escuta empática e | ok |
| `flu` | far:fluoxetina, far:fluvoxamina (até a posição 2) | Fluoxetina Antidepressivos › ISRS · Pr · Fluvoxamina Antidepressivos › ISRS · L · Enantato de flufenazina Antipsicóticos · Flufenazina Antipsicóticos › Típico de | ok |
| `ari` | far:aripiprazol (até a posição 1) | Aripiprazol Antipsicóticos › Atípico · · Aripiprazol de depósito Antipsicóticos · Cariprazina Antipsicóticos › Atípico · · Daridorexanto Ansiolíticos e hipnótico | ok |
| `cl` | far:clozapina, far:clonazepam, far:clonidina, far:clomipramina (até a posição 4) | Clonazepam Ansiolíticos e hipnóticos › · Clozapina Antipsicóticos › Atípico · L · Clomipramina Antidepressivos › Tricícl · Clonidina TDAH › Não estimulante · Ate | ok |
| `clo` | far:clozapina, far:clonazepam, far:clonidina, far:clomipramina (até a posição 4) | Clonazepam Ansiolíticos e hipnóticos › · Clozapina Antipsicóticos › Atípico · L · Clomipramina Antidepressivos › Tricícl · Clonidina TDAH › Não estimulante · Ate | ok |
| `ser` | far:sertralina (até a posição 1) | Sertralina Antidepressivos › ISRS · Zo · Quetiapina Antipsicóticos › Atípico ·  · Síndrome serotoninérgica 4 fármacos ·  · Manejo ambiental, rede de apoio e arti | ok |
| `que` | far:quetiapina (até a posição 1) | Quetiapina Antipsicóticos › Atípico ·  · Ruminação e esquiva: do “por quê” ao “ · CPT: pontos de travamento e questionam · Processamento, pontos quentes, progres | ok |
| `dep` | cond:Depressão (até a posição 3) | Ácido valproico e divalproato Estabili · Depressão 38 fármacos · Humor · Depressão resistente 21 fármacos · Hum · Depressão bipolar 14 fármacos · Humor | ok |
| `ins` | cond:Insônia (até a posição 3) | Insônia 28 fármacos · Sono · TCC para insônia (TCC-I) TCC-I, CBT-I · Fases 5 e 6: instalação da crença posi · Psicoeducação sobre o sono e o modelo  | ok |
| `QT` | sigla (até a posição 3) | Calculadora de QTc Fridericia, Bazett  | ok |
| `TOC` | cond:TOC (até a posição 2) | TOC 16 fármacos · Ansiedade · TCC para TOC: exposição e prevenção de · EMT no transtorno obsessivo-compulsivo · Estimulação cerebral profunda (DBS) no | ok |
| `lítio renal` | sec:#ficha-litio~populacoes~renal (até a posição 2) | Carbonato de lítio Estabilizadores do  · Carbonato de lítio · Insuficiência ren · Tremor causado por remédios e o lítio  · Lítio: situações de risco e cartão de  | ok |
| `clozapina fluvoxamina` | itx (até a posição 1) | Verificar interações entre Clozapina e · Clozapina Antipsicóticos › Atípico · L | ok |
| `sertralna` | far:sertralina (até a posição 1) | Sertralina Antidepressivos › ISRS · Zo | ok |

Erros de página: nenhum


## Teclado, impressão e modo sem internet

| Checagem | Resultado | Detalhe |
|---|---|---|
| Tecla / põe o foco na busca | ok |  |
| Ctrl K põe o foco na busca | ok |  |
| Lista abre a partir de 2 letras, sem trocar de página | ok |  |
| Seta para baixo destaca o segundo item | ok | QuetiapinaAntipsicóticos › Atípico · Ser |
| Enter abre o item destacado | ok | #ficha-quetiapina |
| Esc fecha a lista | ok |  |
| Menu Ferramentas abre pelo teclado | ok |  |
| Impressão da ficha: topo e navegação escondidos | ok | PDF salvo |
| Ficha: botões de impressão chamam a impressão | ok | Cartão (1 pág.), PDF completo |
| Folha de psicoeducação imprime | ok |  |
| Folha de psicoterapia imprime | ok |  |
| Sem internet: recarrega e abre 5 páginas | ok | 5 de 5 |
| Sem erros de página nas checagens | ok |  |

## Telas

22 telas (início, lista de fármacos, 5 fichas, condições e uma condição, psicoterapias e uma psicoterapia, intervenções e uma intervenção, psicoeducação, verificador de interações, comparar, trocas, equivalências, escalas, favoritos e sobre), em 1440 px e 390 px, nos modos claro e escuro: 88 capturas, nenhum erro no console. Mosaicos em `capturas/fase-1/`.

## Contraste

Calculado para todas as combinações de texto e fundo do sistema (fórmula da WCAG). Resultado: nenhuma combinação abaixo do mínimo. A tabela completa está em `contraste.md`.

Ajustes que o cálculo exigiu, sem mudar o matiz pedido:

- O cinza `#7A857F` não chega a 4,5:1 como texto (3,8:1 sobre a folha). Ele fica só para marcadores; o texto terciário usa `#66706B`.
- Gravidade grave: texto `#B14F0B` (em vez de `#C2570C`, que dava 4,0:1 sobre o fundo `#FDEEE2`).
- Gravidade moderada: texto `#886907` (em vez de `#8F6F07`, 4,3:1 sobre `#FBF3D6`).
- Favoritos: o texto na cor da área usa `#896B07`, para passar sobre o fundo tingido do topo.
- No modo escuro, cada cor de área foi clareada até 4,6:1 sobre a folha escura `#1A221F`.
- Os filetes das etiquetas de receita e o contorno dos pontos de evidência vazios são decorativos: a informação está no texto da etiqueta e na quantidade de pontos cheios (com rótulo para leitor de tela).

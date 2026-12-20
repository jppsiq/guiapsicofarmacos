# Checagens da fase 2

Fase 2: cabeçalhos de página, ficha do fármaco (cabeçalho, régua de dose, resumo, seções), fichas de psicoterapia e intervenção, cartões por família, filtros em menus, "Qual indicar?", comparação por caixas de seleção e página inicial nova.

Tudo rodado no site gerado pelo build (`guia/dist/web`), com o navegador sem tela, antes da publicação.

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
| Ficha: botões de impressão chamam a impressão | ok | Imprimir, Cartão de 1 páginaDose, resumo, efeitos e interações graves, PDF completoA ficha inteira, com as figuras |
| Folha de psicoeducação imprime | ok |  |
| Folha de psicoterapia imprime | ok |  |
| Sem internet: recarrega e abre 5 páginas | ok | 5 de 5 |
| Sem erros de página nas checagens | ok |  |

Também conferido: nas fichas de psicoterapia e de intervenção, o menu Imprimir (Cartão de 1 página, PDF completo, Materiais em PDF) chama a impressão do mesmo jeito que os botões antigos.

## Filtros em menus

Teste em `ferramentas/checa_filtros.py`: filtro pelo endereço (`#lista?classe=antipsicoticos`, `#psicoterapias?cond=TOC`, `#intervencoes?sit=E`), contagem, chip removível, "Limpar filtros" (volta a 124 e limpa o endereço), menu aberto e escolhido só pelo teclado (Enter, setas, Esc), busca dentro do menu de condição e folha de filtros no celular.

```
lista: 124 fármacos
classe=antipsicoticos: 30 fármacos
foco no menu: fx-o fx-todos on
após teclado: 24 fármacos http://localhost:8002/#lista?classe=antidepressivos
psi cond=TOC: 2 abordagens
psi ev=A fmt=grupo: 14 abordagens
iv sit=E: 9 intervenções
busca no menu insô: ['Todas as condições', 'Insônia: todas2', 'Insônia2']
FALHAS: nenhuma
```

## Contraste

Teste em `ferramentas/contraste_pagina.py`: mede a cor de cada texto visível contra o fundo real, nas 26 páginas principais, no claro e no escuro. Mínimo 4,5:1 (3:1 para texto grande).

Resultado: **0 textos abaixo do mínimo**. Corrigidos durante a fase: título dos grupos na lista de fármacos, aviso "não comercializado", tempos da sessão na barra do roteiro (DBT e outras), cartões das fases do tratamento nas condições, atalho da calculadora de QTc (estava branco sobre o cabeçalho claro, invisível), aba ativa das condições no escuro, números da página Sobre e rótulos de tipo nas Referências.

As cores de base continuam as do relatório `contraste.md` da fase 1.

## Celular (390 px)

Teste em `ferramentas/transbordo.py`, nas 28 rotas: nenhuma página mais larga que a tela, nenhum texto em caixa alta, nenhuma animação. Corrigidos: menu de condições do "Quando indicar?", fases do tratamento nas fichas de intervenção, efeitos adversos da ECT e legenda da figura de perfil do lítio.

## Capturas

100 capturas (25 rotas, 1440 e 390 px, claro e escuro), **0 erros no console**. Mosaicos em `capturas/fase-2/`. Nenhum bloco escuro de cabeçalho antigo sobrou no tema claro (`ferramentas/escuros.py`).

## Dados

- Divergências numéricas: ver `divergencias-unificadas.md` (citalopram, 60 para 65 anos, em 4 textos).
- Campos novos: ver `campos-novos.md` (`teto_risco` em 19 fármacos, `resumo_curto` em 21 psicoterapias e 25 intervenções).
- Contagens iguais às de antes: 124 fichas, 8 classes, 71 condições, 21 psicoterapias, 25 intervenções, 47 escalas, 266 fichas de psicoeducação, 167 pares.

## No endereço publicado

Depois do push, o Vercel publicou o commit 99d0ee5 (deploy dpl_GgEf3ehbA6QgmCBNi2hXq3tBzCrX, pronto). No navegador, em https://guiapsicofarmacos.vercel.app: o service worker já é a versão `2026-12-20-fase2`, os 17 testes de busca deram o mesmo resultado do teste local, e as páginas do citalopram (com a régua), de Psicoterapias filtrada por TOC e da ECT abriram sem nenhum erro. Ponto de volta: deploy dpl_DSwj3fkivFd7R2svVqo1DLNtFMep (fase 1) e branch `antes-fase-3`.

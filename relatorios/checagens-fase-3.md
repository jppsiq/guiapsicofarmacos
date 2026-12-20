# Checagens da fase 3

Fase 3: biblioteca "Psicoeducação e materiais" com miniaturas, endereço próprio para cada material, faixa "Para entregar ao paciente", ajustes do celular, fontes IBM Plex e dados carregados por área.

Rodado no site gerado pelo build (`guia/dist/web`), servido com compressão brotli como no Vercel, com o navegador sem tela.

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
| Ficha: botões de impressão chamam a impressão | ok | Imprimir, Cartão de 1 páginaDose, resumo, efeitos e interações graves, PDF completoA ficha inteira, com as figuras, Lítio: situações de risco e cartão de bolsoCartão de bolso |
| Folha de psicoeducação imprime | ok |  |
| Folha de psicoterapia imprime | ok |  |
| Sem internet: recarrega e abre 5 páginas | ok | 5 de 5 |
| Sem internet: abre áreas nunca visitadas | ok | 7 de 7  |
| Sem erros de página nas checagens | ok |  |

A última linha nova desta fase: com o service worker instalado e sem internet, abrem páginas de áreas que nunca tinham sido abertas (condição, psicoterapia, intervenção, material de psicoeducação, "Qual indicar?", Referências e uma ficha com as notas do Stahl). O service worker baixa os arquivos das áreas na instalação.

Impressão conferida também nas páginas novas: a folha de psicoeducação (`#material-psico-...`) e o cartão de 1 página do fármaco (`#material-farmaco-...`) saem sem topo, barra e botões. O cartão do lítio ocupa 2 páginas A4, igual ao que já acontecia antes desta revisão.

## Biblioteca de materiais

Teste em `ferramentas/checa_biblioteca.py`:

```
cartões: 692 692 materiais
miniaturas desenhadas (visíveis + margem): 18
tipo=plano                       61 materiais
tipo=cart%C3%A3o%20de%20bolso    15 materiais
cond=TOC                         58 materiais
para=familia                     180 materiais
origem=intervencoes              31 materiais
origem=externo                   48 materiais
origem=farmacos                  124 materiais
q=di%C3%A1rio%20do%20sono        6 materiais
teclado: psicoeducacao?tipo=di%C3%A1rio+ou+registro 69 materiais
material-psico-toc--o-que-e-toc → {'t': 'TOC: o que é e como se trata', 'c': True}
material-tcc--modelo-cognitivo → {'t': 'Como os pensamentos influenciam o que eu sinto', 'c': True}
material-ect--ect-orientacoes-paciente → {'t': 'ECT: orientações para o paciente e o acompanhante', 'c': True}
material-farmaco-litio → {'t': 'Carbonato de lítio', 'c': True}
condicao-toc faixa: 3
ficha-litio faixa: 3
psicoterapia-tcc-toc faixa: 3
intervencao-ect faixa: 1
FALHAS: nenhuma
```

São 692 cartões: 520 materiais para imprimir, 48 instrumentos com direitos autorais (só indicados) e 124 cartões de fármaco para o profissional. As miniaturas são a própria folha reduzida e só são desenhadas quando chegam perto da tela.

## Filtros em menus (repetido)

```
lista: 124 fármacos
classe=antipsicoticos: 30 fármacos
foco no menu: fx-o fx-todos on
após teclado: 24 fármacos http://localhost:8003/#lista?classe=antidepressivos
psi cond=TOC: 2 abordagens
psi ev=A fmt=grupo: 14 abordagens
iv sit=E: 9 intervenções
busca no menu insô: ['Todas as condições', 'Insônia: todas2', 'Insônia2']
FALHAS: nenhuma
```

## Dados por área: nada some

Teste em `ferramentas/compara_areas.py`: o texto de 35 páginas é comparado entre o arquivo único (tudo embutido) e o site com dados por área. Nas páginas que não esperam área nenhuma, os arquivos de área são bloqueados de propósito, para mostrar qualquer campo que tenha faltado no essencial.

Resultado: **nenhuma diferença**, com uma exceção esperada: na biblioteca, com os arquivos bloqueados, as miniaturas não aparecem (elas precisam do conteúdo das folhas); o resto da página é igual.

## Contraste

`ferramentas/contraste_pagina.py`, 25 páginas, claro e escuro: **0 textos abaixo do mínimo**. Corrigido nesta fase: botão principal no modo escuro (texto escuro sobre a cor clara da área) e títulos da folha de psicoeducação no modo escuro (a folha mantém as cores do papel).

## Celular (390 px)

`ferramentas/transbordo.py`, 31 rotas: nenhuma página mais larga que a tela, nenhum texto em caixa alta, nenhuma animação. Na ficha, a régua de dose aparece na primeira tela do celular (as ações viraram uma linha de quatro botões com ícone e nome curto; o seletor de seções diz "Nesta ficha").

## Capturas

88 capturas (22 rotas, 1440 e 390 px, claro e escuro), **0 erros no console**. Mosaicos em `capturas/fase-3/`.

## Velocidade

`ferramentas/velocidade.py`: celular com processador 4 vezes mais lento, tela de 390 px, sem cache. "Primeira tela útil" é a busca da página inicial pronta para digitar, com as fontes carregadas. Mediana de 3 medições.

| | Antes da revisão | Depois |
|---|---|---|
| Página inicial, 4G (9 Mbps, 60 ms) | 3,2 s | **1,5 s** |
| Página inicial, 4G lento (1,6 Mbps, 150 ms) | 11,2 s | 4,3 s |
| Ficha da sertralina aberta direto, 4G | | 2,2 s |
| Biblioteca de materiais aberta direto, 4G | | 2,6 s |

O que mudou: a página trouxe de 8,3 MB (cerca de 1,4 MB comprimido) para 2,8 MB (cerca de 550 KB comprimido). O detalhe de cada área vem à parte, em `dados/<área>.<código>.json`, e o navegador começa a baixar o arquivo da área já junto com a página quando o link aponta direto para ela. No 4G a meta de 2 segundos é cumprida na página inicial; no 4G lento a página inicial ainda leva cerca de 4 segundos, porque os 124 fármacos completos continuam na página (a busca, o verificador de interações e a lista dependem deles).

Depois da primeira visita, o service worker guarda tudo e o guia abre sem internet.

## Fontes

IBM Plex Sans (texto) e IBM Plex Serif (títulos), dos pacotes @fontsource, com licença SIL Open Font License (`src/fontes/LICENCA-IBM-Plex.txt`). Latin, latin-ext e grego, divididos por faixa de caracteres: o navegador só baixa o que a página usa. As três mais usadas são pré-carregadas. Fraunces e Inter saíram. As escalas (Psicometria Clínica) usam as mesmas fontes.

## Contagens

Iguais às de antes: 124 fichas, 8 classes, 71 condições, 21 psicoterapias, 25 intervenções, 47 escalas, 266 fichas de psicoeducação, 167 pares.

## No endereço publicado

O Vercel publicou o commit 059a640 (deploy dpl_9cXpcJqMppQAULfwjViwSEZK8Gfb, pronto). Em https://guiapsicofarmacos.vercel.app: o service worker já é a versão `2026-12-20-fase3` e lista os cinco arquivos de área; o arquivo das notas do Stahl responde com compressão; a biblioteca filtrada por tipo (`#psicoeducacao?tipo=plano`) mostra 61 materiais com as miniaturas; a busca "clo" traz clonazepam, clozapina, clomipramina e clonidina; a ficha da clozapina abre com a dose na primeira tela do celular, as notas do Stahl e a faixa "Para entregar ao paciente".

## Como voltar atrás

Cada fase tem um ponto de volta no GitHub (branches `antes-etapa-0`, `antes-fase-1`, `antes-fase-2` e `antes-fase-3`; o proxy deste ambiente não deixa enviar tags) e no Vercel (deploys de produção de cada fase: etapa 0 dpl_G9vBDqu9T9bxDx323eUeEsYVjobi, fase 1 dpl_DSwj3fkivFd7R2svVqo1DLNtFMep, fase 2 dpl_GgEf3ehbA6QgmCBNi2hXq3tBzCrX, fase 3 dpl_9cXpcJqMppQAULfwjViwSEZK8Gfb). No painel do Vercel, "Promote" no deploy anterior volta o site em um clique.

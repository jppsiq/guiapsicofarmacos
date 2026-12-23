# Guia de Psicofármacos: projeto editável

Site publicado: https://guiapsicofarmacos.vercel.app (o Vercel serve a pasta `dist/web`, ver `vercel.json` na raiz).

## Como gerar o site

No terminal, dentro da pasta `guia`: `node build.mjs` (Node.js 18 ou superior). Use `node build.mjs -v` para ver também os avisos.
O build valida os dados e gera:

- `dist/web/`: o site publicado (`index.html`, `escalas.html`, `sw.js`, `manifest.webmanifest`, `dados/`, `fontes/`, `icones/`). É esta pasta que vai para o ar; depois do build, faça commit e push na branch principal.
  - `dados/<área>.<código>.json`: o detalhe de cada área (notas do Stahl, condições, psicoeducação, psicoterapias, intervenções e os desenhos), separado da página para ela abrir rápido. O código muda quando o conteúdo muda. A página traz o essencial (fármacos, nomes, índices da busca) e baixa cada área na primeira vez que ela é aberta; o service worker guarda tudo para uso sem internet. Quais campos ficam na página e quais vão para a área está no `build.mjs` (listas `PSI_LEVE`, `IV_LEVE`, `PE_LEVE`, `COND_LEVE`, `MAT_LEVE`); se um campo novo for usado numa lista, no início ou na busca, ele precisa entrar nessas listas. `ferramentas/compara_areas.py` mostra se alguma página ficou diferente.
- `dist/guia-psicofarmacos.html`: o guia inteiro em um só arquivo, com todos os dados embutidos, que abre sem internet (as escalas e as fontes vêm do site).
- `dist/artifact.html`: a mesma página sem o esqueleto `<html>`.

A variável de ambiente `GUIA_VERSAO` fixa o nome do cache do service worker; sem ela, o nome leva a data e a hora do build, o que obriga os aparelhos a baixar a versão nova.

## Estrutura

- `src/`: interface (não precisa mexer para editar conteúdo).
  - `src/estilos/*.css`: um conjunto só, dividido por parte do site e concatenado em ordem numérica (do geral para o específico).
    - `01-cores.css`: sistema de cores (papel, folha, tinta, grafite, cinza, linha; uma cor por área; gravidade, receita, evidência e situação no Brasil), claro e escuro. É gerado por `ferramentas/cores.py`, que também calcula o contraste; para mudar uma cor, altere o script e rode `python3 ferramentas/cores.py src/estilos/01-cores.css SAIDA_RELATORIO.md`.
    - `10-base`, `12-texto`, `15-componentes`: elementos, texto corrido e peças usadas em várias páginas (botões, etiquetas, chips, abas, tabelas, avisos).
    - `20-topo-navegacao`, `25-busca`, `30-cabecalhos`: moldura do site.
    - `35-inicio`, `40-listas`, `45-ficha`, `50-condicoes`, `55-psicoterapias`, `60-intervencoes`, `65-materiais`, `70-ferramentas`, `72-qtc`, `75-ilustracoes`, `80-sobre-referencias`: uma página ou grupo de páginas cada.
    - `90-impressao.css`: tudo que só vale no papel.
    - Regras para mudar um estilo (o build confere e para com erro):
      1. cada seletor é definido em um lugar só; as variações por largura, tema e impressão ficam logo abaixo dele (impressão, no arquivo 90);
      2. para mudar algo, edite a regra que já existe; não acrescente outra por cima nem use `!important` (a lista dos poucos permitidos está em `ferramentas/confere_estilos.mjs`);
      3. mudança para uma página só vai no arquivo daquela página, com a classe dela no começo; mudança em `15-componentes` vale para o site todo;
      4. use as variáveis de `01-cores.css`, nunca a cor escrita direto.
    - Antes de publicar, `python3 ferramentas/compara_estilos.py ESTILOS_ANTIGOS src/estilos URL_BASE` abre as páginas, troca os estilos e lista todo elemento que mudou de aparência ou de posição. Se aparecer uma página que não deveria mudar, a mudança vazou.
  - `src/app/*.js`: aplicação, concatenada em ordem numérica dentro de um mesmo escopo (os arquivos sozinhos não são JavaScript completo; o primeiro abre e o último fecha a função principal). Um arquivo por módulo: núcleo, ilustrações, motor de interações, busca, layout, início, lista, condições, psicoeducação, escalas, Stahl, ficha, ferramentas, PDF, materiais, psicoterapias, intervenções e assim por diante.
  - `src/pagina/`: molde do `index.html` (`index.molde.html`, com marcadores `{{...}}`), manifesto e os scripts pequenos da página.
  - `src/escalas/`: a aplicação de escalas (Psicometria Clínica) já compilada, em `escalas-compilado.html`. Os dois estilos que adaptam as escalas ao guia ficam editáveis em `guia-ajuste.css` e `guia-tema.css`. O código-fonte das escalas é de outro projeto.
  - `src/fontes/`: IBM Plex Sans (texto) e IBM Plex Serif (títulos), em woff2, dos pacotes @fontsource (licença em `LICENCA-IBM-Plex.txt`). `fontes.css` traz as faixas de caracteres; o build embute esse CSS na página e pré-carrega as três fontes mais usadas.
  - `src/icones/`: ícones, copiados para `dist/web`.
- `dados/`: todo o conteúdo clínico, em JSON.
  - `farmacos/*.json`: uma lista de fichas por arquivo (antidepressivos, antipsicóticos etc.).
  - `classes.json`: classes, cores, diagramas de sinapse e notas que valem para toda a classe.
  - `equivalencias.json`: tabelas de equivalência de dose.
  - `trocas.json`: guia de trocas. `especificos` traz particularidades de pares; `retirada_ap` define os grupos de retirada de antipsicóticos orais do Stahl (imediata, 1 semana, 3 a 4 semanas, clozapina, convencionais); `sedativos_ap` lista destinos que exigem titulação mais lenta; `lai` traz, para cada injetável, início, cobertura oral, transição a partir de outro depósito e passagem para o oral (aba Antipsicóticos de depósito).
  - `interacoes-pares.json`: interações específicas usadas pelo verificador. Seletores: `id:`, `classe:`, `subclasse:`, `marcador:`, `grupo:`.
  - `farmacos-clinicos.json`: fármacos não psiquiátricos e substâncias (ids começando com `x-`) que entram no verificador e no cruzamento automático de cada ficha.
  - `usos/*.json`: usos clínicos de cada fármaco (aprovados e fora de bula) com papel na conduta, grau de evidência, dose e discussão; substituem o campo `indicacoes` das fichas e alimentam a página Condições. `usos/condicoes.json` e `usos/condicoes/*.json` trazem o panorama de cada condição (avaliação, abordagem não farmacológica, sequência de tratamento, como escolher, populações especiais, duração, armadilhas, monitorização, diretrizes); `usos/discussoes.json` completa discussões de usos. Ver `usos/_legenda.md` e `usos/condicoes/_legenda.md`. `usos/ajustes/*.json` traz correções dos usos revisadas contra as diretrizes (lista de `{ f, g, c?, set | remove | add, motivo }`), aplicadas no build depois dos usos.
  - `motor/farmacocinetica.json`: vias de eliminação de cada psicofármaco com o peso de cada via (principal, parcial, menor), inibição e indução (forte, moderada, fraca) de CYP, UGT e P-gp, eliminação renal e vias com metabólito ativo. É a base das regras farmacocinéticas do verificador.
  - `motor/farmacodinamica.json`: ajustes do perfil (0 a 3) e marcadores extras usados pelas regras farmacodinâmicas.
  - `stahl/*.json`: camada do guia de prescrição (Stahl's Prescriber's Guide, 6.ª ed., 2017), um objeto por id com sintomas-alvo, resposta ao tratamento, potencialização, exames, dicas de dose, mecanismo e manejo dos efeitos adversos, populações especiais, suspensão e troca, vantagens, desvantagens e pérolas. Aparece nas fichas com a etiqueta "Stahl". Texto parafraseado e condensado; onde o critério é só dos EUA, isso está indicado.
  - `psicoeducacao/*.json`: fichas de psicoeducação para pacientes e famílias, por condição (`{ "Condição": [ { id, titulo, subtitulo, publico, figura, blocos, ajuda, fonte } ] }`). Cada ficha tem `tipo` (guia explicativo, diário ou registro, plano, checklist, cartão de bolso, exercício ou roteiro de sessão), usado no filtro da biblioteca. Tipos de bloco: texto, lista, passos, checklist, fazer (faça e evite), semaforo, mitos, tabela (com `linhas_vazias` para diários), destaque, anotar. Figuras disponíveis: janela-sono, ciclo-ansiedade, ciclo-toc, ciclo-compulsao, ciclo-panico, humor-bipolar, curva-remedio, onda-fissura, escada-exposicao, respiracao, reducao-gradual, semaforo, rotina-dia. Aparecem na página de cada condição e na biblioteca Psicoeducação e materiais; cada uma tem endereço próprio (`#material-psico-<condição>--<id>`) e imprime em A4.
  - `complementos/*.json`: camada clínica mesclada às fichas no build (resumo, quando escolher, quando evitar, comparações, pérolas e erros extras, marcadores e textos de risco de interação).
  - `meta.json`: texto da página Sobre e data de revisão.
  - `psicoterapias/`: aba Psicoterapias. `_indice.json` (famílias, formatos, SUS, tipos de combinação, filtros e ordem), `_decisao.json` ("Qual indicar?") e `modulos/NN-id.json`, um arquivo por abordagem (o número define a ordem).
  - `intervencoes/`: Psiquiatria intervencionista. `_indice.json`, `_compartilhados.json`, `_decisao.json`, `fichas/NN-id.json` (uma por intervenção) e `fluxos.json` (fluxogramas de decisão: início, perguntas com a resposta para "sim", passos, fim e nota). As outras figuras são desenhadas em `src/app/47-figuras-intervencoes.js`.
  - `figuras/cenas.json`: desenhos de pessoas, cérebro e neurônio em traço (largura, altura, SVG e pontos de referência). No site publicado, só as medidas vão na página; o traço chega pela área `figuras`. É gerado por `ferramentas/cenas/` (ver o LEIAME de lá).
  - `busca.json`: dicionário da busca (sinônimos, siglas de fármacos, fármacos sem ficha no guia, populações, seções das fichas e atalhos).
  - `referencias.json`: catálogo de referências das fichas de fármacos.
  - Fontes das fichas: a referência do Stahl é acrescentada pelo build só quando ainda não está na lista `fontes` da ficha.
- `build.mjs`: gera o site a partir dos dados e da interface.

## Figuras

- Um traço só: contorno escuro na cor da área, preenchimento em dois tons claros, âmbar para o que o olho deve seguir. Vermelho, laranja e verde ficam para gravidade (e para o semáforo do paciente).
- `46-cenas.js`: `cena(nome, {marcas, extra, corte, max, alt})` mostra um desenho com números; `cnLeg` faz a legenda; `cnDuo` põe os dois lado a lado (um embaixo do outro no celular). `cnCols`, `cnPassos`, `cnBarras`, `cnCadeia` e `cnDuas` cobrem cartões, etapas, barras no tempo, cadeias e gráficos em duas larguras.
- `45-figuras-em-pe.js`: figuras feitas com `FG` ganham sozinhas a versão do celular (`.fg-cel`), em blocos de texto.
- `48-figuras-paciente.js`: figuras do material do paciente e os ícones (`PIC`). `49-figuras-condicoes.js`: ciclos das dependências, mapa do corpo da ficha e ilustração de abertura de cada área.
- Sinais clínicos (toxíndromes, catatonia, extrapiramidais) estão em `FIG_CLINICA`, em `49-figuras-condicoes.js`; conferidos pelo autor e publicados em 22/12/2026. `CLINICA_CONFERIDA=false` tira todos do ar.
- Folhas de exercício: `MT_CENA`, em `16-materiais-motor.js`, escolhe o desenho pelo assunto; ele só entra se não custar uma página a mais.
- Conferir: `python3 ferramentas/checa_figuras.py 390` e `python3 ferramentas/checa_figuras.py 1280 escuro`.

## Como editar

1. Abra o JSON da classe e altere o texto da ficha.
2. Rode `node build.mjs`. O build valida identificadores, classes, gravidades e níveis. Se houver erro, ele aponta o arquivo e o fármaco.
3. Confira `dist/web/index.html` no navegador e publique (commit e push).

## Ferramentas de checagem

Em `ferramentas/` (Python 3 com Playwright e Chrome): `checa.py URL` confere as contagens e os testes de busca; `checa_extra.py URL PASTA` confere teclado, impressão e modo sem internet; `shots.py URL PASTA` tira as capturas das telas principais, no claro e no escuro. `checa_filtros.py URL` testa os filtros em menus (endereço, contagem, chips, teclado, folha no celular); `contraste_pagina.py URL rotas` mede o contraste real dos textos no claro e no escuro; `transbordo.py URL rotas` procura, no celular, página mais larga que a tela, caixa alta e animação; `escuros.py URL rotas` procura blocos escuros que sobraram no tema claro. `checa_biblioteca.py URL` testa a biblioteca de materiais; `compara_areas.py URL_ARQUIVO_UNICO URL_SITE` compara o texto das páginas entre o arquivo único e o site com dados por área; `velocidade.py URL [lento|rapido] rotas` mede o tempo até a primeira tela útil num celular simulado em 4G; `node/servidor-br.mjs PASTA PORTA` serve `dist/web` com compressão, como o Vercel, para essas medições.

## Componentes da interface (fase 2)

- `src/app/12-ficha.js`: cabeçalho da ficha, régua de dose (`reguaDados`, `reguaSVG`), números grandes para fármacos dosados por nível sérico, resumo em duas colunas e `fichaOrganiza` (notas de margem, Stahl como "S" sobrescrito, listas curtas viram frase).
- `src/app/39-filtros.js`: filtros em menus (um componente para todas as listas), pontos de evidência e menu Imprimir das fichas de psicoterapia e intervenção.
- `src/app/40-listas.js`: lista de fármacos, cartões de psicoterapias e intervenções por família, "Qual indicar?" e caixas de seleção da comparação.
- `src/app/06-inicio.js`: página inicial (busca grande, Continuar, Favoritos, ferramentas, classes, temas e pérola).
- Estilos: `30-cabecalhos.css`, `45-ficha.css`, `40-listas.css`.
- Campos novos nos dados: `teto_risco` (fármacos), `resumo_curto` (psicoterapias e intervenções). Ver `relatorios/campos-novos.md`.

## Consulta rápida (dezembro de 2026)

- `src/app/42-busca-tarefa.js`: a busca reconhece a tarefa. `buscaPlano(q)` é a única fonte da lista de sugestões e da página de resultados (as contagens saem dela). "A para B" abre troca ou equivalência; "A com B", interações; "A vs B", comparação; fármaco mais outra palavra leva ao trecho da ficha (`#ficha-<id>~<seção>~t.<começo do texto>`).
- `#equivalencias?de=<id>&para=<id>&dose=<n>` e `#trocas?de=<id>&para=<id>` abrem as ferramentas já preenchidas.
- `src/app/12-ficha.js`: ficha em dois níveis. `FICHA_ABERTAS` diz o que começa aberto no computador; `fichaFrase` monta a frase de resumo do título com os campos da própria ficha; `FICHA_ATALHOS` são os botões fixos do celular.
- `src/app/40-listas.js` (`qiSel`, `qiFolha`): seletor de condição do celular em "Qual indicar?".
- `src/app/43-comparar-tabela.js`: primeira coluna e nomes fixos e "Só as diferenças", nas três comparações.
- `python3 ferramentas/checa_tarefas.py URL` testa tudo isso, inclusive se cada trecho que a busca pode oferecer existe na ficha.
- `ferramentas/checa_respostas.py URL_BASE`: respostas da busca (equivalências recalculadas, doses lidas, gravidade e filtros).
- `ferramentas/checa_desenhos.py URL_BASE`: desenhos dos medicamentos (toda cor e forma dos dados, encaixe e cor de cada dose nas 124 fichas).

## Biblioteca de materiais e celular (fase 3)

- `src/app/41-materiais.js`: a biblioteca Psicoeducação e materiais (fichas de psicoeducação, folhas de psicoterapia e de intervenção, instrumentos só indicados e o cartão de cada fármaco), com miniaturas que são a própria folha reduzida, filtros (Para quem, Tipo, Condição, Origem), a página de cada material (`#material-<id>`, com Imprimir e Copiar link) e a faixa "Para entregar ao paciente" (condição, ficha, psicoterapia e intervenção).
  - Endereços: `#material-psico-<condição>--<id>` (psicoeducação), `#material-<abordagem>--<id>` (psicoterapia ou intervenção), `#material-farmaco-<id>` (cartão de 1 página do fármaco). O antigo `#psico-...` leva ao novo.
  - Campo `tipo` nos materiais de psicoterapia e intervenção (`materiais[].tipo`) e nas fichas de psicoeducação; ver `relatorios/campos-novos.md`.
- `src/app/03-areas.js`: carrega o detalhe de cada área quando a página precisa (`areasDaRota`), mostra "Carregando" ou uma mensagem com "Tentar de novo" sem internet, e baixa as outras áreas em segundo plano.
- `src/estilos/65-materiais.css`: biblioteca, página do material, faixa de entrega e o celular (ações da ficha em uma linha, dose na primeira tela).

## Valores permitidos

- `gravidade`: contraindicada, grave, moderada, leve.
- `populacoes.*.nivel`: preferencial, aceitavel, cautela, evitar, contraindicado.
- `indicacoes.*.status`: anvisa, off_label.
- `comercializacao`: disponivel, restrito, nao_comercializado.
- `perfil`: 0 a 3 para sedacao, peso, metabolico, sexual, anticolinergico, hipotensao, qt, eps, prolactina, serotoninergico, convulsao, sangramento, depressao_respiratoria, dependencia, insonia. Esses números alimentam filtros, radar e verificador de interações.
- `farmacocinetica.cyp`: `substrato` (vias principais), `substrato_menor`, `inibe` e `induz` com força forte, moderado ou fraco.
- `aparencia.formato`: redondo, oblongo, oval, capsula, losango, triangular, pentagonal, quadrado, gotas, solucao, ampola, seringa, adesivo, spray, goma, pastilha, sublingual. Sem `cor`, o desenho sai neutro e tracejado.
- Texto entre `**asteriscos**` aparece em negrito.
- `marcadores` usados pelo motor: imao_irreversivel, imao_reversivel, inibidor_mao_outro, simpaticomimetico, agonista_opioide, antagonista_opioide, antagonista_d2, agonista_dopaminergico, colinergico, triptano, alcool, aine, anticoagulante, betabloqueador, eleva_litio, reduz_litio, hiponatremia, hipocalemia, bradicardia, mielotoxico, janela_estreita, substrato_sensivel, contraceptivo, carbapenemico, indutor_forte, inibidor_3a4_forte, inibidor_1a2_forte, inibidor_2d6_forte.
- `efeito_aumento` e `efeito_reducao`: frase curta exibida quando outro fármaco eleva ou reduz os níveis deste.
- Pares em `interacoes-pares.json` aceitam listas no seletor (`id:a,b,c`), `canal` (mecanismo exibido no verificador) e `pk: true` quando descrevem interação farmacocinética; nesse caso substituem o alerta farmacocinético automático do mesmo par.

## Página inicial

`src/app/06-inicio.js` e `src/estilos/35-inicio.css`. As seis perguntas estão em `PQ_D`: cada uma tem `frase` (a pergunta, com os campos feitos por `pqSel`) e `resp` (a resposta). As respostas usam as mesmas funções da busca, do verificador, das equivalências e das trocas; para corrigir uma resposta, corrija o dado ou a regra, não a página. `PQ` guarda o par mostrado ao abrir. `PQ_AUTO` e `PQ_FAM` dizem quem responde cada escala. "Continuar" e "Favoritos" só aparecem quando há o que mostrar.

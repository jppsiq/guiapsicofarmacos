# Divergências numéricas unificadas

Procurei, em todas as fichas, condições e textos de apoio, o mesmo número clínico escrito de formas diferentes (dose máxima, idade de corte, faixa de dose). A regra foi seguir a bula brasileira citada na própria ficha.

## O que foi unificado

### Citalopram: idade a partir da qual o teto cai para 20 mg/dia

A ficha (campo "Dose máxima", fonte Bula Cipramil, Anvisa) diz **acima de 65 anos**. Quatro textos diziam 60 anos, que é o corte da FDA. Passaram a dizer 65 anos:

| Onde | Antes | Depois |
|---|---|---|
| Ficha do citalopram, "Em resumo", item 2 | 20 mg/dia acima de 60 anos | 20 mg/dia acima de 65 anos |
| Ficha do citalopram, "Indicações", Depressão | 20 a 40 mg/dia (20 mg acima de 60 anos) | 20 a 40 mg/dia (20 mg acima de 65 anos) |
| Condição "Agitação na demência" (texto curto) | máximo de 20 mg acima de 60 anos | máximo de 20 mg acima de 65 anos |
| Condição "Agitação na demência" (texto da revisão) | máximo de 20 mg acima de 60 anos | máximo de 20 mg acima de 65 anos |

Arquivos: `dados/complementos/01-antidepressivos.json`, `dados/usos/01-antidepressivos.json`, `dados/usos/condicoes/25-clinica-neuro.json`, `dados/usos/condicoes/45-rev-neuro.json`.

## O que ficou como estava, de propósito

- **Notas do Stahl sobre o citalopram** continuam com 60 anos. São paráfrase do Stahl, que segue a FDA, e uma delas já explica: "critério da FDA; a bula brasileira usa 65 anos para idosos". Mudar o número ali deixaria a citação infiel à fonte.
- **Lítio, valproato, carbamazepina e clozapina**: as faixas de nível sérico e de dose diferem entre seções, mas cada uma se refere a um contexto diferente (fase aguda, manutenção, idosos, alvo por indicação). Não são divergências.
- Nenhuma outra diferença numérica apareceu entre a dose máxima da ficha e os textos de indicação, resumo e condições.

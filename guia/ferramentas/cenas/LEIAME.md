# Desenhos de pessoas e do cérebro

Scripts que geram `dados/figuras/cenas.json`. Não rodam no build: só são necessários para criar ou refazer um desenho.

- `corpo.py`: malha, medidas e esqueleto do MakeHuman (domínio público, CC0; pacote npm `makehuman-data`); `cena.py` posa pessoas e objetos; `cenas.py` tem uma função por cena.
- `traco.py`: transforma a cena em contornos SVG. `cerebro.py`, `fatias.py` e `snc.py`: superfícies fsaverage e modelo MNI ICBM 152 (pacote `nilearn`). `neuro.py`: neurônio piramidal.
- `exporta.py [nomes]`: grava as cenas pedidas (sem nomes, todas) no JSON. `cenas.py saida.png nome1 nome2`: prévia.

Os caminhos dos dados de origem estão no começo de cada arquivo e precisam ser ajustados.

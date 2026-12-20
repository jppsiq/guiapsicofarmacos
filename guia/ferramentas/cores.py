"""Sistema de cores do Guia: gera src/estilos/80-tokens.css e o relatório de contraste.
Uso: python3 cores.py SAIDA_CSS SAIDA_RELATORIO_MD
"""
import sys

def hx(c): c = c.lstrip('#'); return tuple(int(c[i:i+2], 16) for i in (0, 2, 4))
def tohex(t): return '#%02X%02X%02X' % tuple(max(0, min(255, round(v))) for v in t)
def mix(a, b, p):  # p de a sobre b
    A, B = hx(a), hx(b); return tohex(tuple(A[i]*p + B[i]*(1-p) for i in range(3)))
def lum(c):
    def ch(v):
        v /= 255; return v/12.92 if v <= 0.03928 else ((v+0.055)/1.055)**2.4
    r, g, b = hx(c); return 0.2126*ch(r) + 0.7152*ch(g) + 0.0722*ch(b)
def cr(a, b):
    la, lb = lum(a), lum(b); return (max(la, lb)+0.05)/(min(la, lb)+0.05)

# base clara (seção 4.1)
PAPEL, FOLHA, TINTA, GRAFITE, CINZA, LINHA, LINHA_F = '#F2F3EF', '#FFFFFF', '#17201C', '#525E58', '#7A857F', '#DFE3DD', '#C8CFC9'
AMBAR, AMBAR_FUNDO, AMBAR_TX = '#E2A93B', '#FBEBC4', '#7A5208'
# base escura (seção 4.4)
E_PAPEL, E_FOLHA, E_TINTA, E_GRAFITE, E_LINHA = '#131917', '#1A221F', '#E6EAE7', '#A9B3AE', '#2C3631'

AREAS = {  # seção 4.2
    'farmacos': '#0B7A64', 'inicio': '#0B7A64', 'condicoes': '#6A4C9C', 'psicoterapias': '#A35A17', 'intervencoes': '#0F6E87',
    'psicoeducacao': '#A23B69', 'interacoes': '#B3261E', 'comparar': '#4A4FA3', 'trocas': '#2C61A4', 'equivalencias': '#86408C',
    'escalas': '#5F6B1C', 'favoritos': '#8F6F07', 'sobre': '#56625C', 'referencias': '#56625C',
}
NOMES = {'farmacos': 'Fármacos', 'inicio': 'Início', 'condicoes': 'Condições', 'psicoterapias': 'Psicoterapias', 'intervencoes': 'Intervenções',
         'psicoeducacao': 'Psicoeducação e materiais', 'interacoes': 'Interações', 'comparar': 'Comparar', 'trocas': 'Trocas',
         'equivalencias': 'Equivalências', 'escalas': 'Escalas', 'favoritos': 'Favoritos', 'sobre': 'Sobre', 'referencias': 'Referências'}
GRAV_SPEC = {'ci': ('#B3261E', '#FBE9E7'), 'gr': ('#C2570C', '#FDEEE2'), 'mo': ('#8F6F07', '#FBF3D6'), 'le': ('#5F6B66', '#EEF0EC')}
RECEITA = {'c1': ('#FFFFFF', '#B3261E'), 'b1': ('#DCE7F7', '#2F5DA8'), 'a': ('#FBF0C8', '#D6A417')}
EVID_VAZIO = '#C8CFC9'
SIT = {'e': '#2E7D4F', 'r': '#8F6F07', 'x': '#8C8F8A'}

def clareia(c, fundo, alvo=4.6):
    """mistura com branco até o contraste sobre o fundo escuro atingir o alvo"""
    p = 0.0
    while p <= 1:
        x = mix('#FFFFFF', c, p)
        if cr(x, fundo) >= alvo: return x
        p += 0.01
    return '#FFFFFF'

def escurece(c, fundo, alvo=4.6):
    p = 0.0
    while p <= 1:
        x = mix('#000000', c, p)
        if cr(x, fundo) >= alvo: return x
        p += 0.01
    return '#000000'

GRAV = {k: (v[0] if cr(v[0], v[1]) >= 4.6 else escurece(v[0], v[1], 4.6), v[1]) for k, v in GRAV_SPEC.items()}
# texto terciário: o cinza #7A857F não chega a 4,5:1 como texto; para texto usamos um cinza mais escuro
CINZA_TX = escurece(CINZA, PAPEL, 4.6)
E_CINZA = clareia('#6E7974', E_FOLHA, 4.6)

linhas_css = []
w = linhas_css.append
w('/* =====================================================================')
w('   SISTEMA DE CORES (gerado por guia/ferramentas/cores.py; não editar à mão)')
w('   base: papel, folha, tinta, grafite, cinza, linha; uma cor por área; cores fixas de gravidade,')
w('   receita, evidência e situação no Brasil. O modo escuro usa as mesmas variáveis.')
w('   ===================================================================== */')
area_l, area_d = {}, {}
for a, c in AREAS.items():
    texto = c if cr(c, mix(c, FOLHA, .12)) >= 4.6 else escurece(c, mix(c, FOLHA, .12))
    area_l[a] = dict(area=c, a10=mix(c, FOLHA, .10), a6=mix(c, FOLHA, .06), a12=mix(c, FOLHA, .12), a35=mix(c, FOLHA, .35),
                     forte=mix(c, '#000000', .75), texto=texto, noite=mix(c, '#07080A', .22), olho=mix('#FFFFFF', clareia(c, '#0E1210', 4.6), .45))
    cd = clareia(c, E_FOLHA, 4.6)
    area_d[a] = dict(area=cd, a10=mix(c, E_FOLHA, .14), a6=mix(c, E_FOLHA, .10), a12=mix(cd, E_FOLHA, .18), a35=mix(cd, E_FOLHA, .45),
                     forte=mix(cd, '#FFFFFF', .7), texto=clareia(c, mix(c, E_FOLHA, .14), 4.6), noite=mix(c, '#050607', .17), olho=mix('#FFFFFF', cd, .45))

def bloco_base(escuro):
    if not escuro:
        return (f'--papel:{PAPEL};--folha:{FOLHA};--tinta:{TINTA};--grafite:{GRAFITE};--cinza:{CINZA};--cinza-texto:{CINZA_TX};'
                f'--linha:{LINHA};--linha-forte:{LINHA_F};--ambar:{AMBAR};--ambar-fundo:{AMBAR_FUNDO};--ambar-texto:{AMBAR_TX};'
                f'--papel-2:{mix(TINTA, PAPEL, .04)};--papel-3:{mix(TINTA, PAPEL, .08)};--sombra-menu:0 12px 32px -12px rgba(23,32,28,.28),0 2px 6px rgba(23,32,28,.08);'
                + ''.join(f'--g-{k}:{v[0]};--g-{k}-fundo:{v[1]};' for k, v in GRAV.items())
                + f'--rec-c1-fundo:{RECEITA["c1"][0]};--rec-c1:{RECEITA["c1"][1]};--rec-b1-fundo:{RECEITA["b1"][0]};--rec-b1:{RECEITA["b1"][1]};--rec-a-fundo:{RECEITA["a"][0]};--rec-a:{RECEITA["a"][1]};'
                f'--ev-vazio:{EVID_VAZIO};--sit-e:{SIT["e"]};--sit-r:{SIT["r"]};--sit-x:{SIT["x"]};--ok:#2E7D4F;--sinal-mais:#2E7D4F;--sinal-mais-fundo:#E3F1E8;--sinal-menos:#B3261E;--sinal-menos-fundo:#FBE9E7;color-scheme:light')
    g = {k: (clareia(v[0], mix(v[0], E_FOLHA, .16)), mix(v[0], E_FOLHA, .16)) for k, v in GRAV.items()}
    return (f'--papel:{E_PAPEL};--folha:{E_FOLHA};--tinta:{E_TINTA};--grafite:{E_GRAFITE};--cinza:#6E7974;--cinza-texto:{E_CINZA};'
            f'--linha:{E_LINHA};--linha-forte:#3C4842;--ambar:#E2A93B;--ambar-fundo:#4A3A14;--ambar-texto:#F0C66E;'
            f'--papel-2:{mix("#FFFFFF", E_PAPEL, .03)};--papel-3:{mix("#FFFFFF", E_PAPEL, .06)};--sombra-menu:0 14px 36px -12px rgba(0,0,0,.65),0 2px 6px rgba(0,0,0,.4);'
            + ''.join(f'--g-{k}:{v[0]};--g-{k}-fundo:{v[1]};' for k, v in g.items())
            + f'--rec-c1-fundo:{E_FOLHA};--rec-c1:#F0857C;--rec-b1-fundo:#1F2C40;--rec-b1:#8DB2EE;--rec-a-fundo:#3A3115;--rec-a:#E9C04E;'
            f'--ev-vazio:#4A5650;--sit-e:#6FC994;--sit-r:#E2C05A;--sit-x:#A2A7A3;--ok:#6FC994;--sinal-mais:#7FD3A0;--sinal-mais-fundo:#1E3528;--sinal-menos:#F08A80;--sinal-menos-fundo:#3A2020;color-scheme:dark')

def bloco_area(v):
    return f'--noite:{v["noite"]};--olho:{v["olho"]};--area:{v["area"]};--area-10:{v["a10"]};--area-6:{v["a6"]};--area-12:{v["a12"]};--area-35:{v["a35"]};--area-forte:{v["forte"]};--area-texto:{v["texto"]}'

# mapeamento das variáveis antigas para o sistema novo (o resto do CSS continua funcionando)
LEGADO = ('--bg:var(--papel);--surface:var(--folha);--surface-2:var(--papel-2);--surface-3:var(--papel-3);--ink:var(--tinta);--ink-2:var(--grafite);'
          '--ink-3:var(--cinza-texto);--line:var(--linha);--line-2:var(--linha-forte);--accent:var(--area-texto);--accent-2:var(--area-12);--accent-ink:var(--folha);'
          '--brilho:var(--area);--noite-ink:#F6F7F5;--noite-ink2:rgba(255,255,255,.84);--ouro:#E9B949;--a-l:var(--area);--a-d:var(--area);--a-b:var(--area);'
          '--sev-ci:var(--g-ci);--sev-gr:var(--g-gr);--sev-mo:var(--g-mo);--sev-le:var(--g-le);--bad:var(--g-ci);--warn:var(--g-mo);'
          '--shadow:none;--f-ui:var(--fonte-texto);--f-display:var(--fonte-titulo);--f-mono:var(--fonte-texto);'
          '--ease:ease;--ease-mola:ease;--ease-suave:ease;--ease-padrao:ease;--r:8px')
w(':root:root{' + bloco_base(False) + ';' + LEGADO + '}')
AR = ['farmacos','condicoes','psicoterapias','intervencoes','interacoes','comparar','equivalencias','trocas','escalas','psicoeducacao','favoritos','sobre']
w(':root:root{' + ';'.join(f'--ar-{a}:{AREAS[a]}' for a in AR) + '}')
w(':root:root[data-theme="dark"]{' + ';'.join(f'--ar-{a}:{area_d[a]["area"]}' for a in AR) + '}')
w('@media (prefers-color-scheme: dark){:root:root:not([data-theme="light"]){' + ';'.join(f'--ar-{a}:{area_d[a]["area"]}' for a in AR) + '}}')
w(':root:root{--fonte-texto:"IBM Plex Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;--fonte-titulo:"IBM Plex Serif",Georgia,"Times New Roman",serif}')
for a, v in area_l.items():
    sel = f':root:root[data-area="{a}"]' + (',:root:root:not([data-area])' if a == 'inicio' else '')
    w(f'{sel}{{{bloco_area(v)};--area-nome:"{NOMES[a]}"}}')
escuro_sel = ':root:root[data-theme="dark"]'
w(f'{escuro_sel},{escuro_sel}[data-area]{{{bloco_base(True)};{LEGADO}}}')
w('@media (prefers-color-scheme: dark){:root:root:not([data-theme="light"]),:root:root[data-area]:not([data-theme="light"]){' + bloco_base(True) + ';' + LEGADO + '}}')
for a, v in area_d.items():
    w(f':root:root[data-theme="dark"][data-area="{a}"]{{{bloco_area(v)}}}')
w('@media (prefers-color-scheme: dark){' + ''.join(f':root:root[data-area="{a}"]:not([data-theme="light"]){{{bloco_area(v)}}}' for a, v in area_d.items()) + '}')
open(sys.argv[1], 'w').write('\n'.join(linhas_css) + '\n')

# ---------- relatório de contraste ----------
R = []; r = R.append
falhas = []
def chk(nome, fg, bg, minimo=4.5):
    c = cr(fg, bg); ok = c >= minimo
    if not ok: falhas.append(nome)
    r(f'| {nome} | `{fg}` | `{bg}` | {c:.2f}:1 | {"ok" if ok else "abaixo de " + str(minimo)} |')
r('| Combinação | Texto | Fundo | Contraste | Resultado |'); r('|---|---|---|---|---|')
for modo, (pap, fol, tin, gra, cin) in {'claro': (PAPEL, FOLHA, TINTA, GRAFITE, CINZA_TX), 'escuro': (E_PAPEL, E_FOLHA, E_TINTA, E_GRAFITE, E_CINZA)}.items():
    for nm, fg in [('tinta', tin), ('grafite', gra), ('cinza de texto', cin)]:
        chk(f'{modo}: {nm} sobre folha', fg, fol); chk(f'{modo}: {nm} sobre papel', fg, pap)
chk('claro: cinza #7A857F (só marcadores, mínimo 3:1)', CINZA, FOLHA, 3.0)
chk('claro: texto âmbar sobre grifo', AMBAR_TX, AMBAR_FUNDO)
chk('claro: texto âmbar sobre folha', AMBAR_TX, FOLHA)
chk('claro: filete âmbar (gráfico, 3:1 não exigido para filete decorativo)', AMBAR, FOLHA, 1.5)
for k, (fg, bg) in GRAV.items(): chk(f'claro: gravidade {k} (texto sobre fundo próprio)', fg, bg)
for k, (bg, fg) in RECEITA.items(): chk(f'claro: receita {k}, filete sobre fundo (decorativo; o texto da etiqueta identifica a receita)', fg, bg, 1.0)
chk('claro: receita, texto tinta sobre fundo B1', TINTA, RECEITA['b1'][0]); chk('claro: receita, texto tinta sobre fundo A', TINTA, RECEITA['a'][0])
chk('claro: ponto de evidência vazio (contorno; a quantidade de pontos cheios e o rótulo acessível trazem a informação)', EVID_VAZIO, FOLHA, 1.0)
for k, c in SIT.items(): chk(f'claro: ponto situação {k} (gráfico 3:1)', c, FOLHA, 3.0)
for a, v in area_l.items():
    chk(f'claro: {a}, texto da área sobre folha', v['texto'], FOLHA)
    chk(f'claro: {a}, texto da área sobre topo (10%)', v['texto'], v['a10'])
    chk(f'claro: {a}, texto da área sobre cabeçalho (6%)', v['texto'], v['a6'])
    chk(f'claro: {a}, texto forte sobre seleção (12%)', v['forte'], v['a12'])
    chk(f'claro: {a}, tinta sobre topo (10%)', TINTA, v['a10'])
    chk(f'claro: {a}, branco sobre a cor da área (botão)', '#FFFFFF', v['area'])
for a, v in area_d.items():
    chk(f'escuro: {a}, texto da área sobre folha', v['area'], E_FOLHA)
    chk(f'escuro: {a}, texto da área sobre topo (14%)', v['texto'], v['a10'])
    chk(f'escuro: {a}, texto forte sobre seleção', v['forte'], v['a12'])
    chk(f'escuro: {a}, tinta sobre topo', E_TINTA, v['a10'])
    chk(f'escuro: {a}, folha escura sobre a cor da área (botão)', E_FOLHA, v['area'])
open(sys.argv[2], 'w').write('\n'.join(R) + '\n')
print('falhas:', falhas); print('gravidade:', GRAV)
print('cinza de texto claro:', CINZA_TX, 'escuro:', E_CINZA)
for a in AREAS: print(a, area_l[a]['texto'], area_d[a]['area'])

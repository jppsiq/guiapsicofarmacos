"""Checagens automáticas: contagens (10.1) e testes de busca (10.2), com o navegador sem tela.
Uso: python3 checa.py BASE_URL [--saida arquivo.md]"""
import asyncio, json, sys, argparse
from playwright.async_api import async_playwright

TESTES = [  # consulta, ids ou títulos esperados entre os primeiros, posição máxima
    ('li', ['far:litio'], 1), ('lit', ['far:litio'], 1), ('lít', ['far:litio'], 1),
    ('esc', ['far:escitalopram'], 1), ('flu', ['far:fluoxetina', 'far:fluvoxamina'], 2), ('ari', ['far:aripiprazol'], 1),
    ('cl', ['far:clozapina', 'far:clonazepam', 'far:clonidina', 'far:clomipramina'], 4),
    ('clo', ['far:clozapina', 'far:clonazepam', 'far:clonidina', 'far:clomipramina'], 4),
    ('ser', ['far:sertralina'], 1), ('que', ['far:quetiapina'], 1),
    ('dep', ['cond:Depressão'], 3), ('ins', ['cond:Insônia'], 3),
    ('QT', ['sigla'], 3), ('TOC', ['cond:TOC'], 2),
    ('lítio renal', ['sec:#ficha-litio~populacoes~renal'], 2),
    ('clozapina fluvoxamina', ['itx'], 1), ('sertralna', ['far:sertralina'], 1),
]

JS = r"""
(q)=>{ const M=window.guiaBusca.monta(q); const l=[];
  M.topo.forEach(it=>l.push({k:it.acao&&it.acao.startsWith('itx')?'itx':'topo',h:it.href||it.acao,t:it.html.replace(/<\/?mark[^>]*>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}));
  ['farm','sec','cond','ter','mat','fer'].forEach(g=>(M.grupos[g]||[]).forEach(it=>l.push({k:g,h:it.href||it.acao||'',t:it.html.replace(/<\/?mark[^>]*>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()})));
  return {lista:l,total:M.total,comp:M.comp}; }
"""

def casa(item, alvo):
    if alvo == 'itx': return item['k'] == 'itx'
    if alvo == 'sigla': return True if item['k'] in ('fer', 'cond', 'farm') and ('QT' in item['t'] or 'QTc' in item['t']) else False
    tipo, v = alvo.split(':', 1)
    if tipo == 'far': return item['k'] == 'farm' and item['h'].split('~')[0] == '#ficha-' + v
    if tipo == 'cond': return item['k'] == 'cond' and item['t'].startswith(v)
    if tipo == 'sec': return item['k'] == 'sec' and item['h'] == v
    return False

async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('base'); ap.add_argument('--saida', default=None); a = ap.parse_args()
    out = []; falhas = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page()
        erros = []
        pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(a.base + '/index.html'); await pg.wait_for_timeout(1500)
        # contagens
        cont = await pg.evaluate("""()=>{ const D=JSON.parse(document.getElementById('dados').textContent); const IV=JSON.parse(document.getElementById('dados-intervencoes')?document.getElementById('dados-intervencoes').textContent:'{}');
          return {farmacos:D.farmacos.length, classes:D.classes.length, condicoes:Object.keys(D.condicoes).length, psicoterapias:D.psicoterapias.modulos.length,
            intervencoes:(IV.fichas||[]).length, psicoeducacao:Object.values(D.psicoeducacao).reduce((s,l)=>s+l.length,0), pares:D.pares.length}; }""")
        if not cont.get('intervencoes'):
            cont['intervencoes'] = await pg.evaluate("()=>window.guiaContagem?window.guiaContagem().intervencoes:0")
        await pg.evaluate("location.hash='sobre'"); await pg.wait_for_timeout(500)
        esc = await pg.evaluate("""()=>{ const a=[...document.querySelectorAll('.sb-conta a')].find(x=>x.getAttribute('href')==='#escalas'); return a?+a.querySelector('b').textContent:0; }""")
        cont['escalas'] = esc
        ESPERADO = {'farmacos': 124, 'classes': 8, 'condicoes': 71, 'psicoterapias': 21, 'intervencoes': 25, 'escalas': 47, 'psicoeducacao': 266, 'pares': 167}
        out.append('## Contagens\n\n| Item | Esperado | Encontrado | |\n|---|---|---|---|')
        for k, v in ESPERADO.items():
            ok = cont.get(k) == v; falhas += not ok
            out.append(f'| {k} | {v} | {cont.get(k)} | {"ok" if ok else "FALHOU"} |')
        out.append('\n## Busca\n\n| Consulta | Esperado | Primeiros itens da lista | |\n|---|---|---|---|')
        for q, alvos, pos in TESTES:
            r = await pg.evaluate(JS, q)
            l = r['lista']
            ok = all(any(casa(it, al) for it in l[:pos + (len(alvos) - 1 if pos == 1 else 0)]) for al in alvos)
            falhas += not ok
            prim = ' · '.join(f"{it['t'][:38]}" for it in l[:4])
            out.append(f'| `{q}` | {", ".join(alvos)} (até a posição {pos}) | {prim} | {"ok" if ok else "FALHOU"} |')
        out.append('\nErros de página: ' + (', '.join(erros) if erros else 'nenhum'))
        await b.close()
    texto = '\n'.join(out)
    print(texto); print('\nFALHAS:', falhas)
    if a.saida: open(a.saida, 'w').write(texto + '\n')

asyncio.run(main())

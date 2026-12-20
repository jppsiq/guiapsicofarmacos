"""Capturas de tela do Guia em navegador sem tela.
Uso: python3 shots.py BASE_URL OUT_DIR [--rotas r1,r2] [--larguras 1440,390] [--temas light,dark] [--full]
Salva OUT_DIR/<rota>_<largura>_<tema>.png e OUT_DIR/console.json com erros do console.
"""
import sys, json, os, asyncio, argparse
from playwright.async_api import async_playwright

ROTAS_PADRAO = [
    'inicio', 'lista', 'ficha-citalopram', 'ficha-litio', 'ficha-clozapina', 'ficha-quetiapina', 'ficha-clonazepam',
    'condicoes', 'condicao-toc', 'psicoterapias', 'psicoterapias-indicar', 'psicoterapia-tcc', 'intervencoes', 'intervencao-ect',
    'psicoeducacao', 'interacoes', 'comparar', 'trocas', 'equivalencias', 'escalas', 'favoritos', 'sobre'
]

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('base'); ap.add_argument('out')
    ap.add_argument('--rotas', default=None)
    ap.add_argument('--larguras', default='1440,390')
    ap.add_argument('--temas', default='light,dark')
    ap.add_argument('--full', action='store_true')
    ap.add_argument('--prep', default='')  # JS extra antes do carregamento
    ap.add_argument('--espera', type=int, default=700)
    a = ap.parse_args()
    rotas = a.rotas.split(',') if a.rotas else ROTAS_PADRAO
    os.makedirs(a.out, exist_ok=True)
    erros = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for w in [int(x) for x in a.larguras.split(',')]:
            for tema in a.temas.split(','):
                ctx = await b.new_context(viewport={'width': w, 'height': 900 if w > 600 else 844}, device_scale_factor=1,
                                          color_scheme='dark' if tema == 'dark' else 'light', reduced_motion='reduce')
                await ctx.add_init_script(f"""try{{localStorage.setItem('gpf.aviso_ok','true');localStorage.setItem('gpf.tema',JSON.stringify('{tema}'));{a.prep}}}catch(e){{}}""")
                page = await ctx.new_page()
                log = []
                page.on('console', lambda m, log=log: log.append(m.type + ': ' + m.text) if m.type in ('error',) else None)
                page.on('pageerror', lambda e, log=log: log.append('pageerror: ' + str(e)))
                await page.goto(a.base + '/index.html', wait_until='load')
                await page.wait_for_timeout(1200)
                for r in rotas:
                    log.clear()
                    await page.evaluate(f"location.hash={json.dumps(r)}")
                    await page.wait_for_timeout(a.espera)
                    await page.evaluate("window.scrollTo(0,0)")
                    await page.wait_for_timeout(150)
                    nome = f"{r.replace('/', '_')}_{w}_{tema}.png"
                    await page.screenshot(path=os.path.join(a.out, nome), full_page=a.full)
                    if log: erros[nome] = list(log)
                await ctx.close()
        await b.close()
    json.dump(erros, open(os.path.join(a.out, 'console.json'), 'w'), ensure_ascii=False, indent=1)
    print('capturas:', len(os.listdir(a.out)) - 1, 'com erro:', len(erros))

asyncio.run(main())

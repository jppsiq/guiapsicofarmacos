"""Checagens de teclado, impressão e modo sem internet. Uso: python3 checa_extra.py BASE_URL PASTA_SAIDA"""
import asyncio, sys, os
from playwright.async_api import async_playwright
BASE, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
res = []
def ok(nome, cond, det=''):
    res.append(f'| {nome} | {"ok" if cond else "FALHOU"} | {det} |')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 1280, 'height': 860})
        await ctx.add_init_script("localStorage.setItem('gpf.aviso_ok','true')")
        pg = await ctx.new_page(); erros = []
        pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto(BASE + '/index.html#sobre'); await pg.wait_for_timeout(1200)
        # teclado: / abre a busca
        await pg.keyboard.press('/'); await pg.wait_for_timeout(200)
        ok('Tecla / põe o foco na busca', await pg.evaluate("document.activeElement.id==='q'"))
        await pg.keyboard.press('Escape'); await pg.evaluate("document.activeElement.blur()")
        await pg.keyboard.press('Control+k'); await pg.wait_for_timeout(200)
        ok('Ctrl K põe o foco na busca', await pg.evaluate("document.activeElement.id==='q'"))
        await pg.keyboard.type('ser'); await pg.wait_for_timeout(250)
        exp = await pg.evaluate("document.getElementById('q').getAttribute('aria-expanded')")
        ok('Lista abre a partir de 2 letras, sem trocar de página', exp == 'true' and await pg.evaluate("location.hash") == '#sobre')
        await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(100)
        ad = await pg.evaluate("document.getElementById(document.getElementById('q').getAttribute('aria-activedescendant')).textContent")
        ok('Seta para baixo destaca o segundo item', 'Quetiapina' in ad or 'quetiapina' in ad.lower(), ad[:40])
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(500)
        ok('Enter abre o item destacado', await pg.evaluate("location.hash") == '#ficha-quetiapina', await pg.evaluate("location.hash"))
        await pg.click('#q'); await pg.keyboard.type('lit'); await pg.wait_for_timeout(200); await pg.keyboard.press('Escape')
        ok('Esc fecha a lista', await pg.evaluate("document.getElementById('q').getAttribute('aria-expanded')") == 'false')
        # menu Ferramentas por teclado
        await pg.focus('#nav-fer-b'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(150)
        ok('Menu Ferramentas abre pelo teclado', await pg.evaluate("!document.getElementById('nav-fer-p').hidden"))
        await pg.keyboard.press('Escape')
        # impressão: a página da ficha em mídia de impressão
        await pg.evaluate("location.hash='ficha-litio'"); await pg.wait_for_timeout(600)
        await pg.emulate_media(media='print')
        await pg.pdf(path=f'{OUT}/ficha-litio-impressao.pdf', format='A4')
        topo = await pg.evaluate("getComputedStyle(document.querySelector('.top')).display")
        ok('Impressão da ficha: topo e navegação escondidos', topo == 'none', 'PDF salvo')
        await pg.emulate_media(media='screen')
        # PDF completo e cartão de 1 página: os botões chamam window.print; trocamos por um registro
        await pg.evaluate("window.__imp=0; window.print=()=>{window.__imp++;}")
        bts = await pg.evaluate("[...document.querySelectorAll('button,a')].filter(x=>/Cartão|PDF completo|Imprimir/.test(x.textContent)).map(x=>x.textContent.trim()).slice(0,4)")
        for t in bts:
            await pg.evaluate("t=>{ const x=[...document.querySelectorAll('button,a')].find(y=>y.textContent.trim()===t); if(x) x.click(); }", t)
            await pg.wait_for_timeout(700)
            await pg.evaluate("window.dispatchEvent(new Event('afterprint'))")
        ok('Ficha: botões de impressão chamam a impressão', await pg.evaluate("window.__imp") >= 1, ', '.join(bts))
        # folha de psicoeducação
        await pg.evaluate("location.hash='psico-manutencao-bipolar--litio-para-o-paciente'"); await pg.wait_for_timeout(700)
        await pg.evaluate("window.__imp=0; window.print=()=>{window.__imp++;}")
        await pg.evaluate("const b=document.getElementById('pe-print'); if(b) b.click();"); await pg.wait_for_timeout(500)
        ok('Folha de psicoeducação imprime', await pg.evaluate("window.__imp") >= 1)
        # folha de psicoterapia
        await pg.evaluate("location.hash='material-tcc--modelo-cognitivo'"); await pg.wait_for_timeout(900)
        await pg.evaluate("window.__imp=0; window.print=()=>{window.__imp++;}")
        await pg.evaluate("const b=[...document.querySelectorAll('button')].find(x=>/Imprimir/.test(x.textContent)); if(b) b.click();"); await pg.wait_for_timeout(700)
        ok('Folha de psicoterapia imprime', await pg.evaluate("window.__imp") >= 1)
        # modo sem internet
        await pg.goto(BASE + '/index.html'); await pg.wait_for_timeout(2500)
        await pg.evaluate("navigator.serviceWorker.ready.then(()=>1)")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await ctx.set_offline(True)
        await pg.reload(); await pg.wait_for_timeout(1500)
        paginas = ['ficha-clozapina', 'condicoes', 'psicoterapia-dbt', 'intervencao-ect', 'interacoes']
        vistos = 0
        for r in paginas:
            await pg.evaluate(f"location.hash='{r}'"); await pg.wait_for_timeout(500)
            if await pg.evaluate("document.getElementById('main')&&document.getElementById('main').textContent.length>200"): vistos += 1
        ok('Sem internet: recarrega e abre 5 páginas', vistos == 5, f'{vistos} de 5')
        await ctx.set_offline(False)
        # sem internet, com áreas nunca abertas (o service worker baixa tudo na instalação)
        ctx2 = await b.new_context(viewport={'width': 1280, 'height': 900})
        await ctx2.add_init_script("try{localStorage.setItem('gpf.aviso_ok','true')}catch(e){}")
        p2 = await ctx2.new_page(); p2.on('pageerror', lambda e: erros.append(str(e)))
        await p2.goto(BASE + '/index.html#inicio'); await p2.wait_for_timeout(500)
        await p2.evaluate("navigator.serviceWorker.ready.then(()=>new Promise(r=>setTimeout(r,2500)))")
        await ctx2.set_offline(True)
        await p2.reload(); await p2.wait_for_timeout(1200)
        novas = ['condicao-toc', 'psicoterapia-tcc-toc', 'intervencao-emt-toc', 'material-psico-toc--o-que-e-toc', 'psicoterapias-decisao', 'referencias', 'ficha-litio']
        vistas = 0; falhas = []
        for r in novas:
            await p2.evaluate(f"location.hash='{r}'")
            try:
                await p2.wait_for_function("(()=>{const m=document.getElementById('main'); return m&&!m.querySelector('.area-espera')&&m.textContent.length>200})()", timeout=6000)
                if await p2.evaluate("!document.querySelector('.area-erro')"): vistas += 1
                else: falhas.append(r)
            except Exception: falhas.append(r)
        ok('Sem internet: abre áreas nunca visitadas', vistas == len(novas), f'{vistas} de {len(novas)} ' + ' '.join(falhas))
        await ctx2.close()
        ok('Sem erros de página nas checagens', not erros, '; '.join(erros)[:200])
        await b.close()
    txt = '| Checagem | Resultado | Detalhe |\n|---|---|---|\n' + '\n'.join(res)
    open(f'{OUT}/extra.md', 'w').write(txt + '\n'); print(txt)
asyncio.run(main())

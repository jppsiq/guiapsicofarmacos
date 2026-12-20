"""Testa os filtros em menus: URL, contagem, chips, Limpar, teclado e folha no celular."""
import asyncio, sys, json
from playwright.async_api import async_playwright
BASE=sys.argv[1]
async def main():
    falhas=[]; ok=lambda c,m: None if c else falhas.append(m)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg=await b.new_page(viewport={'width':1440,'height':900})
        erros=[]; pg.on('pageerror',lambda e: erros.append(str(e)))
        async def cnt(): return await pg.evaluate("(()=>{const e=document.querySelector('.fx-cnt');return e?e.textContent:''})()")
        # Fármacos
        await pg.goto(BASE+'/#lista'); await pg.wait_for_timeout(700)
        c0=await cnt(); print('lista:',c0); ok('124' in c0,'lista sem 124')
        await pg.goto(BASE+'/#lista?classe=antipsicoticos'); await pg.wait_for_timeout(700)
        c1=await cnt(); print('classe=antipsicoticos:',c1); ok(c1 and '124' not in c1,'filtro por URL não aplicou')
        chips=await pg.evaluate("document.querySelectorAll('.fx-chip').length"); ok(chips==1,f'chips={chips}')
        await pg.click('.fx-limpa'); await pg.wait_for_timeout(400)
        c2=await cnt(); ok('124' in c2,'Limpar não voltou a 124'); ok('?' not in pg.url,'URL não limpou: '+pg.url)
        # teclado no menu Classe
        await pg.focus('.fx-b'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
        ab=await pg.evaluate("!!document.querySelector('.fx-p:not([hidden])')"); ok(ab,'Enter não abriu menu')
        foc=await pg.evaluate("document.activeElement.className"); print('foco no menu:',foc)
        await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
        c3=await cnt(); print('após teclado:',c3, pg.url); ok('124' not in c3,'teclado não filtrou')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
        fe=await pg.evaluate("!document.querySelector('.fx-p:not([hidden])')"); ok(fe,'Esc não fechou')
        # Psicoterapias
        await pg.goto(BASE+'/#psicoterapias?cond=TOC'); await pg.wait_for_timeout(700)
        c4=await cnt(); print('psi cond=TOC:',c4); ok(c4 and '21' not in c4,'psi filtro TOC')
        await pg.goto(BASE+'/#psicoterapias?ev=A&fmt=grupo'); await pg.wait_for_timeout(700); print('psi ev=A fmt=grupo:',await cnt())
        await pg.goto(BASE+'/#intervencoes?sit=E'); await pg.wait_for_timeout(700)
        c5=await cnt(); print('iv sit=E:',c5); ok(c5 and '25' not in c5,'iv filtro situação')
        # busca interna no menu de condição
        await pg.goto(BASE+'/#psicoterapias'); await pg.wait_for_timeout(600)
        bs=await pg.query_selector_all('.fx-b'); await bs[0].click(); await pg.wait_for_timeout(200)
        q=await pg.query_selector('.fx-p:not([hidden]) .fx-pq')
        if q:
            await q.type('insô'); await pg.wait_for_timeout(200)
            vis=await pg.evaluate("[...document.querySelectorAll('.fx-p:not([hidden]) .fx-o')].filter(e=>!e.hidden).map(e=>e.textContent.trim()).slice(0,5)")
            print('busca no menu insô:',vis); ok(any('Insônia' in v for v in vis),'busca interna do menu falhou')
        else: falhas.append('menu de condição sem campo de busca')
        # celular: folha de filtros
        await pg.set_viewport_size({'width':390,'height':844}); await pg.goto(BASE+'/#lista'); await pg.wait_for_timeout(700)
        await pg.click('.fx-cel'); await pg.wait_for_timeout(300)
        folha=await pg.evaluate("!!document.querySelector('.fx-folha')"); ok(folha,'folha de filtros não abriu no celular')
        ok(not erros,'erros JS: '+'; '.join(erros))
        await b.close()
    print('FALHAS:',falhas if falhas else 'nenhuma')
asyncio.run(main())

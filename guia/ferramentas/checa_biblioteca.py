"""Biblioteca de materiais: contagens por filtro, endereço, miniaturas, link de cada material e faixas "Para entregar ao paciente"."""
import asyncio, sys
from playwright.async_api import async_playwright
BASE=sys.argv[1]
async def main():
    falhas=[]; ok=lambda c,m: None if c else falhas.append(m)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':1440,'height':900}); await ctx.add_init_script("try{localStorage.setItem('gpf.aviso_ok','true')}catch(e){}")
        pg=await ctx.new_page(); erros=[]; pg.on('pageerror',lambda e: erros.append(str(e)))
        cnt=lambda: pg.evaluate("(document.querySelector('#mat-fx .fx-cnt')||{}).textContent||''")
        await pg.goto(BASE+'/#psicoeducacao'); await pg.wait_for_timeout(1200)
        tot=await pg.evaluate("document.querySelectorAll('.mtc').length"); print('cartões:',tot, await cnt()); ok(tot==520+48+124,'total de cartões '+str(tot))
        await pg.wait_for_timeout(2500)
        minis=await pg.evaluate("document.querySelectorAll('.mt-mini.pronta').length"); print('miniaturas desenhadas (visíveis + margem):',minis); ok(minis>=6,'miniaturas não desenharam')
        for q,esp in [('tipo=plano',None),('tipo=cart%C3%A3o%20de%20bolso',15),('cond=TOC',None),('para=familia',None),('origem=intervencoes',31),('origem=externo',48),('origem=farmacos',124),('q=di%C3%A1rio%20do%20sono',None)]:
            await pg.goto(BASE+'/#psicoeducacao?'+q); await pg.wait_for_timeout(700)
            c=await cnt(); n=int(c.split()[0]) if c else -1; print(f'{q:32s} {c}'); ok(n>0,q+' sem resultado'); 
            if esp: ok(n==esp,f'{q}: esperado {esp}, veio {n}')
        # teclado no menu Tipo
        await pg.goto(BASE+'/#psicoeducacao'); await pg.wait_for_timeout(700)
        await pg.click('[data-fxlimpa]'); await pg.wait_for_timeout(500)
        await pg.focus('[data-fxm="tipo"]'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
        await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(500)
        print('teclado:',pg.url.split('#')[1], await cnt()); ok('tipo=' in pg.url,'menu Tipo pelo teclado')
        # cada tipo de material abre pelo próprio endereço
        for h in ['material-psico-toc--o-que-e-toc','material-tcc--modelo-cognitivo','material-ect--ect-orientacoes-paciente','material-farmaco-litio']:
            await pg.goto(BASE+'/#'+h); await pg.wait_for_timeout(1500)
            r=await pg.evaluate("({t:(document.querySelector('.pe-folha h1,.ps-mt-h h1,.cartao h1')||{}).textContent||'',c:!!document.querySelector('[data-copia]')})")
            print(h,'→',r); ok(r['t'] and r['c'],h+' não abriu a folha')
        # faixas
        for h in ['condicao-toc','ficha-litio','psicoterapia-tcc-toc','intervencao-ect']:
            await pg.goto(BASE+'/#'+h); await pg.wait_for_timeout(1500)
            n=await pg.evaluate("document.querySelectorAll('.entrega .entrega-i').length"); print(h,'faixa:',n); ok(1<=n<=3,h+' sem faixa')
        ok(not erros,'erros: '+'; '.join(erros))
        await b.close()
    print('FALHAS:',falhas or 'nenhuma')
asyncio.run(main())

"""Compara o texto das páginas entre o arquivo único (tudo embutido) e o site com dados por área.
Rotas que não esperam área nenhuma são abertas com os arquivos de área bloqueados: qualquer diferença
mostra um campo que faltou no essencial. Uso: python3 compara_areas.py URL_UNICO URL_SITE"""
import asyncio, sys, difflib
from playwright.async_api import async_playwright
SEM_AREA=['inicio','lista','lista?classe=antipsicoticos','psicoterapias','psicoterapias?cond=TOC','intervencoes','condicoes','favoritos','sobre','comparar','interacoes','trocas','equivalencias','psicoeducacao']
COM_AREA=['ficha-sertralina','ficha-litio','ficha-clozapina','ficha-quetiapina','condicao-toc','condicao-depressao','condicao-insonia','psicoterapia-dbt','psicoterapia-tcc','intervencao-ect','psicoterapias-decisao','psicoterapias-comparar','psicoterapias-farmacos','psicoterapias-materiais','intervencoes-decisao','intervencoes-comparar','intervencoes-preparo','intervencoes-materiais','intervencoes-figuras','referencias','psico-toc--toc-o-que-e','material-tcc--registro-pensamentos']
FAV="try{localStorage.setItem('gpf.aviso_ok','true');localStorage.setItem('gpf.fav',JSON.stringify(['clozapina','litio','psi:dbt','int:ect']));localStorage.setItem('gpf.cmp',JSON.stringify(['sertralina','escitalopram']));localStorage.setItem('gpf.itx',JSON.stringify(['clozapina','fluvoxamina']));}catch(e){}"
async def texto(b,url,rota,bloqueia):
    ctx=await b.new_context(viewport={'width':1440,'height':900},service_workers='block'); await ctx.add_init_script(FAV)
    if bloqueia: await ctx.route('**/dados/*.json',lambda r: r.abort())
    pg=await ctx.new_page(); erros=[]; pg.on('pageerror',lambda e: erros.append(str(e)))
    await pg.goto(url+'#'+rota); await pg.wait_for_timeout(1200)
    t=await pg.evaluate("document.getElementById('main').innerText")
    await ctx.close(); return t,erros
async def main():
    U,S=sys.argv[1],sys.argv[2]; dif=0
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for rota in SEM_AREA+COM_AREA:
            a,ea=await texto(b,U,rota,False); c,ec=await texto(b,S,rota,rota in SEM_AREA)
            if a!=c or ea or ec:
                dif+=1; print('##',rota,'erros:',ea,ec)
                for l in list(difflib.unified_diff(a.split('\n'),c.split('\n'),lineterm='',n=0))[2:14]: print('   ',l[:160])
        await b.close()
    print('rotas com diferença:',dif)
asyncio.run(main())

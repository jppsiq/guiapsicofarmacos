"""Procura rolagem horizontal com a barra de rolagem visível (Windows). Uso: python3 checa_barra.py PORTA_LOCAL"""
import asyncio,sys
from playwright.async_api import async_playwright
R=['inicio','lista','equivalencias','comparar','psicoterapias','condicoes','condicao-depressao','psicoeducacao','sobre','ficha-litio','psicoterapia-tcc','trocas','interacoes','referencias','intervencoes-decisao']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],ignore_default_args=['--hide-scrollbars'])
        for port in sys.argv[1:]:
            for w in(1024,1280,1600):
                pg=await b.new_page(viewport={'width':w,'height':850});await pg.goto(f'http://localhost:{port}/index.html');await pg.wait_for_timeout(1200);L=[]
                for r in R:
                    await pg.evaluate("r=>{location.hash=r}",r);await pg.wait_for_timeout(250);x=await pg.evaluate("[document.documentElement.scrollWidth-document.documentElement.clientWidth,innerWidth-document.documentElement.clientWidth]")
                    if x[0]>0:L.append((r,x))
                print(port,w,L)
        await b.close()
asyncio.run(main())

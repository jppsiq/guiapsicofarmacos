"""Tempo até a primeira tela útil, com celular intermediário em 4G simulado (CPU 4x mais lenta; 4G lento: 1,6 Mbps e 150 ms,
ou 4G rápido: 9 Mbps e 60 ms). "Tela útil" = busca do início pronta para digitar, com as fontes carregadas.
Uso: python3 velocidade.py URL [lento|rapido] [rota]"""
import asyncio, sys, time
from playwright.async_api import async_playwright
PERFIS={'lento':(1.6e6/8,150),'rapido':(9e6/8,60)}
async def mede(url,perfil,rota,vezes=3):
    bps,lat=PERFIS[perfil]; ts=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for _ in range(vezes):
            ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block')
            await ctx.add_init_script("try{localStorage.setItem('gpf.aviso_ok','true')}catch(e){}")
            pg=await ctx.new_page(); cdp=await ctx.new_cdp_session(pg)
            await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':lat,'downloadThroughput':bps,'uploadThroughput':bps/2})
            await cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
            t0=time.time()
            await pg.goto(url+'/#'+rota, wait_until='commit')
            sel={'inicio':'#hq','ficha-sertralina':'.dose-card,.dose-num,.regua','psicoterapias':'.cf','condicao-toc':'.cbloco','psicoeducacao':'.mtc,.pe-card'}.get(rota,'main *')
            await pg.wait_for_selector(sel,timeout=60000)
            await pg.wait_for_function("document.fonts?document.fonts.status==='loaded':true",timeout=60000)
            ts.append(time.time()-t0)
            await ctx.close()
        await b.close()
    return ts
async def main():
    url=sys.argv[1]; perfil=sys.argv[2] if len(sys.argv)>2 else 'lento'; rotas=(sys.argv[3] if len(sys.argv)>3 else 'inicio').split(',')
    for r in rotas:
        ts=await mede(url,perfil,r); print(f'{r:18s} {perfil}: ' + ', '.join(f'{t:.2f}s' for t in ts) + f'  (mediana {sorted(ts)[1]:.2f}s)')
asyncio.run(main())

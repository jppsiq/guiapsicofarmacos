import sys,asyncio,os
from playwright.async_api import async_playwright
CSS='''.p-pele{fill:var(--pele,#E9BE98)}.p-roupa{fill:var(--r1,#B4D0CD)}.p-roupa2{fill:var(--r2,#E2EFEC)}.p-calca{fill:var(--r2,#DCE8E5)}.p-sapato{fill:var(--r3,#4B6B65)}.p-cabelo{fill:var(--cab,#4A382E)}.p-sombra{fill:#0B3F36;opacity:.13}.p-t{fill:none;stroke:#0B4A3E;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.p-f{stroke-width:1.25}.p-olho{fill:#0B2A24}.p-boca{fill:#7A3B34;stroke:#0B4A3E;stroke-width:1}'''
def folha(itens,out,W=1500,zoom=1,css='',fundo='#fff'):
    h=f'<!doctype html><meta charset=utf8><style>body{{margin:8px;background:{fundo};display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end;font:11px sans-serif}}{CSS}{css}</style>'
    for n,D in itens: h+=f'<div><svg viewBox="0 0 {D["w"]:.1f} {D["h"]:.1f}" width="{D["w"]*zoom:.0f}">{D["svg"]}</svg>{n} {len(D["svg"])//100/10}k</div>'
    open('/tmp/folha.html','w').write(h)
    async def go():
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':W,'height':400});await g.goto('file:///tmp/folha.html');await g.screenshot(path=out,full_page=True);await b.close()
    asyncio.run(go())
CSS+='''.p-pele.t1{fill:#F3D2B3}.p-pele.t2{fill:#E3B48C}.p-pele.t3{fill:#C08A62}.p-pele.t4{fill:#8A5A3C}.p-cabelo.c1{fill:#4A382E}.p-cabelo.c2{fill:#2E2522}.p-cabelo.c3{fill:#B9BDB9}.p-cabelo.c4{fill:#8A5E3B}.p-movel{fill:#EDEFEA}.p-movel2{fill:#DADFD8}.p-lencol{fill:#F7F8F5}.p-metal{fill:#CFD6D2}.p-destaque{fill:#E2A93B}.p-fio{fill:#5C6B65}.p-roupaB{fill:#F4F6F4}'''
CSS+='''.p-vidro{fill:#DCEBF0}'''
CSS+='''.p-roupa3{fill:#C9DEDA}'''
CSS+='''.p-luz{fill:#FBEBC4}'''

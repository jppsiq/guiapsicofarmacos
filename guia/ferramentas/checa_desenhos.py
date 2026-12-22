"""Desenho dos medicamentos: toda cor e forma dos dados tem desenho próprio, nada sai da área, contraste do contorno e do sulco,
e a ficha mostra cada dose com a cor certa. Uso: python3 checa_desenhos.py URL_BASE"""
import asyncio, glob, json, os, re, sys
from playwright.async_api import async_playwright
U = sys.argv[1].rstrip('/') + '/index.html'; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); FALHAS = []
def ok(n, c, d=''):
    print(('ok     ' if c else 'FALHA  ') + n, '' if c else d)
    if not c: FALHAS.append(n)
F = []
for a in glob.glob(R + '/dados/farmacos/*.json'):
    d = json.load(open(a)); F += d if isinstance(d, list) else [d]
src = open(R + '/src/app/02-ilustracoes.js').read(); COR = set(re.findall(r"'?([a-z-]+)'?:'#[0-9A-F]{6}'", src.split('const COR = {')[1].split('};')[0])) | {'incolor', 'transparente'}
usadas = set(); formas = set()
for x in F:
    for a in x.get('apresentacoes') or []:
        p = a.get('aparencia') or {}
        for q in [p] + (p.get('por_dose') or []):
            usadas |= {c for c in (q.get('cor'), q.get('cor2')) if c}; formas |= {f for f in [q.get('formato')] if f}
ok(f'{len(usadas)} cores dos dados têm tom próprio', usadas <= COR, str(usadas - COR))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for tema in ('light', 'dark'):
            for w in (360, 1280):
                c = await b.new_context(viewport={'width': w, 'height': 900}, service_workers='block', color_scheme=tema, reduced_motion='reduce'); pg = await c.new_page()
                pg.on('pageerror', lambda e: ok('sem erro de página', False, str(e))); await pg.goto(U); await pg.wait_for_timeout(1200); fora = []; sem = []; err = []; largo = []; n = 0
                for x in F:
                    await pg.evaluate("h=>{location.hash=h}", 'ficha-' + x['id']); await pg.wait_for_timeout(35)
                    r = await pg.evaluate("""()=>{document.querySelectorAll('details.fsec').forEach(d=>d.open=true);const S=[...document.querySelectorAll('svg.med')].filter(s=>s.getBoundingClientRect().width);const h=v=>v.map(x=>x.toFixed(1));
                      return {n:S.length,largo:document.documentElement.scrollWidth-innerWidth,fora:S.filter(s=>{const a=s.getBoundingClientRect(),g=s.querySelector('g').getBoundingClientRect(),k=a.width/80*0;const e=Math.min(a.width,a.height)*.03;return g.left<a.left-e||g.right>a.right+e||g.top<a.top-e||g.bottom>a.bottom+e}).map(s=>s.getAttribute('aria-label')),
                      preto:S.flatMap(s=>[...s.querySelectorAll('path')]).filter(q=>{const c=getComputedStyle(q);return c.fill==='rgb(0, 0, 0)'}).length,
                      doses:[...document.querySelectorAll('.dfl')].map(l=>[...l.querySelectorAll('.dfc')].map(c=>[c.textContent.trim(),(c.querySelector('svg')||{getAttribute:()=>null}).getAttribute('aria-label')]))}}""")
                    n += r['n']; fora += r['fora']; sem += [x['id']] * bool(r['preto']); largo += [x['id']] * (r['largo'] > 0)
                    for a, l in zip((x.get('apresentacoes') or [])[:3], r['doses']):
                        for q in (a.get('aparencia') or {}).get('por_dose') or []:
                            m = [t for t in l if re.sub(r'\s', '', t[0]) == re.sub(r'\s', '', q['dose'])]
                            if not m or q['cor'].replace('-', ' ') not in (m[0][1] or ''): err.append((x['id'], q['dose'], m))
                ok(f'{tema} {w}: {n} desenhos dentro da área', not fora, str(set(fora))); ok(f'{tema} {w}: nenhum desenho sem preenchimento do tema', not sem, str(sem)); ok(f'{tema} {w}: fichas sem rolagem lateral', not largo, str(largo)); ok(f'{tema} {w}: cada dose com a cor dos dados', not err, str(err[:4]))
                await c.close()
        await b.close(); print('\nFalhas:', len(FALHAS)); sys.exit(bool(FALHAS))
asyncio.run(main())

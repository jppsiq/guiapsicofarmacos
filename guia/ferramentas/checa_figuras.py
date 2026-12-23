#!/usr/bin/env python3
"""Confere todas as figuras do guia: largura no celular, tamanho da letra, traço carregado e descrição para leitor de tela.

Uso: python3 ferramentas/checa_figuras.py [largura] [claro|escuro]   (padrão: 390 claro)
Sobe um servidor local sobre dist/web e abre cada ficha, condição, psicoterapia, intervenção e material.
Precisa de playwright e do Google Chrome."""
import asyncio, functools, http.server, os, sys, threading, collections
from playwright.async_api import async_playwright
WEB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'dist', 'web')
L = int(sys.argv[1]) if len(sys.argv) > 1 else 390
TEMA = 'dark' if len(sys.argv) > 2 and sys.argv[2] == 'escuro' else 'light'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=WEB))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}/index.html'
JS = r'''()=>{
  document.querySelectorAll('#main details').forEach(d=>d.open=true);
  const W=innerWidth, o=[], n={fig:0,cena:0};
  const vis=e=>{ const r=e.getBoundingClientRect(); return r.width>1&&r.height>1; };
  document.querySelectorAll('#main figure.il-fig, #main figure.fig, #main figure.pe-fig').forEach(f=>{ if(!vis(f)||f.getBoundingClientRect().width<160||f.closest('[class*=mini],[aria-hidden=true]')) return; n.fig++;
    const nome=(f.id||(f.querySelector('[aria-label]')||f).getAttribute('aria-label')||f.className||'').replace(/(plasmática|adversos|de titulação).*/,'$1').slice(0,60), r=f.getBoundingClientRect();
    if(r.right>W+1) o.push('mais larga que a tela: '+nome);
    f.querySelectorAll('.il-fig-s,.cn,.cn-cols,.fp,.mb,.sn-g,.af').forEach(b=>{ if(vis(b)&&b.scrollWidth>b.clientWidth+2) o.push('rola para o lado: '+nome+' ('+b.className+' '+b.scrollWidth+'>'+b.clientWidth+')'); });
    f.querySelectorAll('svg').forEach(s=>{ if(!vis(s)) return; const vb=s.viewBox.baseVal, e=vb&&vb.width?s.getBoundingClientRect().width/vb.width:1;
      s.querySelectorAll('text').forEach(t=>{ if(!t.textContent.trim()) return; const px=parseFloat(getComputedStyle(t).fontSize)*e; if(px<11.3) o.push('letra pequena: '+nome+' "'+t.textContent.slice(0,24)+'" '+px.toFixed(1)); const a=t.getBoundingClientRect(), b=s.getBoundingClientRect(); if(a.right>b.right+3||a.left<b.left-3) o.push('texto cortado: '+nome+' "'+t.textContent.slice(0,24)+'"'); });
      if(s.closest('.cena')) { n.cena++; } });
    if(!f.hasAttribute('aria-label')&&!f.querySelector('[aria-label],figcaption')) o.push('sem descrição: '+nome);
  });
  document.querySelectorAll('g[data-falta]').forEach(g=>o.push('traço não carregou: '+g.dataset.cena));
  return [n,[...new Set(o)]]; }'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
        c = await b.new_context(viewport={'width': L, 'height': 900}, color_scheme=TEMA, service_workers='block', reduced_motion='reduce')
        g = await c.new_page(); erros = []
        g.on('pageerror', lambda e: erros.append(str(e)[:160]))
        g.on('console', lambda m: erros.append(m.text[:160]) if 'figura em pé' in m.text else None)
        await g.goto(BASE); await g.wait_for_timeout(1500)
        rotas = await g.evaluate('''async()=>{ const s=new Set(['farmacos','condicoes','psicoterapias','intervencoes','psicoeducacao','escalas','interacoes','comparar','trocas','equivalencias','intervencoes-figuras']);
          for(const h of ['farmacos','condicoes','psicoterapias','intervencoes','psicoeducacao']){ location.hash=h; await new Promise(r=>setTimeout(r,900)); document.querySelectorAll('#main a[href^="#"]').forEach(a=>s.add(a.getAttribute('href').slice(1).split('~')[0])); }
          return [...s].filter(x=>/^(ficha-|condicao-|psicoterapia-|intervencao-|material-psico-)/.test(x)||!/-/.test(x)||x==='intervencoes-figuras'); }''')
        ids = await g.evaluate('''()=>{ for(const s of document.querySelectorAll('script[type="application/json"]')){ try{ const d=JSON.parse(s.textContent); if(d.farmacos) return d.farmacos.map(f=>'ficha-'+f.id); }catch(e){} } return []; }''')
        rotas = list(dict.fromkeys(rotas + ids))
        falhas = collections.defaultdict(list); tot = collections.Counter()
        for r in rotas:
            await g.evaluate('h=>{location.hash=h}', r); await g.wait_for_timeout(260)
            n, o = await g.evaluate(JS)
            if any('traço não' in x for x in o): await g.wait_for_timeout(900); n, o = await g.evaluate(JS)
            tot.update(n)
            for x in o: falhas[x].append(r)
        print(f'{len(rotas)} páginas, {tot["fig"]} figuras, {tot["cena"]} desenhos; largura {L}, tema {TEMA}')
        # junta textos da mesma figura numa linha só
        jun = {}
        for k, v in falhas.items():
            q = k.split(' "')[0]; jun.setdefault(q, [set(), []]); jun[q][0].update(v); jun[q][1].append(k[len(q):])
        falhas = {k + (' ' + ' | '.join(x.strip() for x in t[:6] if x.strip())): sorted(v) for k, (v, t) in jun.items()}
        for k, v in sorted(falhas.items(), key=lambda x: -len(x[1]))[:70]: print(f'  {len(v):4}  {k}  ex.: #{v[0]}')
        for e, q in collections.Counter(erros).most_common(8): print('  ERRO', q, e)
        print('TUDO CERTO' if not falhas and not erros else f'{len(falhas)} tipos de falha'); await b.close()
        return 1 if falhas or erros else 0
sys.exit(asyncio.run(main()))

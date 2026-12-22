"""Checa a consulta rápida: busca por tarefa, contagens, trechos das fichas, seções em dois níveis, atalhos do celular,
seletor de condição e comparação. Uso: python3 checa_tarefas.py URL_BASE (sem index.html)"""
import asyncio, sys
from playwright.async_api import async_playwright
U = sys.argv[1].rstrip('/') + '/index.html'; FALHAS = []
def ok(nome, cond, det=''):
    print(('ok     ' if cond else 'FALHA  ') + nome, det if not cond else '')
    if not cond: FALHAS.append(nome)
TAREFAS = [  # consulta, começo do destino do primeiro item
    ('diazepam para clonazepam', '#equivalencias?de=diazepam&para=clonazepam'), ('10 mg de diazepam para clonazepam', '#equivalencias?de=diazepam&para=clonazepam&dose=10'),
    ('sertralina por venlafaxina', '#trocas?de=sertralina&para=venlafaxina'), ('haloperidol para risperidona', '#trocas?de=haloperidol&para=risperidona'),
    ('olanzapina para olanzapina pamoato', '#trocas?de=olanzapina&para=olanzapina-pamoato'), ('trocar sertralina', '#trocas?de=sertralina'),
    ('equivalência diazepam', '#equivalencias?de=diazepam'), ('sertralina vs escitalopram', 'cmp:sertralina,escitalopram'),
    ('sertralina e tramadol', 'itx:sertralina,x-tramadol'), ('clozapina fluvoxamina', 'itx:clozapina,fluvoxamina')]
SECOES = [('clozapina neutrófilos', '#ficha-clozapina~prescricao~t.'), ('lítio tremor', '#ficha-litio~adversos~t.'), ('lítio renal', '#ficha-litio~populacoes~renal'), ('dose sertralina', '#ficha-sertralina~dose')]
CONTAS = ['quet', 'ansi', 'toc', 'gravidez', 'desmame', 'lítio', 'qt', 'ect', 'clozapina neutrófilos', 'diazepam para clonazepam', 'sertralina', 'insônia', 'tab', 'dep', 'trocar', 'dose']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        async def abre(w, cel=False):
            c = await b.new_context(viewport={'width': w, 'height': 850}, has_touch=cel, is_mobile=cel, service_workers='block', reduced_motion='reduce')
            await c.add_init_script("if(!localStorage.getItem('gpf.cmp'))localStorage.setItem('gpf.cmp',JSON.stringify(['sertralina','venlafaxina','clozapina']))")
            pg = await c.new_page(); pg.on('pageerror', lambda e: ok('sem erro de página', False, str(e))); await pg.goto(U); await pg.wait_for_timeout(1500); return pg
        ir = lambda pg, h: pg.evaluate("h=>{location.hash=h}", h)
        pg = await abre(1280)
        for q, d in TAREFAS:
            r = await pg.evaluate("q=>{const t=guiaBusca.monta(q).topo[0];return t?t.href||t.acao:''}", q); ok('tarefa: ' + q, r.startswith(d), r)
        for q, d in SECOES:
            r = await pg.evaluate("q=>{const t=guiaBusca.monta(q).grupos.sec[0];return t?t.href:''}", q); ok('trecho: ' + q, r.startswith(d), r)
        for q in CONTAS:
            t = await pg.evaluate("q=>guiaBusca.monta(q).total", q); await ir(pg, 'inicio'); await pg.wait_for_timeout(60); await ir(pg, 'lista?q=' + q); await pg.wait_for_timeout(200)
            n = await pg.evaluate("document.querySelectorAll('.drug-list .drow').length+[...document.querySelectorAll('.bgr .bg-h')].filter(h=>!/Direto na ficha|orientação em|No verificador/.test(h.textContent)).reduce((s,h)=>s+ +h.querySelector('span').textContent,0)")
            ok(f'contagem: {q}', t == n, f'lista {t}, página {n}')
        vaz = await pg.evaluate("guiaBusca.frases().filter(x=>!x[2]||/undefined|NaN|null|\\.\\./.test(x[2]))"); ok('frases de resumo em todas as seções', not vaz, str(vaz[:5]))
        falta = 0
        for i in await pg.evaluate("guiaBusca.ids()"):
            await ir(pg, 'ficha-' + i); await pg.wait_for_timeout(110)
            falta += await pg.evaluate("""i=>{const l=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,''),C={};return guiaBusca.trechos(i).filter(([s,r,a])=>{C[s]=C[s]||[...document.getElementById('s-'+s).querySelectorAll('li,p,dd,tr,.perola,.popc,.uso')].map(x=>l(x.textContent));return !C[s].some(x=>x.includes(a.slice(2)))}).length}""", i)
        ok('todo trecho da busca tem destino na ficha', falta == 0, str(falta))
        ab = "[...document.querySelectorAll('article>details[open]')].map(d=>d.id.slice(2)).join()"
        await ir(pg, 'ficha-sertralina'); await pg.wait_for_timeout(300); ok('computador: três seções abertas', await pg.evaluate(ab) == 'prescricao,adversos,interacoes')
        await pg.click('#s-superdosagem>summary'); await pg.wait_for_timeout(100); await pg.click('#b-fav'); await pg.wait_for_timeout(200); ok('seção aberta continua aberta ao favoritar', 'superdosagem' in await pg.evaluate(ab))
        c = await abre(390, True)
        await ir(c, 'ficha-clozapina'); await c.wait_for_timeout(400); ok('celular: duas seções abertas', await c.evaluate(ab) == 'prescricao,adversos')
        ok('cinco atalhos visíveis', await c.evaluate("[...document.querySelectorAll('.toc-at button')].filter(x=>x.offsetParent&&x.getBoundingClientRect().height>=44).length") == 5)
        await c.click('[data-at=suspensao]'); await c.wait_for_timeout(1500); ok('atalho Troca abre e chega à seção', await c.evaluate("(()=>{const d=document.getElementById('s-suspensao'),y=d.getBoundingClientRect().top;return d.open&&y>90&&y<260})()"))
        for h in ('psicoterapias-decisao', 'intervencoes-decisao'):
            await ir(c, h); await c.wait_for_timeout(400); await c.click('[data-qisel]'); await c.fill('.qi-folha input', 'esquizo'); await c.keyboard.press('Enter'); await c.wait_for_timeout(400)
            ok(h + ': escolher pela busca', 'squizo' in await c.inner_text('.qi-sel b') and await c.evaluate("!document.querySelector('.qi-folha')"))
        await ir(c, 'comparar'); await c.wait_for_timeout(500)
        ok('comparação: tabela, sem empilhar', await c.evaluate("getComputedStyle(document.querySelector('.cmp tr')).display") == 'table-row')
        await c.evaluate("document.querySelector('.cmp').parentElement.scrollLeft=150"); await c.wait_for_timeout(200)
        ok('comparação: primeira coluna fixa', await c.evaluate("Math.abs(document.querySelector('.cmp tbody th').getBoundingClientRect().left-document.querySelector('.cmp').parentElement.getBoundingClientRect().left)<3"))
        n0 = await c.evaluate("[...document.querySelectorAll('.cmp tbody tr')].filter(r=>r.offsetParent).length"); await c.click('[data-dif]'); n1 = await c.evaluate("[...document.querySelectorAll('.cmp tbody tr')].filter(r=>r.offsetParent).length"); ok('só as diferenças esconde linhas iguais', 0 < n1 <= n0, f'{n0} para {n1}')
        await b.close()
    print('FALHAS:', FALHAS or 'nenhuma'); sys.exit(1 if FALHAS else 0)
asyncio.run(main())

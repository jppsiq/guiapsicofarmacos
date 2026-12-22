"""Checa as respostas da busca (44-busca-respostas.js) contra os dados: equivalências recalculadas aqui, doses e frequências
escritas de vários jeitos, gravidade igual à do verificador e filtros iguais à página. Uso: python3 checa_respostas.py URL_BASE"""
import asyncio, glob, json, os, sys
from playwright.async_api import async_playwright
U = sys.argv[1].rstrip('/') + '/index.html'; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'dados'); FALHAS = []
def ok(nome, cond, det=''):
    print(('ok     ' if cond else 'FALHA  ') + nome, det if not cond else '')
    if not cond: FALHAS.append(nome)
F = {}
for a in glob.glob(R + '/farmacos/*.json'):
    d = json.load(open(a)); [F.__setitem__(x['id'], x) for x in (d if isinstance(d, list) else [d])]
TAB = json.load(open(R + '/equivalencias.json'))['tabelas']
def arred(v):  # mesmas casas da página, com o meio para cima
    import math
    m = lambda x: math.floor(x + .5)
    return m(v / 5) * 5 if v >= 100 else m(v * 2) / 2 if v >= 10 else m(v * 100) / 100
DOSES = [  # escrita, fármaco, dose lida em mg
    ('diazepam 10 mg', 'diazepam', 10), ('diazepam 10mg', 'diazepam', 10), ('diazepam 10', 'diazepam', 10), ('10 mg de diazepam', 'diazepam', 10), ('Valium 5 mg', 'diazepam', 5),
    ('clonazepam 0,5 mg', 'clonazepam', .5), ('clonazepam 0.25 mg', 'clonazepam', .25), ('rivotril 2mg', 'clonazepam', 2), ('czp 2 mg', 'clonazepam', 2),
    ('clonazepam 2mg 2x ao dia', 'clonazepam', 4), ('clonazepam 2 mg 2x/dia', 'clonazepam', 4), ('clonazepam 1 mg três vezes ao dia', 'clonazepam', 3), ('clonazepam 1 mg 12/12h', 'clonazepam', 2),
    ('alprazolam 1 mg de 8/8 h', 'alprazolam', 3), ('alprazolam 0,5 mg a cada 6 horas', 'alprazolam', 2), ('clonazepam 0,5-0-2 mg', 'clonazepam', 2.5), ('clonazepam 2 mg 0-0-1', 'clonazepam', 2), ('clonazepam 2 mg 1-0-1', 'clonazepam', 4),
    ('clonazepam 0,5 mg de manhã e 2 mg à noite', 'clonazepam', 2.5), ('clonazepam 10 gotas', 'clonazepam', 1), ('clorpromazina 1.200 mg', 'clorpromazina', 1200), ('quetiapina 0,2 g', 'quetiapina', 200), ('quetiapina 200 mg à noite', 'quetiapina', 200),
    ('sertralina 100 mg por dia', 'sertralina', 100), ('haloperidol 5 mg/dia', 'haloperidol', 5)]
ERROS = [('diazepan 10 mg','diazepam'),('clonazepan 2 mg','clonazepam'),('sertralna 50 mg','sertralina'),('escitalopran 10 mg','escitalopram'),('quitiapina 100 mg','quetiapina'),('fluoxitina 20 mg','fluoxetina'),('litium',None),('oxazepam 15 mg',None),('clotiapina 40 mg',None),('estazolam 2 mg',None),('desipramina 100 mg',None),('perfenazina 8 mg',None)]
SEM_EQ = ['haloperidol decanoato 50 mg', 'lítio 0,8', 'lítio 900 mg', 'sertralina 6 semanas', 'phq 9', 'olanzapina 2 anos', 'valproato 20 mg/kg', 'clonazepam 2,5 mg/ml']
TOPO = [('diazepam clonazepam', '#equivalencias?de=diazepam&para=clonazepam&dose=10'), ('diazepam clon', '#equivalencias?de=diazepam&para=clonazepam'), ('sertralina escitalopram', '#equivalencias?de=sertralina&para=escitalopram'),
    ('diazepam para clonazepam 2 mg', '#equivalencias?de=clonazepam&para=diazepam&dose=2'), ('fluoxetina tranilcipromina', 'itx:'), ('moclobemida sertralina', 'itx:'), ('fluoxetina para tranilcipromina', '#trocas?'), ('posso associar sertralina com tramadol', 'itx:'),
    ('antidepressivo gravidez', '#lista?classe=antidepressivos&pop=gestacao'), ('antidepressivo sem ganho de peso', '#lista?classe=antidepressivos&perfil=peso'), ('depressão gravidez', '#lista?ind=Depress'), ('depressão sem ganho de peso', '#lista?ind=Depress'),
    ('remédio para dormir em idoso', '#lista?ind=Ins'), ('primeira linha depressão bipolar', '#condicao-depressao-bipolar~p-1'), ('psicoterapia para toc', '#psicoterapias?cond='), ('benzodiazepínicos', '#lista?classe=ansioliticos'), ('isrs e tramadol', 'itx:'), ('antipsicótico com meia vida longa', '#lista?classe=antipsicoticos'), ('valproato e fluoxetina', '#ficha-valproato~interacoes'), ('sertralina + bupropiona', 'itx:'), ('isrs idoso', '#lista?classe=antidepressivos')]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); c = await b.new_context(viewport={'width': 1280, 'height': 900}, service_workers='block'); pg = await c.new_page()
        pg.on('pageerror', lambda e: ok('sem erro de página', False, str(e))); await pg.goto(U); await pg.wait_for_timeout(1500)
        P = lambda q: pg.evaluate("q=>{const P=guiaBusca.plano(q);return {ids:P.M.ids,dose:P.M.dose.map(d=>d&&d.mg),topo:P.topo,total:P.total,fora:P.fora,secs:P.secs,res:P.R.res.map(r=>r.f.id)}}", q)
        n = err = 0
        for T in TAB:
            it = {i['id']: i['dose'] for i in T['itens'] if i['id'] in F}
            for a in it:
                for m in (1, .5, 1.7):
                    d = round(it[a] * m, 2); r = await P(f"{F[a]['nome']} {str(d).replace('.', ',')} mg"); cel = r['topo'][0]['cel'] if r['topo'] else []
                    if r['ids'] != [a] or not cel: err += 1; print('   sem grade', a, d, r['ids']); continue
                    for x in cel:
                        n += 1
                        if abs(x['v'] - arred(d * it[x['id']] / it[a])) > .011: err += 1; print('   ', a, d, x['id'], x['v'], arred(d * it[x['id']] / it[a]))
                    if len(it) <= 13 and {x['id'] for x in cel} != set(it) - {a}: err += 1; print('   faltam em', a)
        ok(f'{n} equivalências iguais às recalculadas pela tabela', err == 0, str(err))
        n = err = 0
        for T in TAB:
            it = {i['id']: i['dose'] for i in T['itens'] if i['id'] in F}
            for a in it:
                for z in it:
                    if a == z: continue
                    n += 1; r = await P(f"{F[a]['nome']} {F[z]['nome']}"); e = next((x for x in r['topo'] if x['k'] == 'eq'), None)
                    alvo = f"≈ {arred(it[z]):g}".replace('.', ',')
                    if r['ids'] != [a, z] or not e or alvo not in e['t'].replace('.', ''): err += 1; print('   ', a, z, r['ids'], e and e['t'], alvo)
        ok(f'{n} pares sem palavra de ligação trazem a equivalência', err == 0, str(err))
        for q, i, d in DOSES:
            r = await P(q); ok('dose: ' + q, r['ids'] == [i] and abs((r['dose'][0] or 0) - d) < 1e-9 and r['topo'] and r['topo'][0]['k'] == 'eq', f"{r['ids']} {r['dose']}")
        for q, i in ERROS:
            r = await P(q); ok('nome escrito errado ou fora do guia: ' + q, r['ids'] == ([i] if i else []), str(r['ids']))
        for q in SEM_EQ:
            r = await P(q); ok('sem equivalência: ' + q, not any(x['k'] == 'eq' for x in r['topo']), str(r['topo'][:1]))
        for q, h in TOPO:
            r = await P(q); t = r['topo'][0] if r['topo'] else {}; ok('resposta: ' + q, (t.get('href') or t.get('acao') or '').startswith(h), str(t)[:200])
        r = await P('diazepam 10 mg clonazepam 2 mg'); ok('soma de duas doses', 'Juntos, cerca de 50 mg de diazepam' in r['topo'][0]['s'], r['topo'][0]['s'])
        r = await P('diazepam 10 mg clonazepam 2 mg lorazepam 1 mg'); ok('soma de três doses', '60 mg de diazepam' in r['topo'][0]['t'], r['topo'][0]['t'])
        r = await P('sertralina fluoxetina gravidez'); ok('dois fármacos e população', [s['t'] for s in r['secs']] == ['Sertralina · Gestação', 'Fluoxetina · Gestação'], str(r['secs']))
        r = await P('meia vida diazepam clonazepam'); ok('dois fármacos e um dado', [s['t'] for s in r['secs']] == ['Diazepam · Meia-vida', 'Clonazepam · Meia-vida'], str(r['secs']))
        r = await P('clozapina neutrófilos baixos'); ok('palavra a mais não zera a busca', r['secs'] and r['fora'] == ['baixos'], str(r['fora']))
        # gravidade: a da sugestão é a pior mostrada pelo verificador
        ids = ['sertralina', 'fluoxetina', 'tranilcipromina', 'litio', 'clozapina', 'carbamazepina', 'quetiapina', 'diazepam', 'bupropiona', 'haloperidol', 'lamotrigina', 'valproato']; err = n = 0
        for i, a in enumerate(ids):
            for z in ids[i + 1:]:
                r = await P(f"{F[a]['nome']} com {F[z]['nome']}"); x = next(t for t in r['topo'] if t['k'] == 'itx'); await pg.evaluate("l=>{localStorage.setItem('gpf.itx',JSON.stringify(l))}", [a, z]); n += 1
                await pg.evaluate("location.hash='inicio'"); await pg.wait_for_timeout(25); await pg.evaluate("q=>{const i=document.getElementById('hq');i.value=q;i.dispatchEvent(new Event('input'))}", f"{F[a]['nome']} com {F[z]['nome']}")
                if x.get('href'): n -= 1; continue
                await pg.evaluate("a=>document.querySelector(`.bx-i[data-bxacao='${a}']`).click()", x['acao']); await pg.wait_for_timeout(60)
                v = await pg.evaluate("(document.querySelector('.irow .sev')||{}).textContent||null")
                if v != x.get('g'): err += 1; print('   ', a, z, x.get('g'), v)
        ok(f'gravidade igual à do verificador em {n} pares', err == 0, str(err))
        for q in ('antidepressivo gravidez', 'antipsicótico menos sedativo', 'isrs idoso', 'depressão gravidez', 'insônia idoso', 'antidepressivo sem ganho de peso', 'benzodiazepínicos', 'antipsicótico atípico', 'antidepressivo para toc'):
            r = await P(q); await pg.evaluate("location.hash='inicio'"); await pg.wait_for_timeout(50); await pg.evaluate("h=>{location.hash=h}", r['topo'][0]['href']); await pg.wait_for_timeout(250)
            v = await pg.evaluate("[...document.querySelectorAll('.drug-list .drow')].map(a=>a.getAttribute('href').slice(7))"); ok('filtro igual à página: ' + q, sorted(v) == sorted(r['res']) and len(v) > 0, f"{len(v)} {len(r['res'])} {set(v) ^ set(r['res'])}")
        # teclado: seta para baixo entra na grade e anda por linha; Enter abre a conversão escolhida
        await pg.evaluate("location.hash='inicio'"); await pg.wait_for_timeout(200); await pg.click('#hq'); await pg.fill('#hq', 'diazepam 10 mg'); await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowDown')
        x = await pg.evaluate("(()=>{const e=document.querySelector('.bx-eqc.on'),l=[...e.parentElement.children];return [l.indexOf(e),l.findIndex(z=>z.offsetTop>l[0].offsetTop)]})()"); ok('setas na grade', x[0] == x[1] + 1, str(x))
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300); ok('Enter abre a conversão', '#equivalencias?de=diazepam&para=' in pg.url, pg.url)
        await b.close(); print('\nFalhas:', len(FALHAS)); sys.exit(bool(FALHAS))
asyncio.run(main())

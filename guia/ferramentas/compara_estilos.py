"""Compara dois conjuntos de estilos do guia, elemento por elemento, sem depender de capturas.
Uso: python3 compara_estilos.py ESTILOS_ANTIGOS ESTILOS_NOVOS URL_BASE [passo]
  ESTILOS_ANTIGOS: pasta com os .css de antes (ex.: git worktree add /tmp/antes HEAD~1  ->  /tmp/antes/guia/src/estilos)
  URL_BASE: o site gerado, servido localmente (ex.: cd dist/web && python3 -m http.server 8003  ->  http://localhost:8003)
  passo: 1 confere todas as páginas de rotas.txt; 10 confere uma a cada dez (padrão)
Abre cada página, troca a folha de estilos e compara o estilo calculado e a posição de cada elemento
em 1440 e 390 px, claro, escuro, impressão e com o mouse em cima. Lista o que mudou e em que página.
"""
import sys,json,asyncio,glob,os,re
from playwright.async_api import async_playwright
AQUI=os.path.dirname(os.path.abspath(__file__))
if len(sys.argv)<4: sys.exit(__doc__)
le=lambda d:''.join(open(f,encoding='utf8').read() for f in sorted(glob.glob(d+'/*.css')))
VELHO,NOVO,URL=le(sys.argv[1]),le(sys.argv[2]),sys.argv[3].rstrip('/')+'/index.html'
passo=int(sys.argv[4]) if len(sys.argv)>4 else 10
rotas=open(os.path.join(AQUI,'rotas.txt')).read().split()[::passo]
CASOS=[(1440,'light','tela'),(390,'light','tela'),(1440,'dark','tela'),(390,'dark','tela'),(1440,'light','impressão'),(1440,'light','mouse')]
JS=r"""(props)=>{window.__est=[...document.querySelectorAll('style')].find(s=>s.textContent.includes('.fhead'));const E=window.__est;
const PE=['','::before','::after'];const vistos=window.__vistos=window.__vistos||new Map();
const assin=(e)=>{let s='';for(let x=e;x&&x.nodeType===1;x=x.parentElement){if(x.__sg){return s+x.__sg}let i=0,q=x;while((q=q.previousElementSibling)&&i<12)i++;const ps=x.previousElementSibling;let a='';for(const t of x.attributes)if(!/^(href|id|title|aria-label|aria-controls|aria-labelledby|src|d|points|x|y|cx|cy|r|x1|x2|y1|y2|transform|data-(?!theme|area).*|viewBox)$/.test(t.name))a+=t.name+'='+t.value.slice(0,80)+';';s+='>'+x.tagName+'['+a+']'+Math.min(i,12)+(x.nextElementSibling?'':'L')+(ps?ps.tagName+'.'+(ps.getAttribute('class')||''):'')+(x.firstElementChild?(x.firstElementChild.getAttribute('class')||x.firstElementChild.tagName):x.firstChild?'t':'e')}return s};
window.__cmp=(velho,novo,chave,geo)=>{const els=[...document.querySelectorAll('*')].filter(e=>!e.closest('head,script,style,iframe,defs')||e===document.documentElement);
 const alvo=[];for(const e of els){const k=chave+assin(e);const h=vistos.has(k);if(!h){vistos.set(k,1);alvo.push(e)}}
 const le=()=>{const R=[];for(const e of alvo)for(const pe of PE){const c=getComputedStyle(e,pe||null);if(pe&&c.content==='none'&&pe!==''){R.push('-');continue}let s='';for(const p of props)s+=c.getPropertyValue(p)+'|';R.push(s)}
  let G=null;if(geo){G=els.map(e=>{const b=e.getBoundingClientRect();return[b.x,b.y,b.width,b.height].map(v=>Math.round(v*4)/4).join()})}return[R,G]};
 if(E.textContent!==velho)E.textContent=velho;const [A,GA]=le();E.textContent=novo;const [B,GB]=le();
 const d=[];const nome=e=>{let s=[];for(let x=e;x&&x.nodeType===1&&s.length<4;x=x.parentElement)s.unshift(x.tagName.toLowerCase()+(x.getAttribute('class')?'.'+x.getAttribute('class').trim().replace(/\s+/g,'.'):''));return s.join('>')};
 for(let i=0;i<A.length;i++)if(A[i]!==B[i]){const e=alvo[Math.floor(i/3)],pe=PE[i%3];const a=A[i].split('|'),b=B[i].split('|');props.forEach((p,j)=>{if(a[j]!==b[j])d.push([nome(e)+pe,p,a[j],b[j]])});if(A[i]==='-'||B[i]==='-')d.push([nome(e)+pe,'existe',A[i].slice(0,9),B[i].slice(0,9)])}
 let g=0,g1='';if(geo)for(let i=0;i<GA.length;i++)if(GA[i]!==GB[i]){g++;if(!g1)g1=nome(els[i])+' '+GA[i]+' => '+GB[i]}
 E.textContent=velho;return{n:alvo.length,t:els.length,d:d.slice(0,400),nd:d.length,g,g1}};}
"""
CONGELA='*:not(#a):not(#b):not(#c),*:not(#a):not(#b)::before,*:not(#a):not(#b)::after{transition:none!important;animation:none!important}'
async def main():
    total=0
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for w,tema,modo in CASOS:
            A,B=VELHO,NOVO
            if modo=='mouse': A,B=[x.replace(':hover',':not(.zz1)') for x in (A,B)]
            ctx=await b.new_context(viewport={'width':w,'height':900},reduced_motion='reduce',has_touch=w<1000,is_mobile=w<1000,service_workers='block')
            await ctx.add_init_script(f"try{{localStorage.setItem('gpf.tema',JSON.stringify('{tema}'))}}catch(e){{}}")
            pg=await ctx.new_page(); await pg.goto(URL); await pg.wait_for_timeout(2000)
            if modo=='impressão': await pg.emulate_media(media='print')
            props=await pg.evaluate("[...getComputedStyle(document.body)].filter(p=>!/^(--|transition|animation|perspective-origin|transform-origin)/.test(p))")
            await pg.evaluate("c=>{const s=document.createElement('style');s.textContent=c;document.head.appendChild(s)}",CONGELA)
            await pg.evaluate(f"({JS})({json.dumps(props)})"); await pg.evaluate("([a,b])=>{window.__A=a;window.__B=b}",[A,B])
            n=dif=0; pag={}
            for r in rotas:
                await pg.evaluate("r=>{location.hash=r}",r); await pg.wait_for_timeout(220)
                x=await pg.evaluate("window.__cmp(window.__A,window.__B,'',true)"); n+=x['n']; dif+=x['nd']+x['g']
                if x['nd'] or x['g']: pag[r]=x
            print(f'{w} px, {tema}, {modo}: {len(rotas)} páginas, {n} elementos, {dif} diferenças em {len(pag)} páginas'); total+=dif
            for r,x in list(pag.items())[:15]:
                print('   #'+r, x['g1']); [print('      ',*d) for d in x['d'][:5]]
            await ctx.close()
        await b.close()
    sys.exit(1 if total else 0)
asyncio.run(main())

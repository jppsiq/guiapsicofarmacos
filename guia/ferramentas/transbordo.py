"""No celular (390 px): página mais larga que a tela, textos em caixa alta pelo CSS e animações ativas."""
import asyncio, sys
from playwright.async_api import async_playwright
JS="""()=>{const W=innerWidth;const largo=document.documentElement.scrollWidth>W+1;const alta=[];const anim=[];
document.querySelectorAll('body *').forEach(e=>{const cs=getComputedStyle(e);const r=e.getBoundingClientRect();if(r.width<1)return;
 if(cs.textTransform==='uppercase'&&e.textContent.trim().length>1&&!e.closest('svg,[hidden]'))alta.push(e.className||e.tagName);
 if(cs.animationName&&cs.animationName!=='none'&&cs.animationPlayState==='running'&&parseFloat(cs.animationDuration)>0)anim.push((e.className||e.tagName)+':'+cs.animationName);});
const rola=e=>{let x=e.parentElement;while(x&&x!==document.body){const o=getComputedStyle(x).overflowX;if(o!=='visible'&&x.getBoundingClientRect().right<=W+2)return true;x=x.parentElement;}return false;};
const fora=[...document.querySelectorAll('main *')].filter(e=>{if(e.closest('svg'))return false;const r=e.getBoundingClientRect();return r.width>0&&r.right>W+2&&!rola(e)}).slice(0,4).map(e=>(e.tagName+'.'+(e.getAttribute('class')||'')));
return {largo,alta:[...new Set(alta)].slice(0,5),anim:[...new Set(anim)].slice(0,5),fora};}"""
async def main():
    base=sys.argv[1]; rotas=sys.argv[2].split(',')
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx=await b.new_context(viewport={'width':390,'height':844},reduced_motion='no-preference')
        await ctx.add_init_script("try{localStorage.setItem('gpf.aviso_ok','true')}catch(e){}")
        pg=await ctx.new_page(); prob=0
        for r in rotas:
            await pg.goto(base+'/#'+r); await pg.wait_for_timeout(600)
            x=await pg.evaluate(JS)
            if x['largo'] or x['alta'] or x['anim'] or x['fora']: prob+=1; print(r,x)
        print('rotas com problema:',prob)
        await b.close()
asyncio.run(main())

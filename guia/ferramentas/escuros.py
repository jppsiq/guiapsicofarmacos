"""Procura blocos grandes com fundo escuro no tema claro (restos do topo escuro antigo)."""
import asyncio, sys, json
from playwright.async_api import async_playwright
ROTAS=sys.argv[2].split(',')
JS="""()=>{const out=[];const lum=c=>{const m=c.match(/[\\d.]+/g);if(!m)return 1;const [r,g,b,a]=m.map(Number);if(a!==undefined&&a<.5)return 1;return (0.2126*r+0.7152*g+0.0722*b)/255;};
document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width*r.height<15000||r.width<1)return;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')return;
const bg=cs.backgroundColor;const L=lum(bg);const img=cs.backgroundImage;if(L<0.3||(img&&img!=='none'&&/gradient/.test(img)&&/rgb\\((\\d|[1-6]\\d),/.test(img)))out.push([e.tagName.toLowerCase()+'.'+[...e.classList].join('.'),Math.round(r.width)+'x'+Math.round(r.height),bg,img.slice(0,60)]);});return out.slice(0,8);}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg=await b.new_page(viewport={'width':1440,'height':900})
        for r in ROTAS:
            await pg.goto(sys.argv[1]+'/#'+r); await pg.wait_for_timeout(600)
            res=await pg.evaluate(JS)
            if res: print(r, json.dumps(res,ensure_ascii=False))
        await b.close()
asyncio.run(main())

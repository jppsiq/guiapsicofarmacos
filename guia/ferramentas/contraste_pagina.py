"""Contraste real dos textos visíveis (cor do texto contra o fundo efetivo), por rota e tema.
Uso: python3 contraste_pagina.py BASE rotas(separadas por vírgula) [largura]"""
import asyncio, sys, json
from playwright.async_api import async_playwright
JS=r"""()=>{
const pc=s=>{let m=s.match(/color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)/); if(m) return [m[1]*255,m[2]*255,m[3]*255,m[4]===undefined?1:+m[4]];
 m=s.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/); if(m) return [+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]]; return null;};
const lin=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};
const L=c=>0.2126*lin(c[0])+0.7152*lin(c[1])+0.0722*lin(c[2]);
const mix=(a,b)=>[a[0]*a[3]+b[0]*(1-a[3]),a[1]*a[3]+b[1]*(1-a[3]),a[2]*a[3]+b[2]*(1-a[3]),1];
const fundo=e=>{const pilha=[];let x=e;while(x&&x.nodeType===1){const c=pc(getComputedStyle(x).backgroundColor);if(c&&c[3]>0){pilha.push(c);if(c[3]>=0.99)break;}x=x.parentElement;}
 let base=[255,255,255,1]; if(document.documentElement.getAttribute('data-theme')==='dark') base=[0,0,0,1];
 for(let i=pilha.length-1;i>=0;i--) base=mix(pilha[i],base); return base;};
const out=[];const vistos=new Set();
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while(n=w.nextNode()){const t=n.textContent.trim(); if(t.length<2)continue; const e=n.parentElement; if(!e||vistos.has(e))continue; vistos.add(e);
 const r=e.getBoundingClientRect(); if(r.width<1||r.height<1||r.bottom<0||r.top>innerHeight*3)continue;
 const cs=getComputedStyle(e); if(cs.visibility==='hidden'||+cs.opacity<0.2)continue; if(e.closest('svg,[aria-hidden="true"],.sr-only,[hidden],option'))continue;
 const c=pc(cs.color); if(!c)continue; const bg=fundo(e); const cc=mix(c,bg);
 const l1=L(cc),l2=L(bg); const ratio=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
 const fs=parseFloat(cs.fontSize), fw=+cs.fontWeight||400; const grande=fs>=24||(fs>=18.66&&fw>=700);
 const min=grande?3:4.5; if(ratio<min-0.05 && !(e.closest('button:disabled,.des,[disabled]'))) out.push({sel:e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).join('.'):''),t:t.slice(0,40),r:+ratio.toFixed(2),fs});}
return out;}"""
async def main():
    base=sys.argv[1]; rotas=sys.argv[2].split(','); W=int(sys.argv[3]) if len(sys.argv)>3 else 1440
    tot=0
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for tema in ['light','dark']:
            ctx=await b.new_context(viewport={'width':W,'height':900},color_scheme=tema)
            await ctx.add_init_script(f"try{{localStorage.setItem('gpf.aviso_ok','true');localStorage.setItem('gpf.tema',JSON.stringify('{tema}'))}}catch(e){{}}")
            pg=await ctx.new_page()
            for r in rotas:
                await pg.goto(base+'/#'+r); await pg.wait_for_timeout(700)
                res=await pg.evaluate(JS)
                for x in res[:6]: print(tema,r,x)
                tot+=len(res)
            await ctx.close()
        await b.close()
    print('TOTAL abaixo do mínimo:',tot)
asyncio.run(main())

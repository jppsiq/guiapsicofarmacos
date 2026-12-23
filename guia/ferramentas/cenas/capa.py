"""Desenho do alto da página inicial: cérebro feito de comprimidos. Três passos usados para gerar src/app/28-inicio-capa.js.
Depende de ext.json (contorno da cena cer_lateral) e do Chrome; guardado como referência."""
# ===== gera.py
import json,math,random,numpy as np,cv2,asyncio,sys
from playwright.async_api import async_playwright
X=json.load(open('/home/claude/home/ext.json'))['farmacos']['cena_cer_lateral']
W=1200
async def shot(html,out,w,h):
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':w,'height':h});await g.set_content(html);await g.screenshot(path=out);await b.close()
vb=list(map(float,X['vb'].split()));H=int(W*vb[3]/vb[2])
import os
if not os.path.exists('m.png'): asyncio.run(shot(f'<body style="margin:0;background:#f0f"><svg viewBox="{X["vb"]}" width="{W}" height="{H}" style="display:block">{X["in"]}</svg>','m.png',W,H))
im=cv2.imread('m.png').astype(int);bg=(abs(im-np.array([255,0,255])).sum(2)<40).astype(np.uint8)
ff=bg.copy();n,lab=cv2.connectedComponents(bg);borda=set(lab[0])|set(lab[-1])|set(lab[:,0])|set(lab[:,-1]);fora=np.isin(lab,[x for x in borda if x])
M=(~(fora&(bg>0))).astype(np.uint8)
def forma(t,x,y,a,s):  # contorno em pixels
    if t=='r': L,R=0,20*s
    elif t=='c': L,R=15*s,12*s
    elif t=='o': L,R=9*s,14.5*s
    dx,dy=L*math.cos(a),L*math.sin(a);return (x-dx,y-dy),(x+dx,y+dy),R
def pinta(img,f,g,v=1): cv2.line(img,tuple(int(round(q)) for q in f[0]),tuple(int(round(q)) for q in f[1]),v,int(2*(f[2]+g)))
def fluxo(x,y): # direção suave, em arco, como os giros
    cx,cy=W*.52,H*.62;return math.atan2(y-cy,x-cx)+math.pi/2+.55*math.sin(x/130)+.5*math.cos(y/105)
def empacota(M,seed,escs,gap,alvo,flui=1.0):
    rnd=random.Random(seed);occ=(1-M).astype(np.uint8);P=[]
    for s,n in escs:
        ys,xs=np.where(occ==0)
        for _ in range(n):
            i=rnd.randrange(len(xs));x,y=int(xs[i]),int(ys[i])
            if occ[y,x]: continue
            t=rnd.choices('rco',[.36,.4,.24])[0];a=fluxo(x,y)*flui+rnd.uniform(-.35,.35);f=forma(t,x,y,a,s)
            r=int(f[2]+gap+17*s+4);y0,y1,x0,x1=y-r,y+r,x-r,x+r
            if y0<0 or x0<0 or y1>=H or x1>=W: continue
            t_=np.zeros((2*r,2*r),np.uint8);g=((f[0][0]-x0,f[0][1]-y0),(f[1][0]-x0,f[1][1]-y0),f[2]);pinta(t_,g,gap)
            if (t_&occ[y0:y1,x0:x1]).any(): continue
            pinta(occ,f,0);P.append((t,x,y,a,s))
    return P
if __name__=='__main__':
    P=empacota(M,7,[(1.25,5000),(1.05,14000),(.85,22000),(.66,30000),(.5,30000)],3.2,0)
    json.dump(P,open('p.json','w'));print(len(P),H)

# ===== ver.py
import json,math,random,asyncio
from gera import shot,W,H
P=json.load(open('p.json'))
C={'a':('#F2B85A','#D9962F'),'p':('#F4B79B','#DE9474'),'b':('#FFFFFF','#CFDDD8'),'m':('#A9D8C6','#7DB8A2'),'l':('#C9BCE4','#A693CC'),'z':('#A9CDE6','#7FAECD'),'c':('#EE8E6B','#CF6C49'),'y':('#F8E2A4','#E2C473')}
rnd=random.Random(3)
def cor(x,y,modo):
    if modo=='mix': return rnd.choices('apbmlzcy',[3,4,5,3,1.6,1.4,1.4,2.5])[0]
    if y>H*.70 and x>W*.5: g='lz'if x>W*.62 else 'bl'
    elif y>H*.60 and x<W*.72: g='mmbz'
    elif x<W*.36: g='aayc'
    elif x<W*.66: g='ppby'
    else: g='zzbl'
    return rnd.choice(g) if rnd.random()<.86 else rnd.choice('apbmy')
def pec(t,x,y,a,s,k,k2):
    c,d=C[k];g=f'<g transform="translate({x} {y}) rotate({math.degrees(a):.0f}) scale({s})">'
    if t=='r': g+=f'<circle r="20" fill="{c}"/><path d="M-13 0H13" stroke="{d}" stroke-width="2.4" stroke-linecap="round"/>'
    elif t=='o': g+=f'<rect x="-23.500" y="-14.500" width="47" height="29" rx="14.500" fill="{c}"/><path d="M0 -9V9" stroke="{d}" stroke-width="2.4" stroke-linecap="round"/>'
    else: g+=f'<rect x="-27" y="-12" width="54" height="24" rx="12" fill="{C[k2][0]}"/><path d="M0 -12H15a12 12 0 0 1 0 24H0z" fill="{c}"/><path d="M-15 -5.500H-6M6 -5.500H15" stroke="#fff" stroke-opacity=".55" stroke-width="2.600" stroke-linecap="round"/>'
    return g+'</g>'
def svg(modo,P=P):
    o=''
    for t,x,y,a,s in P:
        k=cor(x,y,modo);o+=pec(t,x,y,a,s,k,rnd.choice([q for q in 'bybap' if q!=k]))
    return f'<svg viewBox="0 0 {W} {H}" width="560">{o}</svg>'
# deriva: solta, densa num canto e rara no outro
import numpy as np
from gera import empacota
def deriva():
    M=np.ones((H,W),np.uint8);Q=empacota(M,5,[(1.5,300),(1.2,1500),(1,3000),(.75,5000)],14,0,.5);r=random.Random(1)
    return [q for q in Q if r.random()<max(0,min(1,1.25-math.hypot((q[1]-W*.98)/W,(q[2]-H*.1)/H)*1.25))]
if __name__=='__main__':
    h='<body style="margin:0;background:#085C4B;display:flex;gap:30px;padding:30px">'+svg('mix')+svg('lobos')+svg('mix',deriva())
    asyncio.run(shot(h,'v.png',1800,560))

# ===== fim.py
import json,random,math,asyncio,numpy as np,cv2,gera,ver
from gera import M,W,H,empacota,shot
def curva(p,n=60):
    p=np.array(p,float);t=np.linspace(0,1,n)[:,None];return ((1-t)**3*p[0]+3*(1-t)**2*t*p[1]+3*(1-t)*t*t*p[2]+t**3*p[3]).astype(np.int32)
m=M.copy()
for c,e in (([(300,700),(520,690),(640,560),(880,500)],15),([(730,40),(640,200),(700,330),(600,520)],13),([(650,770),(780,720),(960,760),(1150,640)],16),([(1010,150),(930,280),(1000,400),(960,480)],11)):
    cv2.polylines(m,[curva(c)],False,0,e)
P=empacota(m,11,[(1.22,6000),(1.02,16000),(.82,26000),(.62,34000)],3.4,0)
R=random.Random(4);out=[]
for t,x,y,a,s in P:
    k=ver.cor(x,y,'lobos');k2=R.choice([q for q in 'bybap' if q!=k]) if t=='c' else k
    out.append((t,x,y,round(math.degrees(a))%180 if t!='c' else round(math.degrees(a))%360,s,k,k2))
json.dump(out,open('final.json','w'));print(len(out))
o=''.join(ver.pec(t,x,y,math.radians(a),s,k,k2) for t,x,y,a,s,k,k2 in out)
v=lambda w:f'<svg viewBox="0 0 {W} {H}" width="{w}">{o}</svg>'
asyncio.run(shot('<body style="margin:0;background:#085C4B;display:flex;gap:40px;padding:30px;align-items:center">'+v(640)+v(400)+v(130),'v2.png',1320,620))

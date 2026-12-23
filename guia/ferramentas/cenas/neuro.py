import cv2,json
from traco import *
import numpy as np
S=4
def galho(im,p,a,r,L,rng,niv,esp=None,ramo=.0,curva=.12):
    """ramo afilado com bifurcações"""
    x,y=p;n=int(L/2);da=0
    for i in range(n):
        f=i/n;q=r*(1-.45*f);da=da*.85+rng.normal(0,curva*.25);a+=da*.35;x+=2*np.cos(a);y+=2*np.sin(a)
        cv2.circle(im,(int(x*S),int(y*S)),max(int(1.3*S),int(q*S)),1,-1)
        if esp is not None and niv<=esp and i%5==2 and i>3:
            s=1 if (i//5)%2 else -1;b=a+s*np.pi/2;sx,sy=x+np.cos(b)*(q+2.4),y+np.sin(b)*(q+2.4);cv2.line(im,(int(x*S),int(y*S)),(int(sx*S),int(sy*S)),1,int(.9*S));cv2.circle(im,(int(sx*S),int(sy*S)),int(1.25*S),1,-1)
    if niv>0:
        ab=.34+rng.uniform(0,.22)
        for s in(-1,1): galho(im,(x,y),a+s*ab,r*.55*1.05,L*rng.uniform(.62,.82),rng,niv-1,esp,curva=curva)
def piramidal(W=300,H=420,seed=5,esp=1):
    rng=np.random.default_rng(seed);im=np.zeros((H*S,W*S),np.uint8);cx,cy=W/2,H*.62
    cv2.fillPoly(im,[(np.array([[cx-22,cy+16],[cx-10,cy-8],[cx-5,cy-40],[cx+5,cy-40],[cx+10,cy-8],[cx+22,cy+16],[cx+8,cy+22],[cx-8,cy+22]])*S).astype(np.int32)],1)
    galho(im,(cx,cy-36),-np.pi/2,5,86,rng,3,esp,curva=.06)
    for a,L in((-np.pi*.98,26),(np.pi*.86,34),(-.05,26),(.44,34)): galho(im,(cx+18*np.cos(a),cy+13),a,3.6,L,rng,2,esp,curva=.1)
    for h,s in((58,-1),(92,1)): galho(im,(cx,cy-h),-np.pi/2+s*.85,2.4,34,rng,1,esp)
    ax=np.zeros_like(im);x,y=cx,cy+20;pts=[]
    for i in range(int((H-cy-24)/2)): y+=2;x+=.8*np.sin(i/16);pts.append((x,y));cv2.circle(ax,(int(x*S),int(y*S)),int(2*S),1,-1)
    m=(im|ax)>0;return m,np.array(pts),(cx,cy)
if __name__=='__main__':
    from ver import folha
    I=[]
    for sd in (3,5,8,12):
        m,ax,c=piramidal(seed=sd);k=1/S;d=areas(m,k,s=1.6,e=1.3,minA=260)
        bain=''.join(f'<rect class="n-miel" x="{ax[i][0]-4.6:.1f}" y="{ax[i][1]:.1f}" width="9.2" height="20" rx="4.6"/>' for i in range(8,len(ax)-11,13))
        I.append((str(sd),dict(svg=f'<path class="n-cel" d="{d}"/>{bain}<circle class="n-nuc" cx="{c[0]}" cy="{c[1]+2}" r="7.5"/>',w=300,h=420)))
    folha(I,'/tmp/neu.png',W=1500,zoom=1.1,css='.n-cel{fill:#DCE9ED;stroke:#0B4556;stroke-width:1.4;stroke-linejoin:round}.n-miel{fill:#F3E2B8;stroke:#0B4556;stroke-width:1.3}.n-nuc{fill:#fff;stroke:#0B4556;stroke-width:1.3}')
    json.dump({n:d for n,d in I},open('/home/claude/anat/neu.json','w'))

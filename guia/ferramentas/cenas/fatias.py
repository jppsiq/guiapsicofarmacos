from cerebro import *
from scipy.spatial import cKDTree
def _im(n): return np.asarray(nib.load(ND+f'mni_icbm152_{n}_tal_nlin_sym_09a_converted.nii.gz').dataobj).astype(np.float32)/255
g,w,t=_im('gm'),_im('wm'),_im('t1');A=np.array([-98,-134,-72.])
MASK=nd.binary_fill_holes(t>.05)
def corte(eixo,mm,vol,S=8,s=.6,med=1):
    i=int(round(mm-A[eixo]));a=np.take(vol,range(i-(med-1)//2,i+(med-1)//2+1),axis=eixo).mean(eixo)   # [u,v] -> v= z
    a=a.T[::-1];a=nd.gaussian_filter(a.astype(np.float32),s);return nd.zoom(a,S,order=3)
def tela(eixo,S,H):
    """mm (u,z) -> pixel"""
    o=A[1] if eixo==0 else A[0];zmax=A[2]+189-1
    return lambda u,z:np.array([(u-o)*S,(zmax-z)*S])
def recorta(ms,marg,S):
    a=np.argwhere(ms);y0,x0=np.maximum(a.min(0)-marg*S,0);y1,x1=a.max(0)+marg*S;return int(y0),int(y1),int(x0),int(x1)
def tronco_cerebelo():
    b=(g+w)*MASK;vv,ff,_,_=measure.marching_cubes(nd.gaussian_filter(b,1.0),.45);vv=vv+A
    P=np.concatenate([hemi(l)[0] for l in('left','right')]);d,_=cKDTree(P).query(vv);ok=(vv[:,2]<6)&(vv[:,1]<2)&(d>4.0)
    c=compon(np.c_[ff,ff[:,:1]],len(vv)) if False else None
    f2=ff[ok[ff].all(1)]
    # maior componente
    import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components as cc
    n=len(vv);e=np.concatenate([f2[:,[0,1]],f2[:,[1,2]]]);_,lab=cc(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),directed=False);u,k=np.unique(lab[f2[:,0]],return_counts=True);f2=f2[lab[f2[:,0]]==u[k.argmax()]]
    return vv,f2,3,np.zeros(len(vv))
if __name__=='__main__':
    from ver import folha
    T=tronco_cerebelo();print(len(T[1]));I=[]
    D=cortex('latE',('left',),alt=300,extra=[T],tsulc=.45);D['svg']=svg_c(D);I.append(('lat',D))
    D=cortex('topo',('left','right'),alt=300,tsulc=.45);D['svg']=svg_c(D);I.append(('topo',D))
    # medial: corte sagital
    S=6
    b=corte(0,-3,g+w,S,med=3)*0;m=corte(0,-3,(g+w)*MASK,S,.7,3);tt=corte(0,-3,t,S,.6,3);ww=corte(0,-2,w,S,.6,3);gg=corte(0,-3,g,S,.6,3)
    y0,y1,x0,x1=recorta(m>.5,4,S);cr=lambda q:q[y0:y1,x0:x1];k=300/(y1-y0)
    s=f'<path class="c-massa" d="{areas(cr(m)>.55,k,s=3,e=1,minA=900)}"/><path class="c-wm" d="{areas(cr(ww)>.45,k,s=2,e=1,minA=700)}"/>'
    I.append(('sag',dict(svg=s,w=(x1-x0)*k,h=300)))
    c=corte(1,6,g*MASK,S,.6,3);cw=corte(1,6,w*MASK,S,.6,3);ms=corte(1,6,MASK.astype(np.float32),S,.6,1);y0,y1,x0,x1=recorta(ms>.5,4,S);k=300/(y1-y0)
    s=f'<path class="c-lcr" d="{areas(cr(ms)>.5,k,s=6,e=1)}"/><path class="c-sulco" d="{areas(cr(c+cw)>.55,k,s=2,e=1)}"/><path class="c-wm" d="{areas(cr(cw)>.5,k,s=2,e=1)}"/>'
    I.append(('cor',dict(svg=s,w=(x1-x0)*k,h=300)))
    folha(I,'/tmp/c2.png',W=1700,zoom=1.9,css=CSSC+'.c-massa{stroke:#0B4556;stroke-width:1.4}.c-wm{fill:#fff;stroke:#0B5265;stroke-width:1}.c-lcr{fill:#DCEBF0;stroke:#0B4556;stroke-width:1.6}')

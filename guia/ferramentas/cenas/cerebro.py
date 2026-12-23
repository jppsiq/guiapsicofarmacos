import nibabel as nib,numpy as np
from traco import *
ND='/home/claude/anat/nlx/nilearn/datasets/data/'
def gii(n): return [a.data for a in nib.load(ND+'fsaverage5/'+n+'.gii.gz').darrays]
def hemi(l):
    v,f=gii('pial_'+l);s=gii('sulc_'+l)[0];return v.astype(float),f,s
def vista(nome):
    """matriz mundo(RAS, mm)->tela (x direita, y para baixo, z para o observador)"""
    return {'latE':np.array([[0,-1,0],[0,0,-1],[-1,0,0]]),'latD':np.array([[0,1,0],[0,0,-1],[1,0,0]]),'medE':np.array([[0,1,0],[0,0,-1],[1,0,0]]),'medD':np.array([[0,-1,0],[0,0,-1],[-1,0,0]]),'topo':np.array([[1,0,0],[0,-1,0],[0,0,1]]),'frente':np.array([[-1,0,0],[0,0,-1],[0,1,0]])}[nome].astype(float)
lib.rasv=None
def raster_m(ms,M,S,marg=6,mn=None,mx=None):
    """ms: lista (v,f,reg,val)"""
    P=[m[0]@M.T for m in ms];a=np.concatenate(P)
    mn=a.min(0)[:2]-marg if mn is None else np.array(mn,float);mx=a.max(0)[:2]+marg if mx is None else np.array(mx,float);W,H=[int(np.ceil(q)) for q in (mx-mn)*S]
    Z=np.full((H,W),-1e9,np.float32);R=np.zeros((H,W),np.int32);N=np.zeros((H,W,3),np.float32);VAL=np.zeros((H,W),np.float32)
    for (v,f,rg,val),p in zip(ms,P):
        q=p.copy();q[:,:2]=(q[:,:2]-mn)*S;T=np.ascontiguousarray(q[f].reshape(-1,9),np.float32);z=np.full((H,W),-1e9,np.float32);r=np.zeros((H,W),np.int32);n=np.zeros((H,W,3),np.float32)
        lib.ras(W,H,len(T),T,np.arange(1,len(T)+1,dtype=np.int32),z,r,n);m=(r>0)&(z>Z);Z[m]=z[m];R[m]=rg;N[m]=n[m];VAL[m]=val[f[r[m]-1]].mean(1)
    return dict(Z=Z,R=R,N=N,V=VAL,mn=mn,S=S,W=W,H=H,M=M)
def cortex(vis,lados=('left',),alt=None,k=None,S=9,passo=2.6,tsulc=2.5,minL=70,extra=None,sm=5,mn=None,mx=None,e=.9):
    ms=[]
    for i,l in enumerate(lados):
        v,f,s=hemi(l);ms.append((v,f,1+i,s))
    if extra: ms+=extra
    r=raster_m(ms,vista(vis),S,mn=mn,mx=mx);H,W=r['R'].shape;k=k or alt/H;bg=r['R']==0
    c=(r['R']<=len(lados))&~bg
    # regiões de sulco (tom médio) e linhas: borda de profundidade + eixo dos sulcos
    v=nd.gaussian_filter(np.where(c,r['V'],0),sm)/np.maximum(nd.gaussian_filter(c.astype(np.float32),sm),1e-3)
    sul=(v>tsulc)&c;sul=morphology.remove_small_objects(sul,max_size=int(S*S*12))
    Z=np.where(bg,-400,r['Z']);E=np.zeros((H,W),bool)
    for ax in (0,1):
        a=[slice(None)]*2;b=[slice(None)]*2;a[ax]=slice(0,-1);b[ax]=slice(1,None);a=tuple(a);b=tuple(b);E[a]|=(np.abs(Z[a]-Z[b])>passo)&~(bg[a]&bg[b])|((r['R'][a]!=r['R'][b]))
    eixo=morphology.skeletonize(suave(sul,S*.35));eixo&=nd.binary_erosion(c,iterations=int(S*1.2))
    perto_=nd.binary_dilation(E,iterations=int(S*1.1));eixo&=~perto_
    L=nd.binary_closing(np.pad(E,8),iterations=4)[8:-8,8:-8]
    d_in=linhas((L&~_bord(bg))|eixo,k,minL=minL,s=5,e=e);sil=areas(~bg,k,s=3,e=e)
    return dict(sil=sil,sul=areas(sul,k,s=4,minA=S*S*10,e=e),lin=d_in,w=W*k,h=H*k,k=k,r=r,bg=bg)
def _bord(bg): return nd.binary_dilation(bg,iterations=6)
def pt(D,mm):
    q=np.array(mm,float)@D['r']['M'].T;p=(q[:2]-D['r']['mn'])*D['r']['S']*D['k'];return p
def svg_c(D): return f'<path class="c-massa" d="{D["sil"]}"/><path class="c-sulco" d="{D["sul"]}"/><path class="c-lin" d="{D["lin"]}"/><path class="c-borda" d="{D["sil"]}"/>'
CSSC='.c-massa{fill:#EEF4F5}.c-sulco{fill:#C9DEE3}.c-lin{fill:none;stroke:#0B5265;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}.c-borda{fill:none;stroke:#0B4556;stroke-width:2;stroke-linejoin:round}.c-cer{fill:#D6E6EA;stroke:#0B4556;stroke-width:1.6}'
if __name__=='__main__':
    from ver import folha
    I=[]
    for v,l in (('latE',('left',)),('medE',('left',)),('topo',('left','right')),('frente',('left','right'))):
        D=cortex(v,l,alt=300);D['svg']=svg_c(D);I.append((v,D))
    folha(I,'/tmp/c1.png',W=1700,zoom=1.9,css=CSSC)

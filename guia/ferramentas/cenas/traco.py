import numpy as np, ctypes
from scipy import ndimage as nd
from skimage import measure, morphology
from corpo import *
f32=np.ctypeslib.ndpointer(np.float32,flags='C');i32=np.ctypeslib.ndpointer(np.int32,flags='C')
lib.ras.argtypes=[ctypes.c_int,ctypes.c_int,ctypes.c_int,f32,i32,f32,i32,f32]
PELE,ROUPA,CALCA,SAPATO,CABELO,ROUPA2=1,2,3,4,5,6
NOME={1:'pele',2:'roupa',3:'calca',4:'sapato',5:'cabelo',6:'roupa2'}
V_BASE=forma();_bd=np.unique(F0[G0=='body'])
def perto(p):
    d=((V_BASE[_bd]-np.array(p))**2).sum(1);return int(_bd[d.argmin()])
MARCO={}
for s,k in ((1,'L'),(-1,'R')):
    for n,p in dict(olho=(.31,7.99,1.45),olho_i=(.17,7.97,1.37),olho_o=(.45,7.99,1.3),olho_c=(.31,8.07,1.45),olho_b=(.31,7.92,1.43),sob_i=(.13,8.2,1.5),sob_m=(.31,8.28,1.48),sob_o=(.5,8.2,1.33),asa=(.17,7.62,1.48),boca=(.21,7.32,1.42)).items(): MARCO[n+k]=perto((s*p[0],p[1],p[2]))
MARCO.update(nariz=perto((0,7.62,1.68)),subnariz=perto((0,7.55,1.6)),bocam=perto((0,7.33,1.57)),labio=perto((0,7.2,1.55)),raiz=perto((0,7.98,1.48)),queixo=perto((0,6.95,1.46)))
CEL=[b for b in ordem if b.startswith(('finger','metacarpal','wrist'))]; MAO=WT[:,[IB[b] for b in CEL]].sum(1)
def figura(pose,sexo='male',idade='young',peso='averageweight',roupa='male_casualsuit04',cabelo='short02',sapato='shoes01',mix=None,etnia=None,descalco=False,cam=(0,0),topo=None,extras=None,forma_v=None,manga=None):
    """cam=(azimute, elevação) em graus; devolve malhas projetadas"""
    v=forma_v if forma_v is not None else forma(sexo,idade,peso,etnia=etnia,mix=mix)
    vp=posa(v,pose);malhas=[];apaga=np.zeros(len(V0),bool)
    if roupa:
        p=proxy('clothes',roupa);x=veste(p,v);w=peso_proxy(p);c=compon(p['f'],len(p['ref']))
        xp=_lbs(x,w,v,pose);reg=np.zeros(len(x),int)
        for u in np.unique(c):
            m=c==u;reg[m]=CALCA if x[m,1].min()<-3 else ROUPA
        # peças pequenas dentro da camisa (gola, camiseta por baixo) viram roupa2
        malhas.append((xp,p['f'],reg[p['f'][:,0]]));apaga|=p['del_']
    if sapato and not descalco:
        p=proxy('clothes',sapato);malhas.append((_lbs(veste(p,v),peso_proxy(p),v,pose),p['f'],np.full(len(p['f']),SAPATO)));apaga|=p['del_']
    if cabelo:
        p=proxy('hair',cabelo);malhas.append((_lbs(veste(p,v),peso_proxy(p),v,pose),p['f'],np.full(len(p['f']),CABELO)))
    m=(G0=='body')&~apaga[F0].all(1);malhas.append((vp,F0[m],np.full(m.sum(),PELE)))
    return dict(malhas=malhas,vp=vp,cam=cam)
_cache={}
def _lbs(x,w,v,pose):
    J={j:v[i].mean(0) for j,i in SK['joints'].items()};RR,TT=_ossos(J,pose)
    return np.einsum('vb,bij,vj->vi',w,RR,x)+w@TT
def _ossos(J,pose):
    R={};P={}
    for b in ordem:
        h=J[B[b]['head']];t=J[B[b]['tail']];p=B[b]['parent'];Rp=R[p] if p else np.eye(3);hp=J[B[p]['head']] if p else h
        P[b]=(P[p]+Rp@(h-hp)) if p else h.copy();q=pose.get(b,{});r=Rp
        for ax,g in q.get('rot',[]): r=r@rot(ax,g)
        if 'dir' in q: r=entre(r@(t-h),q['dir'])@r
        if 'mira' in q:
            o=J[B[q['mira'][0]]['head']];r=entre(r@(o-h),q['mira'][1])@r
        if 'gira' in q: r=rot(r@(t-h),q['gira'])@r
        R[b]=r
    return np.stack([R[b] for b in ordem]),np.stack([P[b]-R[b]@J[B[b]['head']] for b in ordem])
def projeta(x,cam):
    az,el=cam;R=rot([1,0,0],el)@rot([0,1,0],-az);y=x@R.T;return np.stack([y[:,0],-y[:,1],y[:,2]],1)
def raster(fig,S=70,marg=.6,objetos=()):
    P=[projeta(m[0],fig['cam']) for m in fig['malhas']]
    us=[p[np.unique(m[1])] for p,m in zip(P,fig['malhas'])];a=np.concatenate(us);mn=a.min(0)[:2]-marg;mx=a.max(0)[:2]+marg
    W,H=[int(np.ceil(q*S)) for q in mx-mn];T=[];Rg=[]
    for p,(x,f,r) in zip(P,fig['malhas']):
        q=p.copy();q[:,:2]=(q[:,:2]-mn)*S
        T.append(q[f[:,[0,1,2]]].reshape(-1,9));T.append(q[f[:,[0,2,3]]].reshape(-1,9));Rg+= [r,r]
    T=np.ascontiguousarray(np.concatenate(T),np.float32);Rg=np.ascontiguousarray(np.concatenate(Rg),np.int32)
    Z=np.full((H,W),-1e9,np.float32);R=np.zeros((H,W),np.int32);N=np.zeros((H,W,3),np.float32)
    lib.ras(W,H,len(T),T,Rg,Z,R,N);return dict(Z=Z,R=R,N=N,mn=mn,S=S,W=W,H=H)
def suave(m,s): return nd.gaussian_filter(m.astype(np.float32),s)>.5
def rdp(p,e):
    if len(p)<3: return p
    k=np.zeros(len(p),bool);k[[0,-1]]=1;st=[(0,len(p)-1)]
    while st:
        a,b=st.pop()
        if b<=a+1: continue
        d=p[b]-p[a];L=np.hypot(*d);q=p[a+1:b]-p[a];h=np.abs(d[0]*q[:,1]-d[1]*q[:,0])/L if L>1e-6 else np.hypot(q[:,0],q[:,1]);i=h.argmax()
        if h[i]>e: i+=a+1;k[i]=1;st+=[(a,i),(i,b)]
    return p[k]
fmt=lambda v:('%.1f'%v).rstrip('0').rstrip('.').replace('-0.','-.').lstrip('0') if abs(v)<1 and abs(v)>=.05 else ('%.1f'%v).rstrip('0').rstrip('.').replace('-0','0') if abs(v)<.05 else ('%.1f'%v).rstrip('0').rstrip('.')
def num(l):
    o=''
    for v in l:
        s=fmt(v); o+=(s if (not o or s[0]=='-') else ' '+s)
    return o
def caminho(p,fechado):
    """catmull-rom para bézier, coordenadas relativas"""
    p=np.round(p,1);n=len(p)
    if n<2: return ''
    if fechado: g=lambda i:p[i%n]
    else: g=lambda i:p[min(max(i,0),n-1)]
    s='M'+num(p[0]);pos=p[0].copy()
    for i in range(n if fechado else n-1):
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2);L=np.hypot(*(c-b));la=max(np.hypot(*(b-a)),1e-6);ld=max(np.hypot(*(d-c)),1e-6)
        t1=(c-a)/max(np.hypot(*(c-a)),1e-6)*min(L,la*1.5)/3;t2=(d-b)/max(np.hypot(*(d-b)),1e-6)*min(L,ld*1.5)/3
        # cantos vivos ficam vivos
        def ang(u,w):
            nu,nw=np.hypot(*u),np.hypot(*w);return 1 if nu<1e-6 or nw<1e-6 else (u@w)/(nu*nw)
        if ang(b-a,c-b)<.2: t1=(c-b)/3
        if ang(c-b,d-c)<.2: t2=(c-b)/3
        c1=np.round(b+t1,1);c2=np.round(c-t2,1);e=c;s+='c'+num(np.concatenate([c1-pos,c2-pos,e-pos]));pos=e.copy()
    return s+('z' if fechado else '')
def liso(p,s,fechado):
    if len(p)<5: return p
    return np.stack([nd.gaussian_filter1d(p[:,i],s,mode='wrap' if fechado else 'nearest') for i in (0,1)],1) if fechado else _liso_ab(p,s)
def _liso_ab(p,s):
    q=np.stack([nd.gaussian_filter1d(p[:,i],s,mode='nearest') for i in (0,1)],1);q[0]=p[0];q[-1]=p[-1];return q
def areas(m,k,s=2.2,e=.6,minA=60):
    """máscara -> d (caminhos fechados, evenodd)"""
    d=''
    g=np.pad(nd.gaussian_filter(m.astype(np.float32),s),3)
    for c in measure.find_contours(g,.5):
        q=c[:-1,::-1]-3
        if len(q)<8: continue
        A=.5*abs(np.dot(q[:,0],np.roll(q[:,1],1))-np.dot(q[:,1],np.roll(q[:,0],1)))
        if A<minA: continue
        q=liso(q,2,True);j=q[:,0].argmin();q=np.roll(q,-j,0);h=len(q)//2;q=np.concatenate([rdp(q[:h+1],e),rdp(np.concatenate([q[h:],q[:1]]),e)[1:-1]])
        d+=caminho(q*k,True)
    return d
def linhas(E,k,minL=26,s=3,e=.6,dist=None):
    """mapa de bordas -> traços"""
    sk=morphology.skeletonize(E);H,W=sk.shape;pts=set(map(tuple,np.argwhere(sk)));viz=lambda p:[(p[0]+a,p[1]+b) for a in(-1,0,1) for b in(-1,0,1) if (a or b) and (p[0]+a,p[1]+b) in pts]
    # tira cantos duplicados da conectividade 8
    grau={p:len(viz(p)) for p in pts};nos={p for p in pts if grau[p]!=2};vis=set();out=[]
    def anda(a,b):
        c=[a,b];vis.add((a,b));vis.add((b,a))
        while b not in nos:
            n=[q for q in viz(b) if q!=a and (b,q) not in vis and q!=c[-2]]
            if not n: break
            a,b=b,n[0];vis.add((a,b));vis.add((b,a));c.append(b)
            if b==c[0]: break
        return c
    for p in nos:
        for q in viz(p):
            if (p,q) not in vis: out.append(anda(p,q))
    for p in pts:
        for q in viz(p):
            if (p,q) not in vis and p not in nos and q not in nos: out.append(anda(p,q))
    # poda pontas curtas e junta trechos nos nós
    fim=lambda c:(c[0],c[-1]);mudou=True
    from collections import defaultdict
    def liga(cs):
        while True:
            ponta=defaultdict(list)
            for i,c in enumerate(cs):
                if c[0]!=c[-1]: ponta[c[0]].append((i,0));ponta[c[-1]].append((i,1))
            par=None
            for p,l in ponta.items():
                if len(l)==2 and l[0][0]!=l[1][0]: par=l;break
                if len(l)>=3:
                    best=None
                    for x in range(len(l)):
                        for y in range(x+1,len(l)):
                            if l[x][0]==l[y][0]: continue
                            def dirn(t):
                                c=cs[t[0]];c=c if t[1]==0 else c[::-1];q=c[min(8,len(c)-1)];u=np.array(q)-np.array(c[0]);return u/max(np.hypot(*u),1e-6)
                            co=dirn(l[x])@dirn(l[y])
                            if co<-.75 and (best is None or co<best[0]): best=(co,l[x],l[y])
                    if best: par=[best[1],best[2]];break
            if not par: return cs
            (i,a),(j,b)=par;ci=cs[i] if a==1 else cs[i][::-1];cj=cs[j] if b==0 else cs[j][::-1];n=ci+cj[1:];cs=[c for t,c in enumerate(cs) if t not in(i,j)]+[n]
    out=[c for c in out if len(c)>=7 or not any(grau.get(x,0)==1 for x in fim(c))]
    out=liga(out);d=''
    for c in out:
        q=np.array(c,float)[:,::-1];L=np.hypot(*np.diff(q,axis=0).T).sum()
        fech=c[0]==c[-1] and len(c)>10
        if L<minL: continue
        if fech: q=liso(q[:-1],s,True);h=len(q)//2;q=np.concatenate([rdp(q[:h+1],e),rdp(np.concatenate([q[h:],q[:1]]),e)[1:-1]])
        else: q=rdp(liso(q,s,False),e)
        d+=caminho(q*k,fech)
    return d
def desenha(fig,alt=None,k=None,S=70,luz=(-.45,.55,.7),olhos='aberto',boca='neutra',sombra=.42,rosto=True,limiar=.3,extraE=None,mao_fina=True,sobr=0):
    r=raster(fig,S);Z,R,N=r['Z'],r['R'],r['N'];H,W=R.shape
    if k is None: k=(alt/H) if alt else .25
    # cabelo e roupa com borda limpa
    hb=R==CABELO
    if hb.any():
        g=nd.gaussian_filter(hb.astype(np.float32),S*.045);novo=g>.5;fundo=(R==0)
        rr=R.copy();rr[novo]=CABELO;tira=hb&~novo
        if tira.any():
            idx=nd.distance_transform_edt(hb,return_distances=False,return_indices=True);rr[tira]=R[idx[0][tira],idx[1][tira]];
        R=rr
    E=np.zeros((H,W),bool);bg=R==0;Zz=np.where(bg,-50,Z)
    pele=R==PELE;lim=np.full((H,W),limiar,np.float32)
    if mao_fina:
        # mãos: limiar menor para separar os dedos
        vm=fig['vp'][MAO>.6];p=projeta(vm,fig['cam']);xy=((p[:,:2]-r['mn'])*S).astype(int);mm=np.zeros((H,W),bool);ok=(xy[:,0]>=0)&(xy[:,0]<W)&(xy[:,1]>=0)&(xy[:,1]<H)
        zz=Z[xy[ok,1],xy[ok,0]];o2=np.where(ok)[0][np.abs(zz-p[ok,2])<.25];mm[xy[o2,1],xy[o2,0]]=1;mm=nd.binary_dilation(mm,iterations=int(S*.09))&pele;lim[mm]=.055
    for ax in (0,1):
        a=[slice(None)]*2;b=[slice(None)]*2;a[ax]=slice(0,-1);b[ax]=slice(1,None);a=tuple(a);b=tuple(b)
        dz=np.abs(Zz[a]-Zz[b]);l=np.minimum(lim[a],lim[b]);e=((R[a]!=R[b])|(dz>l))&~(bg[a]&bg[b])
        # cabelo contra cabelo não gera linha interna
        e&=~((R[a]==CABELO)&(R[b]==CABELO));E[a]|=e
    if extraE is not None: E|=extraE(r)
    E=nd.binary_closing(np.pad(E,4),iterations=2)[4:-4,4:-4]
    s='';ordem_r=[PELE,CALCA,ROUPA,ROUPA2,SAPATO,CABELO]
    sil=areas(~bg,k,s=1.6)
    for q in ordem_r:
        m=R==q
        if m.sum()<80: continue
        s+=f'<path class="p-{NOME[q]}" d="{areas(nd.binary_dilation(m,iterations=1),k,s=1.4,minA=40)}"/>'
    if sombra:
        l=np.array(luz)/np.linalg.norm(luz);l=np.array([l[0],-l[1],l[2]]);n=np.stack([nd.gaussian_filter(N[...,i],S*.035) for i in range(3)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-6
        sh=((n@l)<sombra)&~bg&(R!=CABELO);sh=suave(sh,S*.03);d=areas(sh&~bg,k,s=2,minA=S*S*.05,e=.8)
        if d: s+=f'<path class="p-sombra" d="{d}"/>'
    s+=f'<path class="p-t" d="{linhas(E,k,minL=S*.32)}"/>'
    if rosto: s+=face(fig,r,k,S,olhos,boca,sobr)
    return dict(svg=s,w=W*k,h=H*k,r=r,k=k,fig=fig)
def ponto(D,p):
    q=projeta(np.atleast_2d(p),D['fig']['cam'])[0];r=D['r'];return (q[:2]-r['mn'])*r['S']*D['k']
def face(fig,r,k,S,olhos,boca,sobr):
    vp=fig['vp'];P={n:projeta(vp[[i]],fig['cam'])[0] for n,i in MARCO.items()};H,W=r['R'].shape
    def vis(n,t=.16):
        x,y=((P[n][:2]-r['mn'])*S).astype(int);return 0<=x<W and 0<=y<H and r['R'][y,x]!=CABELO and r['Z'][y,x]-P[n][2]<t
    q=lambda n:(P[n][:2]-r['mn'])*S*k;up=q('raiz')-q('queixo');up=up/max(np.hypot(*up),1e-6);s='';L=''
    for d in 'LR':
        if vis('olho'+d):
            a,b,c,o,i=q('olho_i'+d),q('olho_o'+d),q('olho_c'+d),q('olho'+d),q('olho_b'+d);w=np.hypot(*(b-a))
            if w>1.2*k/.25*.6:
                if olhos=='fechado': m=i+(i-c)*.15;L+=f'M{num(a+(b-a)*.05)}Q{num(m+(m-(a+b)/2)*.8)} {num(b)}'
                else:
                    s+=f'<circle class="p-olho" cx="{fmt(o[0])}" cy="{fmt(o[1])}" r="{fmt(max(.9,min(w*.24,2.6*k/.25)))}"/>';t=c+(c-i)*.12;L+=f'M{num(a)}Q{num(t+(t-(a+b)/2)*.7)} {num(b)}'
        if vis('sob_m'+d):
            a,m,b=q('sob_i'+d),q('sob_m'+d),q('sob_o'+d);a=a+up*sobr;L+=f'M{num(a)}Q{num(m+up*np.hypot(*(b-a))*.12)} {num(b)}'
    if vis('subnariz',.25) and vis('asaL') and vis('asaR'):
        a,b,m=q('asaL'),q('asaR'),q('subnariz');a=m+(a-m)*.75;b=m+(b-m)*.75;L+=f'M{num(a)}Q{num(m-up*np.hypot(*(b-a))*.25)} {num(b)}'
    elif vis('asaL') or vis('asaR'):
        d='L' if vis('asaL') else 'R';a,m=q('asa'+d),q('subnariz');L+=f'M{num(a+up*1.2)}Q{num(a-(m-a)*.25-up*.6)} {num(a+(m-a)*.45-up*.4)}'
    vb=[d for d in 'LR' if vis('boca'+d,.2)]
    if vb:
        a=q('bocaL') if 'L' in vb else q('bocam');b=q('bocaR') if 'R' in vb else q('bocam');m=q('bocam') if len(vb)==2 else (a+b)/2;w=np.hypot(*(b-a));cv={'neutra':.02,'sorriso':-.28,'triste':.28}.get(boca,0)
        if boca=='aberta': s+=f'<ellipse class="p-boca" cx="{fmt(m[0])}" cy="{fmt(m[1])}" rx="{fmt(w*.3)}" ry="{fmt(w*.26)}"/>'
        else:
            a2=a+up*w*(.1 if boca=='sorriso' else -.08 if boca=='triste' else 0);b2=b+up*w*(.1 if boca=='sorriso' else -.08 if boca=='triste' else 0);L+=f'M{num(a2)}Q{num(m+up*w*cv)} {num(b2)}'
    return s+(f'<path class="p-t p-f" d="{L}"/>' if L else '')

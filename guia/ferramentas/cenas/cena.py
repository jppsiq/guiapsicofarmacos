from traco import *
import traco
# ---------- geometria auxiliar ----------
def caixa(c,t,gira=0,cls='movel',raio=0,eixo=(0,1,0)):
    """caixa com cantos suavizados pela superelipse"""
    c=np.array(c,float);t=np.array(t,float)/2;n=10
    V=[];F=[]
    for ax in range(3):
        for s in(-1,1):
            u=(ax+1)%3;w=(ax+2)%3;b=len(V)
            for i in range(n+1):
                for j in range(n+1):
                    p=np.zeros(3);p[ax]=s;p[u]=2*i/n-1;p[w]=2*j/n-1;V.append(p)
            for i in range(n):
                for j in range(n): a=b+i*(n+1)+j;F.append([a,a+1,a+n+2,a+n+1])
    V=np.array(V)*t
    if raio:
        q=np.clip(V,-(t-raio),t-raio);d=V-q;l=np.linalg.norm(d,axis=1,keepdims=True);V=np.where(l>raio,q+d/np.maximum(l,1e-9)*raio,V)
    if gira: V=V@rot(eixo,gira).T
    return dict(tipo='obj',v=V+c,f=np.array(F),cls=cls)
def cilindro(a,b,r,cls='movel',r2=None,n=28,tampa=True):
    a=np.array(a,float);b=np.array(b,float);r2=r if r2 is None else r2;d=b-a;M=entre(np.array([0,1.,0]),d);an=np.linspace(0,2*np.pi,n,endpoint=False);m=8;V=[];F=[]
    L=np.linalg.norm(d)
    for i in range(m+1):
        q=r+(r2-r)*i/m
        for x in an: V.append([q*np.cos(x),L*i/m,q*np.sin(x)])
    for i in range(m):
        for j in range(n): F.append([i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j])
    if tampa:
        for i in(0,m):
            k=len(V);V.append([0,L*i/m,0])
            for j in range(n): F.append([k,i*n+j,i*n+(j+1)%n,i*n+(j+1)%n])
    return dict(tipo='obj',v=np.array(V)@M.T+a,f=np.array(F),cls=cls)
def tubo(ps,r,cls='fio',n=10,passo=.12):
    """tubo por uma curva suave"""
    ps=np.array(ps,float);from scipy.interpolate import splprep,splev
    tck,_=splprep(ps.T,s=0,k=min(3,len(ps)-1));L=np.linalg.norm(np.diff(ps,axis=0),axis=1).sum();c=np.array(splev(np.linspace(0,1,max(8,int(L/passo))),tck)).T
    t=np.gradient(c,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);u=np.cross(t[0],[.3,.8,.5]);u/=np.linalg.norm(u);V=[];F=[];an=np.linspace(0,2*np.pi,n,endpoint=False)
    for i in range(len(c)):
        u=u-t[i]*(u@t[i]);u/=np.linalg.norm(u);w=np.cross(t[i],u)
        for x in an: V.append(c[i]+r*(np.cos(x)*u+np.sin(x)*w))
    for i in range(len(c)-1):
        for j in range(n): F.append([i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j])
    return dict(tipo='obj',v=np.array(V),f=np.array(F),cls=cls)
def esfera(c,r,cls='metal',n=24):
    c=np.array(c,float);r=np.array(r if np.ndim(r) else [r]*3,float);V=[];F=[]
    for i in range(n+1):
        for j in range(2*n): a=np.pi*i/n;b=np.pi*j/n;V.append([np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)])
    for i in range(n):
        for j in range(2*n): F.append([i*2*n+j,i*2*n+(j+1)%(2*n),(i+1)*2*n+(j+1)%(2*n),(i+1)*2*n+j])
    return dict(tipo='obj',v=np.array(V)*r+c,f=np.array(F),cls=cls)
def pessoa(pose,pos=(0,0,0),giro=None,pele=2,cab=1,cores=('roupa','calca','sapato'),sexo='male',idade='young',peso='averageweight',roupa='male_casualsuit04',cabelo='short02',sapato='shoes01',mix=None,etnia=None,olhos='aberto',boca='neutra',rosto=True,so=None,esc=1,sobr=0,barba=None,musc='averagemuscle'):
    v=forma(sexo,idade,peso,musc,etnia=etnia,mix=mix);M=[];apaga=np.zeros(len(V0),bool);G=np.eye(3) if giro is None else giro;leva=lambda x:x@G.T*esc+np.array(pos,float)
    if roupa:
        p=proxy('clothes',roupa);x=veste(p,v);c=compon(p['f'],len(p['ref']));reg=np.zeros(len(x),int)
        for u in np.unique(c): m=c==u;reg[m]=1 if x[m,1].min()<-3 else 0
        r=reg[p['f'][:,0]];xp=leva(_lbs2(x,peso_proxy(p),v,pose))
        if (r==0).any(): M.append((xp,p['f'][r==0],f'p-{cores[0]}'))
        if (r==1).any(): M.append((xp,p['f'][r==1],f'p-{cores[1]}'))
        apaga|=p['del_']
    if sapato:
        p=proxy('clothes',sapato);x=veste(p,v);c=compon(p['f'],len(p['ref']));meia=np.array([x[c==u,1].max()>-6.6 for u in c]) if roupa else np.zeros(len(x),bool)
        M.append((leva(_lbs2(x,peso_proxy(p),v,pose)),p['f'][~meia[p['f'][:,0]]],f'p-{cores[2]}'));apaga|=p['del_']
    if cabelo: p=proxy('hair',cabelo);M.append((leva(_lbs2(veste(p,v),peso_proxy(p),v,pose)),p['f'],f'p-cabelo c{cab}'))
    if barba: p=proxy('hair',barba);M.append((leva(_lbs2(veste(p,v),peso_proxy(p),v,pose)),p['f'],f'p-cabelo c{cab}'))
    vp=leva(posa(v,pose));m=(G0=='body')&~apaga[F0].all(1);M.append((vp,F0[m],f'p-pele t{pele}'))
    if so is not None: M=[(x,f[so(x[f].mean(1))],c) for x,f,c in M]
    return dict(tipo='pessoa',malhas=[q for q in M if len(q[1])],vp=vp,olhos=olhos,boca=boca,rosto=rosto,sobr=sobr,esc=esc,v=v,pose=pose,G=G,pos=np.array(pos,float))
_lbs2=traco._lbs
def osso(P,b,q='head'):
    J={j:P['v'][i].mean(0) for j,i in SK['joints'].items()};RR,TT=traco._ossos(J,P['pose']);i=IB[b];return (RR[i]@J[B[b][q]]+TT[i])@P['G'].T*P['esc']+P['pos']
def desenha_cena(itens,cam=(0,0),alt=None,k=None,S=60,luz=(-.45,.55,.7),sombra=.4,limiar=.3,marg=.35,e=.95,lim_obj=.12,recorte=None,minL=.3,suav=2.4):
    ms=[];pes=[]
    for t in itens:
        if t['tipo']=='obj': ms.append((t['v'],t['f'],t['cls'],None))
        else:
            for m in t['malhas']: ms.append((*m,len(pes)))
            pes.append(t)
    P=[projeta(m[0],cam) for m in ms];us=[p[np.unique(m[1])] for p,m in zip(P,ms)];a=np.concatenate(us);mn=a.min(0)[:2]-marg;mx=a.max(0)[:2]+marg
    if recorte: mn=np.array(recorte[:2],float);mx=np.array(recorte[2:],float)
    W,H=[int(np.ceil(q*S)) for q in mx-mn];Z=np.full((H,W),-1e9,np.float32);R=np.zeros((H,W),np.int32);N=np.zeros((H,W,3),np.float32);T=[];Rg=[]
    for i,(p,m) in enumerate(zip(P,ms)):
        q=p.copy();q[:,:2]=(q[:,:2]-mn)*S;f=m[1];T+=[q[f[:,[0,1,2]]].reshape(-1,9),q[f[:,[0,2,3]]].reshape(-1,9)];Rg+=[np.full(2*len(f),i+1)]
    T=np.ascontiguousarray(np.concatenate(T),np.float32);Rg=np.ascontiguousarray(np.concatenate(Rg),np.int32);lib.ras(W,H,len(T),T,Rg,Z,R,N)
    if k is None: k=alt/H if alt else .25
    cls=['']+[m[2] for m in ms];ecab=np.array([c.startswith('p-cabelo') for c in cls]);eobj=np.array([False]+[m[3] is None for m in ms]);epele=np.array([c.startswith('p-pele') for c in cls])
    for i in np.where(ecab)[0]:   # cabelo com borda limpa
        hb=R==i
        if hb.sum()<50: continue
        dono=ms[i-1][3];meu=np.isin(R,[j+1 for j,m in enumerate(ms) if m[3]==dono])
        g=nd.gaussian_filter(hb.astype(np.float32),S*.05);novo=(g>.5)&(meu|(R==0));tira=hb&~novo;rr=R.copy();rr[novo]=i
        if tira.any(): ix=nd.distance_transform_edt(hb,return_distances=False,return_indices=True);rr[tira]=R[ix[0][tira],ix[1][tira]]
        R=rr
    bg=R==0;Zz=np.where(bg,-60,Z);lim=np.where(eobj[R],lim_obj,limiar).astype(np.float32);masc_m=np.zeros((H,W),bool)
    for t in pes:
        q=projeta(t['vp'][MAO>.6],cam);xy=((q[:,:2]-mn)*S).astype(int);ok=(xy[:,0]>=0)&(xy[:,0]<W)&(xy[:,1]>=0)&(xy[:,1]<H);zz=Z[xy[ok,1],xy[ok,0]];o2=np.where(ok)[0][np.abs(zz-q[ok,2])<.25*t['esc']];masc_m[xy[o2,1],xy[o2,0]]=1
    if masc_m.any(): masc_m=nd.binary_dilation(masc_m,iterations=int(S*.09))&epele[R];lim[masc_m]=.06
    E=np.zeros((H,W),bool)
    for ax in (0,1):
        a=[slice(None)]*2;b=[slice(None)]*2;a[ax]=slice(0,-1);b[ax]=slice(1,None);a=tuple(a);b=tuple(b);dz=np.abs(Zz[a]-Zz[b]);l=np.minimum(lim[a],lim[b])
        nn=(N[a]*N[b]).sum(-1);vinco=(nn<.72)&eobj[R[a]]&(R[a]==R[b])
        e_=((R[a]!=R[b])|(dz>l)|vinco)&~(bg[a]&bg[b])&~(ecab[R[a]]&(R[a]==R[b]));E[a]|=e_
    E=nd.binary_closing(np.pad(E,4),iterations=2)[4:-4,4:-4];s=''
    usados={}
    for i in range(1,len(cls)):
        m=R==i
        if m.sum()<S*S*.004: continue
        usados.setdefault(cls[i],[]).append(m)
    for c,l in usados.items():
        m=np.any(l,0);s+=f'<path class="{c}" d="{areas(nd.binary_dilation(m,iterations=1),k,s=1.6,minA=S*S*.008,e=e)}"/>'
    if sombra:
        l=np.array(luz)/np.linalg.norm(luz);l=np.array([l[0],-l[1],l[2]]);n=np.stack([nd.gaussian_filter(N[...,i],S*.04) for i in range(3)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-6
        sh=((n@l)<sombra)&~bg&~ecab[R]&~eobj[R];sh=suave(sh,S*.035)&~bg;d=areas(sh,k,s=2.2,minA=S*S*.09,e=1.2)
        if d: s+=f'<path class="p-sombra" d="{d}"/>'
    s+=f'<path class="p-t" d="{linhas(E,k,minL=S*minL,s=suav,e=e)}"/>'
    r=dict(mn=mn,S=S,Z=Z,R=np.where(ecab[R],CABELO,R*0+1))
    for t in pes:
        if t['rosto']: s+=face(dict(vp=t['vp'],cam=cam),r,k*t['esc'] if 0 else k,S,t['olhos'],t['boca'],t['sobr'])
    return dict(svg=s,w=W*k,h=H*k,k=k,mn=mn,S=S,cam=cam)
def loc(D,p):
    q=projeta(np.atleast_2d(np.array(p,float)),D['cam'])[0];return (q[:2]-D['mn'])*D['S']*D['k']
# ---------- atalhos de postura ----------
def bracos(L=None,R=None):
    """cada um: (dir braço, dir antebraço, dir mão[, giro do antebraço])"""
    p={}
    for s,q in(('L',L),('R',R)):
        if q is None: continue
        p['upperarm01.'+s]={'dir':q[0]}
        if len(q)>4: p['upperarm01.'+s]['gira']=q[4]
        p['lowerarm01.'+s]={'dir':q[1]}
        if len(q)>3 and q[3] is not None: p['lowerarm01.'+s]['gira']=q[3]
        if q[2] is not None: p['wrist.'+s]={'dir':q[2]}
    return p
def pernas(L=None,R=None):
    p={}
    for s,q in(('L',L),('R',R)):
        if q is None: continue
        p['upperleg01.'+s]={'dir':q[0]};p['lowerleg01.'+s]={'dir':q[1]}
        if len(q)>2 and q[2] is not None: p['foot.'+s]={'dir':q[2]}
    return p
def dedos(s,curva=20,junta=1,polegar=0):
    """curva: flexão por falange; junta: aproxima os dedos"""
    p={};e=1 if s=='L' else -1;J={j:V_BASE[i].mean(0) for j,i in SK['joints'].items()};d=lambda b:(lambda q:q/np.linalg.norm(q))(J[B[b]['tail']]-J[B[b]['head']])
    m=d(f'finger3-1.{s}');pal=np.cross(J[B[f'finger2-1.{s}']['head']]-J[B[f'finger5-1.{s}']['head']],m);pal/=np.linalg.norm(pal);pal*=e   # normal da palma
    for i in range(2,6):
        for j in range(1,4):
            b=f'finger{i}-{j}.{s}';q=[]
            if j==1 and junta: a=d(b);c=np.cross(a,m);g=np.degrees(np.arcsin(np.clip(c@pal,-1,1)));q.append((pal,g*junta))
            ax=np.cross(d(b),pal);q.append((ax,-curva));p[b]={'rot':q}
    if polegar:
        for j in (2,3): b=f'finger1-{j}.{s}';p[b]={'rot':[(np.cross(d(b),pal),polegar)]}
    return p
EMPE=pernas((( .05,-1,.0),(.02,-1,-.02),None),((-.05,-1,.0),(-.02,-1,-.02),None))
SOLTO=bracos(((.2,-1,-.03),(.06,-1,.16),None),((-.2,-1,-.03),(-.06,-1,.16),None))
SENTA=pernas(((.1,-.06,1),(.02,-1,.04),(0,-.25,1)),((-.1,-.06,1),(-.02,-1,.04),(0,-.25,1)))

def ik(pose,lado,alvo,polo,mao=None,formav=None,palma=None,folga=.0,**fm):
    """braço que leva o centro da palma ao alvo (referencial do corpo); polo: para onde o cotovelo aponta"""
    v=formav if formav is not None else forma(fm.get('sexo','male'),fm.get('idade','young'),musc=fm.get('musc','minmuscle' if fm.get('sexo','male')=='male' else 'averagemuscle'))
    J={j:v[i].mean(0) for j,i in SK['joints'].items()};RR,TT=traco._ossos(J,pose);p=lambda b,q='head':RR[IB[b]]@J[B[b][q]]+TT[IB[b]];r=lambda a,b:np.linalg.norm(J[B[a]['head']]-J[B[b]['head']])
    o=p('upperarm01.'+lado);L1=r('upperarm01.'+lado,'lowerarm01.'+lado);L2=r('lowerarm01.'+lado,'wrist.'+lado);LM=r('wrist.'+lado,'finger3-1.'+lado)*.75
    t=np.array(alvo,float);m=np.array(mao,float) if mao is not None else None
    if m is not None: m/=np.linalg.norm(m);t=t-m*LM
    else: L2=L2+LM
    d=t-o;D=min(np.linalg.norm(d),(L1+L2)*.995);u=d/np.linalg.norm(d);a=(L1**2-L2**2+D**2)/(2*D);h=np.sqrt(max(L1**2-a*a,0));q=np.array(polo,float);q=q-u*(q@u);q/=np.linalg.norm(q);e=o+u*a+q*h
    r_={'upperarm01.'+lado:{'mira':('lowerarm01.'+lado,e-o)},'lowerarm01.'+lado:{'mira':('wrist.'+lado,o+u*D-e)}}
    if m is not None: r_['wrist.'+lado]={'mira':('finger3-1.'+lado,m)}
    out={**pose,**r_}
    if palma is not None:  # gira o antebraço para a palma olhar para "palma"
        RR,TT=traco._ossos(J,out);p=lambda b,q='head':RR[IB[b]]@J[B[b][q]]+TT[IB[b]];ax=p('finger3-1.'+lado)-p('wrist.'+lado);ax/=np.linalg.norm(ax)
        n=np.cross(p('finger2-1.'+lado)-p('finger5-1.'+lado),ax)*(-1 if lado=='L' else 1);n/=np.linalg.norm(n);w=np.array(palma,float);w=w-ax*(w@ax);w/=np.linalg.norm(w)
        g=np.degrees(np.arctan2(np.cross(n,w)@ax,n@w));out['wrist.'+lado]={**out.get('wrist.'+lado,{}),'gira':g*.5};out['lowerarm02.'+lado]={'gira':g*.5}
    return out

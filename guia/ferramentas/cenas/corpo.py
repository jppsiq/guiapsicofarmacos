import json,glob,ctypes,functools,numpy as np
A='/home/claude/anat/';M=A+'mh/makehuman/data/';D=A+'mhd/package/public/data/proxies/'
lib=ctypes.CDLL(A+'py/ras.so')
def _obj():
    V=[];F=[];G=[];g=''
    for l in open(M+'3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g=l[2:].strip()
        elif l.startswith('f '):
            i=[int(x.split('/')[0])-1 for x in l.split()[1:]]; F.append(i if len(i)==4 else i+[i[2]]); G.append(g)
    return np.array(V),np.array(F),np.array(G)
V0,F0,G0=_obj()
@functools.lru_cache(None)
def alvo(n):
    d=np.zeros_like(V0)
    for l in open(M+'targets/macrodetails/'+n+'.target'):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); d[int(a[0])]=[float(x) for x in a[1:4]]
    return d
def forma(sexo='male',idade='young',peso='averageweight',musc='averagemuscle',etnia=None,mix=None):
    """idade: young, old, child; mix: dict de (sexo,idade)->peso"""
    et=etnia or {'african':1/3,'asian':1/3,'caucasian':1/3}; v=V0.copy()
    for (s,i),p in (mix or {(sexo,idade):1}).items():
        v+=p*alvo(f'universal-{s}-{i}-{musc}-{peso}')
        for e,q in et.items(): v+=p*q*alvo(f'{e}-{s}-{i}')
    return v
SK=json.load(open(M+'rigs/default.mhskel'));B=SK['bones'];W0=json.load(open(M+'rigs/default_weights.mhw'))['weights']
ordem=[];_r=dict(B)
while _r:
    for b in list(_r):
        if _r[b]['parent'] is None or _r[b]['parent'] in ordem: ordem.append(b);_r.pop(b)
IB={b:i for i,b in enumerate(ordem)};WT=np.zeros((len(V0),len(ordem)))
for b,l in W0.items():
    for v,w in l: WT[int(v),IB[b]]+=w
s=WT.sum(1);WT[s==0,IB['root']]=1;WT/=WT.sum(1,keepdims=True)
# olhos, dentes e cabelo auxiliares seguem a cabeça
for g in set(G0):
    if g.startswith(('helper-hair','helper-upper')): ids=np.unique(F0[G0==g]); WT[ids]=0; WT[ids,IB['head']]=1
def rot(ax,deg):
    ax=np.asarray(ax,float);ax=ax/np.linalg.norm(ax);t=np.radians(deg);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def entre(a,b):
    a=a/np.linalg.norm(a);b=np.asarray(b,float);b=b/np.linalg.norm(b);c=np.cross(a,b);s=np.linalg.norm(c);d=a@b
    if s<1e-8: return np.eye(3) if d>0 else rot([1,0,0] if abs(a[0])<.9 else [0,1,0],180)
    return rot(c,np.degrees(np.arctan2(s,d)))
def posa(v,pose):
    """pose: osso -> {'dir':(x,y,z) no mundo, 'gira':graus no próprio eixo, 'rot':[(eixo,graus)...] no referencial do repouso já levado pelo pai}
    eixos: x para a esquerda da pessoa, y para cima, z para a frente"""
    J={j:v[i].mean(0) for j,i in SK['joints'].items()};R={};P={}
    for b in ordem:
        h=J[B[b]['head']];t=J[B[b]['tail']];p=B[b]['parent'];Rp=R[p] if p else np.eye(3);hp=J[B[p]['head']] if p else h
        P[b]=(P[p]+Rp@(h-hp)) if p else h.copy();q=pose.get(b,{});r=Rp
        for ax,g in q.get('rot',[]): r=r@rot(ax,g)
        if 'dir' in q: r=entre(r@(t-h),q['dir'])@r
        if 'mira' in q: # osso + cadeia: aponta o segmento cabeça->junta alvo
            o=J[B[q['mira'][0]]['head']];r=entre(r@(o-h),q['mira'][1])@r
        if 'gira' in q: r=rot(r@(t-h),q['gira'])@r
        R[b]=r
    RR=np.stack([R[b] for b in ordem]);TT=np.stack([P[b]-R[b]@J[B[b]['head']] for b in ordem])
    A_=np.einsum('vb,bij->vij',WT,RR);t_=WT@TT
    return np.einsum('vij,vj->vi',A_,v)+t_
@functools.lru_cache(None)
def proxy(cat,nome):
    d=json.load(open(f'{D}{cat}/{nome}/{nome}.json'));f=np.array(d['faces']).reshape(-1,11 if d['faces'][0]&32 else 10)[:,1:5]
    dv=np.array(d['metadata'].get('deleteVerts') or [],bool)
    return dict(ref=np.array(d['ref_vIdxs']),w=np.array(d['weights']),off=np.array(d['offsets']),f=f,del_=dv)
def compon(f,n):
    p=np.arange(n)
    def a(i):
        while p[i]!=i: p[i]=p[p[i]];i=p[i]
        return i
    for q in f:
        r=a(q[0])
        for k in q[1:]: p[a(k)]=r
    return np.array([a(i) for i in range(n)])
def veste(px,vb,wt_pose=None):
    # offsets em unidades do corpo; aplicados no repouso
    return (vb[px['ref']]*px['w'][...,None]).sum(1)+px['off']
def peso_proxy(px):
    w=(WT[px['ref']]*px['w'][...,None]).sum(1);w=np.clip(w,0,None);return w/w.sum(1,keepdims=True)

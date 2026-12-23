import json,sys,os
from cena import *;from ver import folha
C={}
def cena(n):
    def d(f): C[n]=f;return f
    return d
Q=15  # unidades do desenho por decímetro
def faz(itens,cam,pts=None,**kw):
    S=kw.pop('S',60);q=kw.pop('q',Q);D=desenha_cena(itens,cam=cam,S=S,k=q/S,**kw);D['pts']={n:[round(float(z),1) for z in loc(D,p)] for n,p in (pts or {}).items()};return D
CHAO_S=-4.75;CHAO_P=-8.35
def cadeira(x=0,z=0,cls='p-movel2',enc=True,gira=0,y0=0):
    G=rot([0,1,0],gira);o=np.array([x,y0,z]);r=[];
    def cx(c,t,ra,cl=cls):
        b=caixa(c,t,cls=cl,raio=ra);b['v']=b['v']@G.T+o;return b
    r.append(cx((0,-.55,-.2),(3.5,.45,3.3),.18));
    if enc: r.append(cx((0,2.5,-2.05),(3.4,4.6,.4),.18))
    for sx in(-1.45,1.45):
        for sz in(-1.6,1.2):
            c=cilindro((sx,-.7,sz),(sx,CHAO_S,sz),.13,cls='p-metal');c['v']=c['v']@G.T+o;r.append(c)
    return r
def poltrona(x=0,z=0,gira=0,cls='p-movel2'):
    G=rot([0,1,0],gira);o=np.array([x,0,z]);r=[]
    for c,t,ra in(((0,-1.55,.1),(4.4,2.3,4.3),.4),((0,2.3,-2.3),(4.8,6.2,1.1),.45),((-2.55,-.8,.1),(1.0,3.9,4.5),.4),((2.55,-.8,.1),(1.0,3.9,4.5),.4)):
        b=caixa(c,t,cls=cls,raio=ra);b['v']=b['v']@G.T+o;r.append(b)
    for sx in(-2.2,2.2):
        for sz in(-1.7,1.7): c=cilindro((sx,-2.6,sz),(sx,CHAO_S,sz),.16,cls='p-metal');c['v']=c['v']@G.T+o;r.append(c)
    return r
def gira(p,g): return rot([0,1,0],g)
relaxa=lambda:{**dedos('L',14),**dedos('R',14)}
def cabeca(ax,g): return {'neck01':{'rot':[(ax,g*.35)]},'neck02':{'rot':[(ax,g*.25)]},'head':{'rot':[(ax,g*.4)]}}
def tronco(ax,g): return {b:{'rot':[(ax,g/3)]} for b in('spine04','spine03','spine02')}
JUNTO=pernas(((-.05,-1,.0),(-.02,-1,-.02),None),((.05,-1,.0),(.02,-1,-.02),None))
MARC=lambda p:{'cabeca':osso(p,'head','tail')}
@cena('lateral')
def _():
    lat={**pernas(((.0,-.5,.95),(.0,-.92,-.42),(0,-.9,.25)),((-.02,-1,.1),(0,-1,-.12),(0,-1,.12))),**bracos(((-.25,-.32,1),(-.4,1,.12),(-.35,.9,-.25),30),((-.15,-.05,1),(0,1,.12),(0,1,.05),0)),**cabeca((1,0,0),-24),**dedos('L',6),**dedos('R',12)}
    p=pessoa(lat,giro=rot([0,0,1],90),roupa='male_casualsuit04',olhos='fechado',pele=3,cab=2,sapato='shoes01')
    J=p['vp'];mm=lambda i:p['vp'][i]
    return faz([p],(0,60),dict(cabeca=osso(p,'head','tail'),maoL=osso(p,'wrist.L','tail'),maoR=osso(p,'wrist.R','tail'),joelho=osso(p,'lowerleg01.L'),boca=mm(MARCO['bocam'])))
@cena('respirar')
def _():
    r=ik(ik({**SENTA},'L',(-.35,4.6,1.45),(1,-.7,.3),mao=(-1,.18,.05),palma=(0,0,-1),sexo='female'),'R',(.25,2.35,1.5),(-1,-.5,.2),mao=(1,-.05,.1),palma=(0,0,-1),sexo='female')
    p=pessoa({**r,**dedos('L',8),**dedos('R',8)},sexo='female',roupa='female_casualsuit01',cabelo='long01',sapato='shoes01',olhos='fechado',boca='sorriso',pele=2)
    return faz(cadeira()+[p],(24,8),dict(peito=osso(p,'spine01'),barriga=osso(p,'spine04')))
@cena('corpo')
def _():
    r={**JUNTO,**bracos(((.42,-1,.0),(.3,-1,.12),(.22,-1,.1),70),((-.42,-1,.0),(-.3,-1,.12),(-.22,-1,.1),-70)),**dedos('L',8),**dedos('R',8)}
    p=pessoa(r,roupa='male_casualsuit04',cabelo='short01',pele=2,sapato='shoes01',musc='minmuscle');vp=p['vp'];z=dict(cabeca=osso(p,'head','tail'),olho=vp[MARCO['olhoL']],boca=vp[MARCO['bocam']],pescoco=osso(p,'neck01'),ombro=osso(p,'upperarm01.L'),peito=osso(p,'spine01'),abdome=osso(p,'spine04'),pelve=osso(p,'root'),maoL=osso(p,'wrist.L','tail'),maoR=osso(p,'wrist.R','tail'),bracoR=osso(p,'lowerarm01.R'),coxa=osso(p,'upperleg02.L'),joelhoL=osso(p,'lowerleg01.L'),joelhoR=osso(p,'lowerleg01.R'),peL=osso(p,'foot.L'),peR=osso(p,'foot.R'))
    return faz([p],(0,2),z)
@cena('corpoM')
def _():
    r={**EMPE,**bracos(((.42,-1,.0),(.3,-1,.12),(.22,-1,.1),70),((-.42,-1,.0),(-.3,-1,.12),(-.22,-1,.1),-70)),**dedos('L',8),**dedos('R',8)}
    p=pessoa(r,sexo='female',roupa='female_casualsuit01',cabelo='ponytail01',pele=3,cab=2,sapato='shoes01');vp=p['vp'];z=dict(cabeca=osso(p,'head','tail'),olho=vp[MARCO['olhoL']],boca=vp[MARCO['bocam']],pescoco=osso(p,'neck01'),ombro=osso(p,'upperarm01.L'),peito=osso(p,'spine01'),abdome=osso(p,'spine04'),pelve=osso(p,'root'),maoL=osso(p,'wrist.L','tail'),maoR=osso(p,'wrist.R','tail'),coxa=osso(p,'upperleg02.L'),joelhoL=osso(p,'lowerleg01.L'),joelhoR=osso(p,'lowerleg01.R'),peL=osso(p,'foot.L'),peR=osso(p,'foot.R'))
    return faz([p],(0,2),z)
def idosa(pose,**k): return pessoa(pose,sexo='female',idade='old',mix={('female','old'):.75,('female','young'):.25},roupa='male_casualsuit03',cabelo='ponytail01',cab=3,pele=2,sapato='shoes01',cores=('roupa','calca','sapato'),**k)
CAMA=lambda z=-3.4,L=8:[caixa((0,-1.05,z),(L,1.5,7),cls='p-lencol',raio=.4),caixa((0,-2.35,z),(L+.3,1.2,7.2),cls='p-movel2',raio=.15)]+[cilindro((sx*(L/2-.3),-2.9,z+sz*3.2),(sx*(L/2-.3),CHAO_S,z+sz*3.2),.18,cls='p-metal') for sx in(-1,1) for sz in(-1,1)]
@cena('levantar1')
def _():
    p=idosa({**SENTA,**bracos(((.55,-.8,-.15),(.15,-1,.05),(.1,-.3,1)),((-.55,-.8,-.15),(-.15,-1,.05),(-.1,-.3,1))),**relaxa()});return faz(CAMA()+[p],(38,12))
@cena('levantar2')
def _():
    p=idosa({**SENTA,**bracos(((.4,-.9,.2),(-.1,-.35,1),(0,-.2,1)),((-.45,-.75,.5),(.35,.75,.5),(.2,.6,.6),20)),**dedos('L',14),**dedos('R',38)});m=osso(p,'finger3-1.R','tail');c=cilindro(m+np.array([.12,-.55,.3]),m+np.array([.12,.85,.3]),.36,cls='p-vidro',r2=.44);return faz(CAMA()+[p,c],(38,12))
@cena('levantar3')
def _():
    p=idosa({**pernas(((.12,-.62,.78),(.02,-.92,-.4),(0,-.25,1)),((-.12,-.62,.78),(-.02,-.92,-.4),(0,-.25,1))),**tronco((1,0,0),34),**cabeca((1,0,0),-16),**bracos(((.35,-1,.12),(.15,-.8,.55),(.05,-.4,.9)),((-.55,-.85,-.3),(-.1,-1,-.1),(-.1,-.3,.9))),**relaxa()},pos=(0,1.2,1.1));return faz(CAMA()+[p],(38,12))
@cena('levantar4')
def _():
    p=idosa({**EMPE,**bracos(((.25,-1,0),(.1,-1,.15),None),((-.6,-.55,.5),(-.45,.05,.9),(-.1,.5,.9))),**dedos('L',14),**dedos('R',30)},pos=(0,3.6,2.6));m=osso(p,'finger3-1.R','tail');b=[cilindro(m+np.array([-.1,-.12,-2.2]),m+np.array([-.1,-.12,2.4]),.13,cls='p-metal')]+[cilindro((m[0]-.1,m[1]-.1,m[2]+z),(m[0]-.1,CHAO_S,m[2]+z),.12,cls='p-metal') for z in(-1.9,2.1)];return faz(CAMA()+[p]+b,(38,12))

def homem(pose,**k): 
    a=dict(roupa='male_casualsuit04',cabelo='short01',pele=2,cab=1,sapato='shoes01',musc='minmuscle');a.update(k);return pessoa(pose,**a)
def mulher(pose,**k):
    a=dict(sexo='female',roupa='female_casualsuit01',cabelo='long01',pele=3,cab=2,sapato='shoes01');a.update(k);return pessoa(pose,**a)
COXAS=lambda q,sx='male':ik(ik(q,'L',(1.0,1.2,2.6),(1,-.2,-.5),mao=(-.1,-.25,1),palma=(0,-1,0),sexo=sx),'R',(-1.0,1.2,2.6),(-1,-.2,-.5),mao=(.1,-.25,1),palma=(0,-1,0),sexo=sx)
JALECO=('roupaB','calca','sapato')
def maca(x0=-9,x1=9,z=0,y=-.95,cls='p-lencol'):
    return [caixa(((x0+x1)/2,y-.45,z),(x1-x0,.9,4.6),cls=cls,raio=.3),caixa(((x0+x1)/2,y-1.1,z),(x1-x0-.6,.3,4.2),cls='p-metal',raio=.1)]+[cilindro((x0+a*(x1-x0),y-1.2,z+b),(x0+a*(x1-x0),CHAO_S-1.2,z+b),.16,cls='p-metal') for a in(.12,.88) for b in(-1.6,1.6)]
DEITA=rot([0,1,0],0)
def deitado(pose=None,**k):
    """de costas, cabeça à esquerda da tela, rosto para cima"""
    r={**JUNTO,**bracos(((.3,-1,-.12),(.1,-1,.02),(0,-1,0)),((-.3,-1,-.12),(-.1,-1,.02),(0,-1,0))),**relaxa()};r.update(pose or {})
    G=rot([0,0,1],90)@rot([0,1,0],0);G=np.array([[0,-1,0],[0,0,1],[-1,0,0.]])  # y(cima do corpo)->-x ; z(frente)->+y ; x->-z
    return (k.pop('f',homem))(r,giro=G,**k)
@cena('ect')
def _():
    p=deitado(olhos='fechado',pele=2,sapato=None,pos=(-.5,.15,0));cab_=osso(p,'head','tail');trav=caixa((cab_[0]+.9,-.75,0),(2.8,.7,3.4),cls='p-lencol',raio=.33)
    le=caixa((3.9,.25,0),(10.4,2.3,4.7),cls='p-roupa3',raio=.8);pos=np.array((cab_[0]-3.1,2.35,.0));G=rot([0,1,0],90);t=[p['vp'][MARCO['sob_oL']],p['vp'][MARCO['sob_oR']]]
    q={**JUNTO,**tronco((1,0,0),26),**cabeca((1,0,0),22)}
    for l,alvo in(('L',t[1]+np.array([-.1,.3,.35])),('R',t[0]+np.array([-.1,.3,-.35]))): pass
    # a médica olha para +x; a esquerda dela fica em -z
    for l,a in(('L',t[0] if t[0][2]<0 else t[1]),('R',t[0] if t[0][2]>0 else t[1])):
        a=a+np.array([-.05,.28,.25*np.sign(a[2])]);q=ik(q,l,(a-pos)@G,((1 if l=='L' else -1),-.4,-.2),mao=(0,-.55,1),palma=((-1 if l=='L' else 1),0,0),sexo='female')
    m=mulher({**q,**dedos('L',16),**dedos('R',16)},pos=pos,giro=G,roupa='male_casualsuit03',cores=JALECO,cabelo='ponytail01')
    return faz(maca(-8.6,9.2)+[trav,p,le,m],(0,14),dict(testa=t[0],cab=cab_,braco=osso(p,'lowerarm01.L'),medico=osso(m,'head','tail')))
@cena('emt')
def _():
    p=homem({**COXAS(dict(SENTA)),**relaxa()},pele=4,cab=2,cabelo='short03');c=osso(p,'head','tail')
    n=np.array([.62,.72,.3]);n/=np.linalg.norm(n);ctr=np.array([.72,9.05,.42]);w=np.array([-.35,.8,-.5]);w=w-n*(w@n);w/=np.linalg.norm(w);h=np.cross(n,w)
    bob=[]
    for s_ in(-1,1): o=ctr+h*s_*.78;bob+=[cilindro(o+n*.05,o+n*.32,.82,cls='p-destaque'),cilindro(o+n*.3,o+n*.36,.36,cls='p-metal')]
    ca=ctr+n*.2+w*2.1;bob+=[cilindro(ctr+n*.2,ca,.24,cls='p-destaque')]
    fio=tubo([ca,ca+np.array([.9,1.2,-1.2]),(4.3,9.6,-2.6),(5.6,6.5,-2.8),(5.8,4.0,-2.8)],.14,cls='p-fio');ap=[caixa((5.8,-.6,-2.8),(3,8.2,3),cls='p-movel2',raio=.25),caixa((5.8,2.0,-1.26),(2.2,1.6,.12),cls='p-vidro',raio=.05)]
    return faz(poltrona()+ap+[p,fio]+bob,(24,8),dict(bobina=ctr,ap=(5.8,3.4,-2.8),cab=c))
@cena('spray')
def _():
    q={**SENTA,**cabeca((1,0,0),-20)};b=mulher(q,cabelo=None,roupa=None,sapato=None);n0=b['vp'][MARCO['subnariz']];d=np.array([-.12,-.8,.5]);d/=np.linalg.norm(d)
    q=ik(q,'R',n0+d*1.35+np.array([-.28,-.1,.05]),(-1,-.8,.2),mao=(.35,.9,.1),palma=(.9,0,-.3),sexo='female');q=ik(q,'L',(1.0,1.15,2.6),(1,-.2,-.5),mao=(-.1,-.25,1),palma=(0,-1,0),sexo='female')
    G=rot([1,0,0],-16);p=mulher({**q,**dedos('L',14),**dedos('R',34)},giro=G,pele=2,cab=1,cabelo='ponytail01',roupa='male_casualsuit03');g=lambda x:G@np.array(x)
    s_=[cilindro(g(n0+d*.02),g(n0+d*.55),.1,cls='p-roupaB',r2=.17),cilindro(g(n0+d*.55),g(n0+d*1.55),.3,cls='p-roupaB'),cilindro(g(n0+d*1.55),g(n0+d*2.0),.2,cls='p-destaque')]
    P=poltrona()
    for o in P[:4]: o['v']=o['v']@rot([1,0,0],-10).T+np.array([0,-.35,-.2])
    return faz(P+[p]+s_,(62,6),dict(nariz=g(n0),cab=osso(p,'head','tail')))
@cena('injecao')
def _():
    p=homem({**JUNTO,**SOLTO,**relaxa()},pele=3,cab=2,cabelo='short03');return faz([p],(180,2),dict(ombroD=osso(p,'upperarm01.R')+np.array([-.45,-.9,0]),gluteoD=osso(p,'upperleg01.R')+np.array([-.75,.75,-.9]),gluteoE=osso(p,'upperleg01.L')+np.array([.75,.75,-.9]),ventro=osso(p,'upperleg01.R')+np.array([-1.0,1.1,0])))
@cena('dormir')
def _():
    p=deitado(cabeca((0,1,0),18),f=mulher,olhos='fechado',boca='sorriso',cabelo='long01',pele=2,cab=1,sapato=None,pos=(-.5,.15,0));c=osso(p,'head','tail')
    t=caixa((c[0]+1.0,-.7,0),(3.2,.9,4),cls='p-roupaB',raio=.42);cob=caixa((2.9,.2,0),(13.2,2.3,5.6),cls='p-roupa3',raio=.95);dob=caixa((-3.3,.22,0),(1.5,2.5,5.75),cls='p-roupaB',raio=.6)
    cm=[caixa((.3,-1.35,0),(18.6,1.4,6),cls='p-lencol',raio=.35),caixa((.3,-2.6,0),(18.9,1.3,6.2),cls='p-movel2',raio=.15),caixa((-9.3,-.6,0),(.5,6.4,6.4),cls='p-movel2',raio=.2)]+[cilindro((x,-3.2,z),(x,CHAO_S,z),.2,cls='p-metal') for x in(-8.6,9) for z in(-2.6,2.6)]
    return faz(cm+[t,p,cob,dob],(0,20),dict(cab=c))
@cena('pes')
def _():
    q={**pernas(((.35,.0,1),(-1,-.12,.2),(-.4,-.1,1)),((-.1,-.05,1),(-.02,-1,.05),(0,-.25,1))),**tronco((1,0,0),30),**cabeca((1,0,0),12)};b=homem(q,cabelo=None,roupa=None,sapato=None,idade='old');f=osso(b,'foot.L','tail');t=osso(b,'foot.L')
    q=ik(q,'R',f+np.array([-.55,.3,.2]),(-1,-.3,0),mao=(.3,-.3,1),palma=(1,0,0),idade='old');q=ik(q,'L',t+np.array([.35,.75,.1]),(1,-.1,.2),mao=(-.8,-.4,.5),palma=(0,-1,0),idade='old')
    p=homem({**q,**dedos('L',22),**dedos('R',24)},sapato=None,idade='old',cabelo='short01',cab=3,pele=2);return faz(cadeira()+[p],(-32,10),dict(pe=f,cab=osso(p,'head','tail')))
@cena('cata_postura')
def _():
    q=ik({**JUNTO,**cabeca((0,1,0),18)},'L',(3.6,8.6,1.4),(1,.1,.2),mao=(.9,.5,.2),palma=(0,-1,.2));q=ik(q,'R',(-4.3,4.4,1.5),(-.2,-1,-.3),mao=(-1,.45,.3),palma=(0,1,.3));p=homem({**q,**dedos('L',4),**dedos('R',12)},pele=2);return faz([p],(-14,3),dict(cab=osso(p,'head','tail'),mao=osso(p,'wrist.L','tail')))
@cena('cata_cerea')
def _():
    q=ik({**SENTA},'L',(3.3,8.3,2.0),(1,-.4,.1),mao=(.2,.8,.5),palma=(-.3,-.4,1));q=ik(q,'R',(-1.0,1.2,2.6),(-1,-.2,-.5),mao=(.1,-.25,1),palma=(0,-1,0));p=homem({**q,**relaxa()},pele=3,cab=2,cabelo='short03');m=osso(p,'wrist.L')
    G=rot([0,1,0],-100);pos=np.array([m[0]+3.6,3.6,m[2]+.4]);a=(m+np.array([.25,-.45,.25])-pos)@G
    e_=ik({**JUNTO,**bracos(((.2,-1,.1),(.05,-1,.2),None),None),**cabeca((0,1,0),-8)},'R',a,(-.6,-1,-.2),mao=(.35,.25,1),palma=(.6,.6,0),sexo='female')
    e=mulher({**e_,**dedos('R',34),**dedos('L',14)},roupa='male_casualsuit03',cores=JALECO,cabelo='ponytail01',pele=2,cab=1,giro=G,pos=pos);return faz(cadeira(cls='p-movel2')+[p,e],(16,5),dict(braco=m,cab=osso(p,'head','tail')))
@cena('cata_travesseiro')
def _():
    p=deitado({**tronco((1,0,0),16),**cabeca((1,0,0),30)},pele=2,sapato='shoes01');c=osso(p,'head','tail');b=[caixa((.3,-1.35,0),(19,1.1,5.4),cls='p-lencol',raio=.35),caixa((.3,-2.3,0),(19.2,.9,5.6),cls='p-movel2',raio=.15)]+[cilindro((x,-2.7,z),(x,CHAO_S,z),.2,cls='p-metal') for x in(-8.6,9) for z in(-2.4,2.4)];return faz(b+[p],(0,10),dict(cab=c))
@cena('cata_estupor')
def _():
    p=mulher({**COXAS(dict(SENTA),'female'),**relaxa()},pele=2,cab=1,cabelo='ponytail01');return faz(cadeira()+[p],(32,6),dict(cab=osso(p,'head','tail')))
@cena('eps_distonia')
def _():
    h={'neck01':{'rot':[((0,0,1),-14),((0,1,0),20)]},'neck02':{'rot':[((0,0,1),-12),((0,1,0),16)]},'head':{'rot':[((0,0,1),-12),((0,1,0),18),((1,0,0),-10)]}}
    q=ik({**JUNTO,**h,**bracos(((.3,-1,0),(.1,-1,.2),None),None),'clavicle.R':{'rot':[((0,0,1),-8)]}},'R',(-.95,6.55,.75),(-1,-.5,.5),mao=(.55,.75,-.3),palma=(.8,-.3,-.5))
    p=homem({**q,**dedos('L',14),**dedos('R',16)},boca='triste',sobr=1.2,pele=2);return faz([p],(0,3),dict(cab=osso(p,'head','tail'),pesc=osso(p,'neck02')))
@cena('eps_parkinson')
def _():
    p=homem({**pernas(((.06,-1,.42),(.02,-1,-.3),None),((-.06,-1,.18),(-.02,-1,-.42),None)),**tronco((1,0,0),34),**cabeca((1,0,0),4),**bracos(((.18,-1,.0),(-.1,-.3,1),(-.15,-.5,.9)),((-.18,-1,.0),(.1,-.3,1),(.15,-.5,.9))),**dedos('L',30),**dedos('R',30)},idade='old',cabelo='short01',cab=3,pele=2);return faz([p],(64,3),dict(cab=osso(p,'head','tail'),mao=osso(p,'wrist.L','tail'),joelho=osso(p,'lowerleg01.L')))
@cena('eps_acatisia')
def _():
    p=mulher({**pernas(((.1,.12,1),(.05,-1,.38),(0,-.45,1)),((-.1,-.06,1),(-.02,-1,-.15),(0,-.25,1))),**tronco((1,0,0),16),**bracos(((.35,-.9,.45),(-.15,-.6,.8),(-.1,-.5,.8)),((-.35,-.9,.45),(.15,-.6,.8),(.1,-.5,.8))),**dedos('L',22),**dedos('R',22)},pele=4,cab=2,cabelo='afro01',boca='triste',sobr=.8);return faz(cadeira()+[p],(36,6),dict(cab=osso(p,'head','tail'),joelho=osso(p,'lowerleg01.L'),pe=osso(p,'foot.L')))
@cena('eps_discinesia')
def _():
    p=homem({**JUNTO,**SOLTO},cabelo='short01',cab=3,pele=2,mix={('male','old'):.6,('male','young'):.4},so=lambda q:q[:,1]>4.6);return faz([p],(16,2),dict(boca=p['vp'][MARCO['bocam']],cab=osso(p,'head','tail')),q=34,S=110,recorte=(-2.5,-9.6,2.6,-5.6))

@cena('mindful')
def _():
    q=pernas(((.85,-.12,.75),(-.95,-.12,.12),(-.4,-.5,.6)),((-.85,-.12,.75),(.95,-.2,.5),(.4,-.5,.6)));q=ik(q,'L',(2.3,.75,2.5),(1,-.3,-.5),mao=(.2,-.3,1),palma=(0,-1,0),sexo='female');q=ik(q,'R',(-2.3,.75,2.5),(-1,-.3,-.5),mao=(-.2,-.3,1),palma=(0,-1,0),sexo='female')
    p=mulher({**q,**relaxa()},olhos='fechado',boca='sorriso',pele=3,cab=2,cabelo='ponytail01');return faz([caixa((0,-1.35,-.1),(4.6,1.1,4),cls='p-movel2',raio=.5),p],(14,14),dict(cab=osso(p,'head','tail')))
@cena('exposicao')
def _():
    pt_=[caixa((-3.2,.6,3.6),(.35,17.8,8.4),cls='p-lencol'),caixa((-3.02,.6,3.6),(.3,16.6,7.2),cls='p-movel2',raio=.1)];mac=np.array([-2.55,1.6,.9]);m2=[cilindro((-2.9,1.6,.7),(-2.5,1.6,.7),.16,cls='p-metal'),cilindro((-2.5,1.6,.55),(-2.5,1.6,1.9),.14,cls='p-metal')]
    G=rot([0,1,0],-70);pos=np.array([1.6,0,-.6]);a=(np.array([-2.35,1.85,1.3])-pos)@G
    q=ik({**JUNTO,**bracos(((.2,-1,.05),(.05,-1,.2),None),None),**cabeca((1,0,0),14)},'R',a,(-.8,-1,-.2),mao=(.2,-.15,1),palma=(0,-1,0),sexo='female');p=mulher({**q,**dedos('R',26),**dedos('L',14)},giro=G,pos=pos,cabelo='bob02',cab=4,pele=1,sobr=.6);return faz(pt_+m2+[p],(38,6),dict(mao=mac,cab=osso(p,'head','tail')))
@cena('competitiva')
def _():
    q=ik({**JUNTO,**SOLTO},'L',(1.15,3.5,2.9),(.35,-1,-.5),mao=(-.35,.25,1),palma=(-1,0,0));q=ik(q,'R',(-1.15,3.5,2.9),(-.35,-1,-.5),mao=(.35,.25,1),palma=(1,0,0));p=homem({**q,**dedos('L',62,polegar=30),**dedos('R',62,polegar=30)},pele=3,cab=2,cabelo='short02');return faz([p],(18,5),dict(bracoL=osso(p,'lowerarm01.L'),bracoR=osso(p,'lowerarm01.R'),maoL=osso(p,'wrist.L','tail')),recorte=(-3.4,-9.7,3.4,-.6))
@cena('terapia')
def _():
    a=homem({**COXAS(dict(SENTA)),**relaxa()},giro=rot([0,1,0],62),pos=(-5.2,0,0),pele=3,cab=2,cabelo='short03');q=COXAS(dict(SENTA),'female');q=ik(q,'R',(-1.0,3.0,3.4),(-1,-.6,0),mao=(.1,.35,1),palma=(.3,1,0),sexo='female');b=mulher({**q,**relaxa()},giro=rot([0,1,0],-62),pos=(5.2,0,0),pele=2,cab=1,cabelo='long01',roupa='male_casualsuit03',boca='sorriso',cores=('roupa3','calca','sapato'));me=[cilindro((0,-1.7,.2),(0,-1.5,.2),1.5,cls='p-movel2'),cilindro((0,-1.7,.2),(0,CHAO_S,.2),.16,cls='p-metal'),cilindro((.4,-1.5,.3),(.4,-.5,.3),.3,cls='p-vidro',r2=.36)]
    return faz(poltrona(-5.2,0,62)+poltrona(5.2,0,-62)+me+[a,b],(0,9),dict(a=osso(a,'head','tail'),b=osso(b,'head','tail')))
@cena('orientar')
def _():
    me=[caixa((0,1.45,3.0),(11.5,.35,4.2),cls='p-movel2',raio=.12)]+[cilindro((x,1.3,z),(x,CHAO_S,z),.17,cls='p-metal') for x in(-5.3,5.3) for z in(1.2,4.6)];fo=[caixa((0,1.68,2.9),(2.5,.06,2.0),cls='p-roupaB')]
    f={**cabeca((1,0,0),16)};qa=ik({**SENTA,**f,**cabeca((0,1,0),-22)},'L',(1.9,1.95,2.9),(1,-.3,-.3),mao=(.7,-.1,.7),palma=(0,-1,0));qa=ik(qa,'R',(-1.0,1.95,2.6),(-1,-.3,-.3),mao=(.6,-.1,.7),palma=(0,-1,0));a=homem({**qa,**relaxa()},pos=(-2.9,0,0),giro=rot([0,1,0],12),pele=4,cab=2,cabelo='short03',idade='young')
    qb=ik({**SENTA,**cabeca((0,1,0),24)},'R',(-2.2,2.0,3.0),(-1,-.3,-.3),mao=(-.6,-.12,.7),palma=(0,-1,0),sexo='female');qb=ik(qb,'L',(1.2,1.95,2.6),(1,-.3,-.3),mao=(-.6,-.1,.7),palma=(0,-1,0),sexo='female');b=mulher({**qb,**dedos('R',10),**dedos('L',14)},pos=(2.9,0,0),giro=rot([0,1,0],-12),pele=2,cab=1,cabelo='ponytail01',roupa='male_casualsuit03',cores=JALECO,boca='sorriso')
    return faz(me+fo+[a,b],(0,16),dict(folha=(0,1.7,2.9)))
@cena('luz')
def _():
    G=rot([0,1,0],90);me=[caixa((5.2,.55,0),(7.4,.35,5.4),cls='p-movel2',raio=.12)]+[cilindro((x,.4,z),(x,CHAO_S,z),.17,cls='p-metal') for x in(2.2,8.4) for z in(-2.2,2.2)];lu=caixa((6.9,3.6,-.6),(.5,5.4,3.8),cls='p-luz',raio=.2,gira=14,eixo=(0,0,1));pe_=caixa((7.1,.85,-.6),(1.4,.25,2.4),cls='p-metal',raio=.1);liv=[caixa((3.4,.95,.7),(1.7,.12,2.6),cls='p-roupaB',raio=.03)]
    q=ik({**SENTA,**cabeca((1,0,0),16)},'L',(-.2,1.15,3.0),(1,-.3,-.2),mao=(-.2,-.1,1),palma=(0,-1,0),sexo='female');q=ik(q,'R',(-1.7,1.15,3.0),(-1,-.3,-.2),mao=(.1,-.1,1),palma=(0,-1,0),sexo='female');p=mulher({**q,**relaxa()},giro=G,pele=2,cab=1,cabelo='ponytail01');c=cadeira(gira=90)
    return faz(c+me+[pe_,lu]+liv+[p],(-14,10),dict(luz=(6.7,3.8,-.6),olho=p['vp'][MARCO['olhoR']],cab=osso(p,'head','tail')))
@cena('infusao')
def _():
    q={**pernas(((.12,.0,1),(.02,-.35,.95),(0,.55,.85)),((-.12,.0,1),(-.02,-.35,.95),(0,.55,.85)))};q=ik(q,'L',(2.45,1.35,2.6),(1,-.5,-.2),mao=(0,-.05,1),palma=(0,1,0),sexo='female');q=ik(q,'R',(-2.45,1.45,2.4),(-1,-.5,-.2),mao=(0,-.05,1),palma=(0,-1,0),sexo='female');T=rot([1,0,0],-24);p=mulher({**q,**relaxa()},giro=T,pos=(0,.2,0),olhos='fechado',pele=3,cab=2,cabelo='long01');P=poltrona()
    P[1]['v']=(P[1]['v']-np.array([0,-.6,-1.9]))@rot([1,0,0],-22).T+np.array([0,-.6,-1.9]);ap=caixa((0,-1.9,4.6),(3.6,1.1,4.6),cls='p-movel2',raio=.4)
    br=osso(p,'lowerarm02.L');ha=[cilindro((4.9,CHAO_S,-1.6),(4.9,10.4,-1.6),.12,cls='p-metal'),cilindro((4.1,10.4,-1.6),(5.7,10.4,-1.6),.1,cls='p-metal'),caixa((4.2,8.9,-1.6),(1.3,2.1,.6),cls='p-vidro',raio=.25),caixa((4.9,5.0,-1.4),(1.5,1.9,1.0),cls='p-destaque',raio=.15),cilindro((4.0,CHAO_S+.1,-1.6),(5.8,CHAO_S+.1,-1.6),.13,cls='p-metal')]
    fi=[tubo([(4.2,7.8,-1.5),(4.3,6.8,-1.3),(4.7,5.9,-1.2)],.07,cls='p-fio'),tubo([(4.8,4.1,-1.1),(4.4,2.6,.0),br+np.array([.9,.5,.2]),br+np.array([.1,.2,.1])],.07,cls='p-fio')]
    mo=[caixa((-5.6,5.4,-1.6),(3.2,2.5,.7),cls='p-movel2',raio=.15),caixa((-5.6,5.4,-1.22),(2.7,2.0,.1),cls='p-vidro',raio=.04),cilindro((-5.6,4.2,-1.8),(-5.6,CHAO_S,-1.8),.15,cls='p-metal'),cilindro((-6.6,CHAO_S+.1,-1.8),(-4.6,CHAO_S+.1,-1.8),.13,cls='p-metal')]
    return faz(P+[ap,p]+ha+fi+mo,(20,12),dict(bomba=(4.9,5.0,-1.0),soro=(4.2,8.9,-1.4),monitor=(-5.6,5.4,-1.2),braco=br,cab=osso(p,'head','tail')))
@cena('psicodelico')
def _():
    p=deitado(f=mulher,rosto=False,cabelo='long01',pele=2,cab=1,sapato=None,pos=(-.5,.15,0));c=osso(p,'head','tail');vp=p['vp'];ol=(vp[MARCO['olhoL']]+vp[MARCO['olhoR']])/2;venda=esfera(ol+np.array([.12,-.12,0]),(.34,.34,.72),cls='p-sapato');fone=[cilindro(vp[MARCO['olho_oL']]*0+np.array([c[0]+1.15,c[1]*0+.45,s_*.78]),np.array([c[0]+1.15,.45,s_*1.02]),.42,cls='p-destaque') for s_ in(-1,1)]
    t=caixa((c[0]+1.0,-.7,0),(3.2,.9,4),cls='p-roupaB',raio=.42);co=[caixa((3.6,.15,0),(11.5,2.1,5.0),cls='p-roupa3',raio=.9),caixa((.3,-1.5,0),(18.6,1.7,5.6),cls='p-movel2',raio=.5),caixa((.3,-.2,-3.0),(18.6,4.6,1.0),cls='p-movel2',raio=.45)]+[cilindro((x,-2.3,z),(x,CHAO_S,z),.2,cls='p-metal') for x in(-8.4,9) for z in(-2.4,2.4)]
    q=COXAS(dict(SENTA),'female');a=mulher({**q,**cabeca((0,1,0),-10),**relaxa()},giro=rot([0,1,0],60),pos=(-14.6,0,-1.2),pele=4,cab=2,cabelo='afro01',boca='sorriso');q=COXAS(dict(SENTA));b=homem({**q,**relaxa()},giro=rot([0,1,0],-62),pos=(14.6,0,-1.2),pele=2,cab=1,cabelo='short02',roupa='male_casualsuit03')
    return faz(cadeira(-14.6,-1.2,gira=60)+cadeira(14.6,-1.2,gira=-62)+co+[t,p,venda,a,b]+fone,(0,14),dict(cab=c,a=osso(a,'head','tail'),b=osso(b,'head','tail')))
@cena('busto')
def _():
    p=homem({**JUNTO,**SOLTO},roupa=None,cabelo=None,pele=2,musc='minmuscle');vp=p['vp'];return faz([p],(0,2),dict(cab=osso(p,'head','tail'),pescE=osso(p,'neck01')+np.array([.55,0,.5]),clavE=osso(p,'clavicle.L','tail'),peitoE=osso(p,'spine01')+np.array([1.35,-.55,1.1]),orelhaE=vp[perto((.78,7.85,.35))],testa=vp[MARCO['raiz']]+np.array([0,.5,0])),q=22,S=90,recorte=(-3,-9.5,3,-2.6))
@cena('rosto')
def _():
    p=mulher({**JUNTO,**SOLTO},cabelo='ponytail01',pele=2,cab=1);vp=p['vp'];return faz([p],(0,2),dict(testa=vp[MARCO['raiz']]+np.array([0,.55,0]),sobL=vp[MARCO['sob_mL']],sobR=vp[MARCO['sob_mR']]),q=42,S=130,recorte=(-1.9,-9.3,1.9,-5.7))
@cena('perfil')
def _():
    p=homem({**JUNTO,**SOLTO},cabelo=None,roupa=None,rosto=False,pele=2,so=lambda c:c[:,0]<1.6);return faz([p],(90,0),dict(cab=osso(p,'head','tail'),olho=p['vp'][MARCO['olhoL']]),q=42,S=130,recorte=(-2.2,-9.4,1.9,-6.15))
@cena('orelha')
def _():
    p=homem({**JUNTO,**SOLTO},cabelo=None,roupa=None,rosto=False,pele=2);o=p['vp'][perto((.78,7.85,.35))];return faz([p],(96,0),None,q=170,S=420,recorte=(-1.35,-8.85,.45,-6.95),limiar=.035,sombra=.3)
@cena('perna')
def _():
    p=deitado(sapato=None,so=lambda c:c[:,0]>3.0,roupa=None,pos=(-.5,.15,0));k_=osso(p,'lowerleg01.L');t=osso(p,'foot.L');a=k_+(t-k_)*.45;mg=cilindro(a-np.array([.95,0,0]),a+np.array([.95,0,0]),.78,cls='p-destaque',r2=.72);return faz([caixa((8,-1.0,0),(12,.8,4.4),cls='p-lencol',raio=.3),p,mg],(0,16),dict(manguito=a,pe=t))
@cena('topo')
def _():
    p=homem({**JUNTO,**SOLTO},cabelo=None,roupa=None,rosto=False,pele=2,so=lambda c:c[:,1]>7.1);v=p['vp'];return faz([p],(180,88),dict(nariz=v[MARCO['nariz']],topo=osso(p,'head','tail')),q=90,S=200,sombra=0)
if __name__=='__main__':
    ns=sys.argv[2:] or list(C);I=[];
    for n in ns:
        try: I.append((n,C[n]()))
        except Exception as x:
            import traceback;print(n,x);traceback.print_exc(limit=3)
    folha(I,sys.argv[1],W=1750,zoom=1.25)

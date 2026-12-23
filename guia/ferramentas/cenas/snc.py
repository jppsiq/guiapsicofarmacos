import json,sys
from fatias import *
def ax(*l): return {k:v for k,v in l}
OUT={}
T=tronco_cerebelo()
def folia(mask,S,k,centro,ns,r0,dr):
    """linhas curvas paralelas dentro do cerebelo, em leque"""
    H,W=mask.shape;yy,xx=np.mgrid[:H,:W];d=np.hypot((xx-centro[0])/1.0,(yy-centro[1])*1.35);m=nd.binary_erosion(mask,iterations=int(S*1.6));s=''
    for i in range(ns):
        r=r0+i*dr;b=np.abs(d-r)<1.2;s+=linhas(b&m,k,minL=60,s=5,e=1)
    return s
# ---------- vista lateral ----------
def lateral(alt=250):
    S=9;v,f,s=hemi('left');vt,ft,_,_=T;ok=(vt[ft].mean(1)[:,1]<-14)&((np.abs(vt[ft].mean(1)[:,0])<16)|(vt[ft].mean(1)[:,1]<-34));M=vista('latE')
    a=np.concatenate([v@M.T,vt[np.unique(ft[ok])]@M.T]);mn=a.min(0)[:2]-4;mx=a.max(0)[:2]+4;k=alt/((mx-mn)[1]*S)
    D=cortex('latE',('left',),k=k,S=S,mn=mn,mx=mx,tsulc=.35,minL=80,e=1.1)
    r=raster_m([(vt,ft[ok],1,np.zeros(len(vt)))],M,S,mn=mn,mx=mx);c=r['R']>0;c=nd.binary_closing(np.pad(suave(c,S*.9),60),iterations=45)[60:-60,60:-60];cb=c&~nd.binary_dilation(~D['bg'],iterations=2)
    # tronco x cerebelo
    P=lambda y,z:((np.array([-y,-z])-mn)*S)
    yy,xx=np.mgrid[:c.shape[0],:c.shape[1]];l0,l1=P(-30,-18),P(-54,-66);lado=(l1[0]-l0[0])*(yy-l0[1])-(l1[1]-l0[1])*(xx-l0[0]);cer=c&(lado<0);tr=c&(lado>=0)
    s='<path class="c-tr" d="'+areas(nd.binary_dilation(tr,iterations=3)&c,k,s=4,minA=900,e=1.2)+'"/><path class="c-cer" d="'+areas(cer,k,s=5,minA=900,e=1.2)+'"/><path class="c-lin" d="'+folia(cer&cb,S,k,P(-32,-8),9,150,52)+'"/>'+svg_c(D)
    pts={n:[round(float(z),1) for z in pt(D,p)] for n,p in dict(dlpfc=(-44,36,30),m1=(-40,-20,56),tpj=(-62,-46,22),vlpfc=(-52,30,2),insula=(-40,6,-2),polo=(-24,64,4),central=(-30,-28,66),temporal=(-60,-20,-12),occ=(-30,-96,4),cerebelo=(-30,-70,-44),f3=(-38,42,34)).items()}
    return dict(svg=s,w=D['w'],h=D['h'],pts=pts,_D=D)
# ---------- vista medial (corte sagital) ----------
def medial(alt=250):
    S=8;v,f,s=hemi('right');M=vista('medD');vt=T[0];mn=np.array([-74,-84.]);mx=np.array([110,74.]);k=alt/((mx-mn)[1]*S)
    D=cortex('medD',('right',),k=k,S=S,mn=mn,mx=mx,tsulc=.35,minL=90,e=1.1,sm=5)
    W,H=int((mx-mn)[0]*S),int((mx-mn)[1]*S)
    def fatia(vol,x,med=3,s_=.6):
        i=int(round(x+98));a=np.take(vol,range(i-(med-1)//2,i+(med-1)//2+1),axis=0).mean(0);yy,xx=np.mgrid[:H,:W];y=-(xx/S+mn[0]);z=-(yy/S+mn[1]);return nd.map_coordinates(nd.gaussian_filter(a.astype(np.float32),s_),[y+134,z+72],order=1,mode='constant')
    m=fatia((g+w)*MASK,3);ww=fatia(w,2);tt=fatia(t,3);yy,xx=np.mgrid[:H,:W];Y=-(xx/S+mn[0]);Zz=-(yy/S+mn[1])
    cc=(ww>.42)&(Zz>-6)&(Y>-46)&(Y<40)&(Zz<34);cc=morphology.remove_small_objects(cc,max_size=S*S*60)
    # região central (ventrículo, tálamo, hipotálamo): abaixo do corpo caloso
    dentro=((Y+6)/36)**2+((Zz-4)/23)**2<1
    tronco=(m>.5)&(Y<2)&(Y>-52)&(Zz<4);cer=(m>.42)&(Y<-40)&(Zz<4)
    lim=(Y<-39-(Zz+2)*-.02-np.clip(-(Zz+30),0,40)*.25);cer=(m>.42)&lim&(Zz<-4-np.clip(-(Y+56),0,50)*.62)&(Zz>-66);cer=nd.binary_closing(cer,iterations=S);cer=nd.binary_opening(cer,iterations=S//2);cer=morphology.remove_small_objects(cer,max_size=S*S*300)
    tr=(m>.5)&(Y>-50)&(Y<-4)&(Zz<4)&~nd.binary_dilation(cer,iterations=4)&(Y<-8+np.clip(-(Zz+20),0,3)*0);tr=nd.binary_opening(tr,iterations=S);tr=morphology.remove_small_objects(tr,max_size=S*S*300)
    vit=(ww>.13)&nd.binary_erosion(cer,iterations=S);vit=morphology.remove_small_objects(vit,max_size=S*S*6)
    P=lambda y,z:((np.array([-y,-z])-mn)*S*k);el=lambda y,z,ry,rz,gi=0,c='c-nuc':(lambda q:f'<ellipse class="{c}" cx="{q[0]:.1f}" cy="{q[1]:.1f}" rx="{ry*S*k:.1f}" ry="{rz*S*k:.1f}" transform="rotate({gi} {q[0]:.1f} {q[1]:.1f})"/>')(P(y,z))
    s=svg_c(D)+'<path class="c-vent" d="'+areas(dentro,k,s=5,e=1.4)+'"/>'+'<path class="c-tr" d="'+areas(tr,k,s=6,minA=900,e=1.3)+'"/>'+el(-17,7,15,9.5,8)+el(-5,-9,6,5.5,0)+'<path class="c-cer" d="'+areas(cer,k,s=6,minA=900,e=1.3)+'"/><path class="c-vit" d="'+areas(vit,k,s=3,minA=S*S*4,e=1.1)+'"/><path class="c-cc" d="'+areas(cc,k,s=4,minA=900,e=1.1)+'"/>'
    pts={n:[round(float(z),1) for z in P(*p)] for n,p in dict(sgacc=(20,-10),acc=(30,24),dacc=(10,36),talamo=(-17,7),caloso=(4,24),hipotalamo=(-5,-9),ofc=(42,-20),mpfc=(56,8),presma=(8,60),raphe=(-30,-16),lc=(-37,-27),nts=(-46,-54),cerebelo=(-68,-30),nacc=(12,-6),pcc=(-48,28)).items()}
    return dict(svg=s,w=D['w'],h=D['h'],pts=pts)
# ---------- corte coronal ----------
def coronal(y=7,alt=250,cranio=False,nucleos=True):
    S=6;j=int(round(y+134));md=lambda vol,s_=.6:nd.gaussian_filter(np.take(vol,range(j-1,j+2),axis=1).mean(1).astype(np.float32),s_)
    H,W=int(170*S),int(190*S);yy,xx=np.mgrid[:H,:W];X=xx/S-95;Zz=100-yy/S   # x do observador: esquerda do paciente à direita da tela? mantém E do paciente à direita
    X=-X;am=lambda a:nd.map_coordinates(a,[X+98,Zz+72],order=1,mode='constant');m=am(md(MASK));gg=am(md(g*MASK));wm=am(md(w*MASK));k=alt/H
    br=suave(m>.5,3);co=(gg+wm)>.5;wh=wm>.5
    vent=(np.abs(X)<22)&(Zz>-4)&(Zz<30)&(~co)&br;vent=morphology.remove_small_objects(vent,max_size=S*S*12)
    s=''
    if cranio:
        hb=morphology.convex_hull_image(br);d=nd.distance_transform_edt(~hb)/S
        s+='<path class="c-pele" d="'+areas(d<14,k,s=8,e=1.4)+'"/><path class="c-osso" d="'+areas(d<8.5,k,s=8,e=1.4)+'"/>'
    s+='<path class="c-lcr" d="'+areas(br,k,s=4,e=1.1)+'"/><path class="c-cinz" d="'+areas(co,k,s=2.4,minA=S*S*8,e=1)+'"/><path class="c-wm" d="'+areas(wh,k,s=2.2,minA=S*S*8,e=1)+'"/>'
    P=lambda x,z:(np.array([95-x,100-z])*S*k)
    def nuc(teste,cls,lim=.4):
        n=(gg>lim)&teste;n=suave(nd.binary_opening(n,iterations=4),4);return f'<path class="{cls}" d="'+areas(n,k,s=4,minA=S*S*14,e=1.1)+'"/>'
    if nucleos:
        ca=(((np.abs(X)-13)/7.5)**2+((Zz-11)/12.5)**2<1);pu=(((np.abs(X)-26)/8)**2+((Zz-3)/13)**2<1);na=(((np.abs(X)-10)/6.5)**2+((Zz+7)/5.5)**2<1)
        s+=nuc(ca,'c-nuc c-caud')+nuc(pu,'c-nuc c-put',.3)+f'<path class="c-nuc c-nacc" d="{areas(na,k,s=3,e=1)}"/>'
    s+='<path class="c-vent" d="'+areas(vent,k,s=2.6,minA=S*S*12,e=1)+'"/>'
    pts={n:[round(float(z),1) for z in P(*p)] for n,p in dict(caudE=(-13,11),caudD=(13,11),putE=(-26,3),putD=(26,3),naccE=(-10,-7),naccD=(10,-7),capsE=(-18.5,4),capsD=(18.5,4),caloso=(0,22),topoE=(-40,72),topoD=(40,72),hipE=(-26,-18),hipD=(26,-18),tempE=(-62,-10),tempD=(62,-10),vertex=(0,84)).items()}
    return dict(svg=s,w=W*k,h=H*k,pts=pts)
def topo(alt=250):
    D=cortex('topo',('left','right'),alt=alt,tsulc=.35,minL=80,e=1.1);return dict(svg=svg_c(D),w=D['w'],h=D['h'],pts={n:[round(float(z),1) for z in pt(D,p)] for n,p in dict(dlpfcE=(-40,40,34),dlpfcD=(40,40,34),m1E=(-38,-22,60),vertex=(0,-20,78)).items()})
CSSC='''.c-massa{fill:#EEF4F5}.c-sulco{fill:#CFE1E6}.c-lin{fill:none;stroke:#0B5265;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}.c-borda{fill:none;stroke:#0B4556;stroke-width:1.9;stroke-linejoin:round}
.c-cer,.c-tr{fill:#DCE9ED;stroke:#0B4556;stroke-width:1.6;stroke-linejoin:round}.c-tr{fill:#EEF4F5}.c-vit{fill:#fff}.c-cc{fill:#fff;stroke:#0B4556;stroke-width:1.4}.c-vent{fill:#BCD6DE;stroke:#0B5265;stroke-width:.9}.c-nuc{fill:#F3E2B8;stroke:#0B4556;stroke-width:1.2}
.c-lcr{fill:#BCD6DE;stroke:#0B4556;stroke-width:1.9}.c-cinz{fill:#CFE1E6}.c-wm{fill:#fff;stroke:#0B5265;stroke-width:.8}.c-pele{fill:#F3D2B3;stroke:#0B4556;stroke-width:1.8}.c-osso{fill:#F4F1E8;stroke:#0B4556;stroke-width:1.1}'''
if __name__=='__main__':
    from ver import folha
    F=dict(lateral=lateral(),medial=medial(),coronal=coronal(),coronal_ect=coronal(-18,cranio=True,nucleos=False),topo=topo())
    for d in F.values(): d.pop('_D',None)
    json.dump(F,open('/home/claude/anat/snc.json','w'))
    for n,d in F.items(): d['svg']+=''.join(f'<circle cx="{p[0]}" cy="{p[1]}" r="2" fill="#c33"/><text x="{p[0]+3}" y="{p[1]}" font-size="6" fill="#c33">{q}</text>' for q,p in d['pts'].items())
    folha(list(F.items()),'/tmp/snc.png',W=1750,zoom=1.9,css=CSSC)

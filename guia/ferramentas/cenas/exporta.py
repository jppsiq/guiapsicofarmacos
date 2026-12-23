import json,sys,re,gzip
import cenas,cena,snc,neuro
from traco import areas
kw=dict(e=1.35)
_d=cena.desenha_cena
def dc(*a,**k): k.setdefault('e',1.3);return _d(*a,**k)
cenas.desenha_cena=dc
O={}
so=sys.argv[1:]
arq='/home/claude/guiapsicofarmacos/guia/dados/figuras/cenas.json'
import os
os.makedirs(os.path.dirname(arq),exist_ok=True)
if so and os.path.exists(arq): O=json.load(open(arq))
def limpa(s):
    s=s.replace('class="p-','class="p-');return re.sub(r'\s+',' ',s)
pular={'levantar1x'}
for n,f in cenas.C.items():
    if n in pular or (so and n not in so): continue
    D=f();O[n]=dict(w=round(D['w']),h=round(D['h']),s=limpa(D['svg']),p={k:[round(q) for q in v] for k,v in D['pts'].items()})
if not so or 'snc' in so:
    F=dict(cer_lateral=snc.lateral(),cer_medial=snc.medial(),cer_coronal=snc.coronal(),cer_cranio=snc.coronal(-18,cranio=True,nucleos=False),cer_cranio2=snc.coronal(34,cranio=True,nucleos=False),cer_topo=snc.topo())
    for n,D in F.items(): O[n]=dict(w=round(D['w']),h=round(D['h']),s=limpa(D['svg']),p={k:[round(q) for q in v] for k,v in D['pts'].items()})
    m,ax,c=neuro.piramidal(seed=5);d=areas(m,1/neuro.S,s=1.6,e=1.3,minA=260);b=''.join(f'<rect class="n-miel" x="{ax[i][0]-4.6:.1f}" y="{ax[i][1]:.1f}" width="9.2" height="20" rx="4.6"/>' for i in range(8,len(ax)-11,13))
    O['neuronio']=dict(w=300,h=420,s=f'<path class="n-cel" d="{d}"/>{b}<circle class="n-nuc" cx="{c[0]}" cy="{c[1]+2}" r="7.5"/>',p=dict(corpo=[int(c[0]),int(c[1])],apice=[150,60],axonio=[int(ax[-10][0]),int(ax[-10][1])]))
t=json.dumps(O,ensure_ascii=False,separators=(',',':'));open(arq,'w').write(t);print(len(O),len(t)//1024,'KB',len(gzip.compress(t.encode()))//1024,'KB gz');print({k:(v['w'],v['h'],len(v['s'])//1024) for k,v in O.items()})

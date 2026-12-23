/* ===================================================================
   MOTOR DE MATERIAIS PARA IMPRIMIR (Psicoterapias)
   Um único layout A4 (em milímetros) alimenta a visualização na tela, a impressão
   e o PDF baixado, de modo que os três saem idênticos. Depende de PDFW (pdf-mini.js).
   Entrada: módulo e material (JSON). Saída: páginas com operações de desenho.
   =================================================================== */
const MT = {X0:14, X1:196, W:182, TOP:14, BOT:271.5};
const MT_FONT = 'Helvetica,Arial,"Liberation Sans",sans-serif';
const MT_PT = 25.4/72;

/* gravador de operações de desenho (mesma interface do PDFW.doc) */
function mtDoc(){
  const pages=[]; let cur=null;
  return { pages,
    newPage(){ cur=[]; pages.push(cur); return pages.length-1; },
    use(i){ cur=pages[i]; },
    count(){ return pages.length; },
    snap(){ return {n:pages.length,lens:pages.map(p=>p.length)}; },
    restore(sn){ pages.length=sn.n; pages.forEach((p,i)=>{ p.length=sn.lens[i]; }); cur=pages[pages.length-1]; },
    text(x,y,s,o){ if(s==null||s==='') return; cur.push(['t',x,y,String(s),o||{}]); },
    line(x1,y1,x2,y2,o){ cur.push(['l',x1,y1,x2,y2,o||{}]); },
    rect(x,y,w,h,o){ cur.push(['r',x,y,w,h,o||{}]); },
    circle(cx,cy,r,o){ cur.push(['c',cx,cy,r,o||{}]); },
    forma(c,o){ cur.push(['f',c,o||{}]); }
  };
}
function mtReplay(pg,d){ pg.forEach(op=>{ const k=op[0]; if(k==='t') d.text(op[1],op[2],op[3],op[4]); else if(k==='l') d.line(op[1],op[2],op[3],op[4],op[5]); else if(k==='r') d.rect(op[1],op[2],op[3],op[4],op[5]); else if(k==='f') d.forma(op[1],op[2]); else d.circle(op[1],op[2],op[3],op[4]); }); }
function mtPDF(layouts,titulo){
  const d=PDFW.doc({title:titulo||'Material para imprimir'});
  layouts.forEach(L=>L.pages.forEach(pg=>{ d.newPage(); mtReplay(pg,d); }));
  return d.output();
}
const mtG = g => { if(typeof g==='string') return g; const v=Math.round(Math.max(0,Math.min(1,g==null?0:g))*255).toString(16).padStart(2,'0'); return '#'+v+v+v; };
const mtX = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mtN = v => Math.round(v*100)/100;
/* uma página como SVG. crop: só a área útil (impressão com margem de 14 mm do navegador) */
function mtSVG(pg,opt){
  opt=opt||{}; const crop=!!opt.crop;
  let s=`<svg class="mt-page${crop?' mt-crop':''}" xmlns="http://www.w3.org/2000/svg" viewBox="${crop?'14 14 182 269':'0 0 210 297'}" font-family='${MT_FONT.replace(/"/g,'&quot;')}'${opt.label?` role="img" aria-label="${mtX(opt.label)}"`:' aria-hidden="true"'}>`;
  if(!crop) s+='<rect x="0" y="0" width="210" height="297" fill="#fff"/>';
  pg.forEach(op=>{
    const k=op[0], o=op[op.length-1]||{};
    if(k==='t'){
      const size=o.size||10; let x=op[1]; const t=op[3].replace(/\s+$/,''); if(!t) return;
      const w=PDFW.tw(t,size,o.bold);
      if(o.align==='right') x-=w; else if(o.align==='center') x-=w/2;
      s+=`<text x="${mtN(x)}" y="${mtN(op[2])}" font-size="${mtN(size*MT_PT)}"${o.bold?' font-weight="700"':''}${o.italic?' font-style="italic"':''} fill="${mtG(o.color==null?0:o.color)}" textLength="${mtN(w)}" lengthAdjust="spacingAndGlyphs" style="white-space:pre">${mtX(PDFW.enc(t).replace(/[\x80-\x9f]/g,ch=>({'\x80':'€','\x85':'…','\x91':'‘','\x92':'’','\x93':'“','\x94':'”','\x95':'•'}[ch]||'?')))}</text>`;
    } else if(k==='l'){
      s+=`<line x1="${mtN(op[1])}" y1="${mtN(op[2])}" x2="${mtN(op[3])}" y2="${mtN(op[4])}" stroke="${mtG(o.color)}" stroke-width="${mtN(o.lw||.4)}"${o.dash?` stroke-dasharray="${o.dash.join(' ')}"`:''}/>`;
    } else if(k==='r'){
      const fill=o.fill!=null, st=o.stroke!==false&&o.lw!==0;
      s+=`<rect x="${mtN(op[1])}" y="${mtN(op[2])}" width="${mtN(op[3])}" height="${mtN(op[4])}"${o.r?` rx="${o.r}"`:''} fill="${fill?mtG(o.fill):'none'}"${st?` stroke="${mtG(o.color)}" stroke-width="${mtN(o.lw||.4)}"${o.dash?` stroke-dasharray="${o.dash.join(' ')}"`:''}`:''}/>`;
    } else if(k==='f'){
      s+=`<path d="${op[1].map(c=>c[0]+c.slice(1).map(mtN).join(' ')).join('')}" fill="${o.fill!=null?mtG(o.fill):'none'}" fill-rule="evenodd"${o.color!=null?` stroke="${mtG(o.color)}" stroke-width="${mtN(o.lw||.2)}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
    } else {
      const fill=o.fill!=null, st=!fill||o.stroke!==false;
      s+=`<circle cx="${mtN(op[1])}" cy="${mtN(op[2])}" r="${mtN(op[3])}" fill="${fill?mtG(o.fill):'none'}"${st?` stroke="${mtG(o.color)}" stroke-width="${mtN(o.lw||.4)}"`:''}/>`;
    }
  });
  return s+'</svg>';
}

/* ---------- texto: quebra de linha com **negrito** ---------- */
function mtWrap(s,size,maxW,bold0){
  const tw=(t,b)=>PDFW.tw(t,size,b), sp=tw(' ',false);
  const out=[];
  String(s==null?'':s).split('\n').forEach(par=>{
    const words=[];
    String(par).split(/\*\*(.+?)\*\*/).forEach((t,i)=>{ if(!t) return; const b=i%2===1||!!bold0; t.split(/(\s+)/).forEach(w=>{ if(w==='') return; if(/^\s+$/.test(w)){ if(words.length) words[words.length-1].sp=true; return; } words.push({t:w,b,sp:false}); }); });
    let line=[], w=0;
    const flush=()=>{ const segs=[]; line.forEach((wd,i)=>{ const add=wd.t+((i<line.length-1&&wd.sp)?' ':''); const l=segs[segs.length-1]; if(l&&l.b===wd.b) l.t+=add; else segs.push({t:add,b:wd.b}); }); out.push(segs); line=[]; w=0; };
    words.forEach(wd=>{
      let ww=tw(wd.t,wd.b);
      if(ww>maxW){ // palavra maior que a coluna: quebra por caracteres
        if(line.length) flush();
        let cur='';
        for(const ch of wd.t){ if(tw(cur+ch,wd.b)>maxW&&cur){ line=[{t:cur,b:wd.b,sp:false}]; flush(); cur=ch; } else cur+=ch; }
        line=[{t:cur,b:wd.b,sp:wd.sp}]; w=tw(cur,wd.b); return;
      }
      const gap=line.length&&line[line.length-1].sp?sp:0;
      if(line.length&&w+gap+ww>maxW) flush();
      const gap2=line.length&&line[line.length-1].sp?sp:0;
      line.push(wd); w+=gap2+ww;
    });
    if(line.length||!words.length) flush();
  });
  return out;
}

/* ---------- layout de um material ---------- */
/* ilustração do alto da folha, escolhida pelo assunto; os traços vêm das cenas, em tons de cinza para imprimir bem */
const MT_CENA=[[/^ect/,'ect'],[/^(emt|mst|snt|tbs)/,'emt'],[/^esc/,'spray'],[/^(cet|n2o)/,'infusao'],[/^foto/,'luz'],[/^(psi|mdma)-/,'psicodelico'],[/^(dbs|vns|abl|tdcs|tavns|etns|neuro|bge)/,'cer_medial'],[/resposta-comp|percepcao-tiq/,'competitiva'],[/respir|relax|acalmar/,'respirar'],[/medita|mindful|atencao-plena|varredura|presente|pratica|uva|espaco|lugar-seguro/,'mindful'],[/expos|escada|hierarq|interoc|experiment|previs/,'exposicao'],[/sono|madrugada|sonho|estimulos|noite/,'dormir'],[/familia|conversa|relac|grupo|interpess|apoio|disputa|escola|luto/,'terapia'],[/pensament|ideia|cognic|memoria|mente|armadilha|ruminac/,'cer_lateral']];
const MT_TOM={'p-roupa':.8,'p-roupa3':.86,'p-calca':.95,'p-roupaB':1,'p-sapato':.35,'p-movel2':.88,'p-metal':.82,'p-vidro':.95,'p-lencol':.97,'p-destaque':.7,'p-fio':.4,'p-luz':.93,'p-olho':.1,'p-boca':.3,'c-sulco':.86,'c-cer':.9,'c-massa':.97,'c-tr':.95,'c-lcr':.84,'c-vit':1,'c-cc':1,'c-vent':.82,'c-nuc':.88,'c-pele':.88};
const MT_FORMAS={};
function mtFormas(n){
  if(MT_FORMAS[n]) return MT_FORMAS[n]; const c=CN[n]; if(!c||!c.s) return null; const L=[];
  c.s.replace(/<(path|circle|ellipse)\b([^>]*)>/g,(_,tag,at)=>{ const g=k=>((at.match(new RegExp('\\b'+k+'="([^"]*)"'))||[])[1]||''), cl=g('class'), k0=cl.split(' ')[0], tom=/^p-pele/.test(cl)?{t1:.93,t2:.88,t3:.74,t4:.56}[cl.split(' ')[1]]:/^p-cabelo/.test(cl)?{c1:.28,c2:.2,c3:.76,c4:.42}[cl.split(' ')[1]]:MT_TOM[k0];
    const linha=/^(p-t|p-f|c-lin|c-borda)/.test(cl), o=linha?{color:.12,lw:/p-f|c-lin/.test(cl)?1.1:1.7}:{fill:tom==null?.9:tom,...(/^c-(cer|tr|lcr|cc|nuc|vent)/.test(cl)?{color:.12,lw:1.3}:{})}; let C=[];
    if(tag!=='path'){ const x=+g('cx'),y=+g('cy'),a=+(g('r')||g('rx')),b=+(g('r')||g('ry')),q=.5523; C=[['M',x+a,y],['C',x+a,y+b*q,x+a*q,y+b,x,y+b],['C',x-a*q,y+b,x-a,y+b*q,x-a,y],['C',x-a,y-b*q,x-a*q,y-b,x,y-b],['C',x+a*q,y-b,x+a,y-b*q,x+a,y],['Z']]; }
    else { let x=0,y=0,sx=0,sy=0; const T=g('d').match(/[a-zA-Z]|-?\d*\.?\d+/g)||[]; let i=0,cm=''; const nu=()=>+T[i++];
      while(i<T.length){ if(/[a-zA-Z]/.test(T[i])) cm=T[i++]; const r=cm===cm.toLowerCase(), bx=r?x:0, by=r?y:0;
        if(/z/i.test(cm)){ C.push(['Z']); x=sx; y=sy; continue; }
        if(/m/i.test(cm)){ x=bx+nu(); y=by+nu(); sx=x; sy=y; C.push(['M',x,y]); cm=r?'l':'L'; }
        else if(/l/i.test(cm)){ x=bx+nu(); y=by+nu(); C.push(['L',x,y]); }
        else if(/h/i.test(cm)){ x=bx+nu(); C.push(['L',x,y]); } else if(/v/i.test(cm)){ y=by+nu(); C.push(['L',x,y]); }
        else if(/c/i.test(cm)){ const p=[bx+nu(),by+nu(),bx+nu(),by+nu(),bx+nu(),by+nu()]; C.push(['C',...p]); x=p[4]; y=p[5]; }
        else if(/q/i.test(cm)){ const a=bx+nu(),b=by+nu(),e=bx+nu(),f=by+nu(); C.push(['C',x+(a-x)*2/3,y+(b-y)*2/3,e+(a-e)*2/3,f+(b-f)*2/3,e,f]); x=e; y=f; }
        else break; } }
    if(C.length) L.push([C,o]); return ''; });
  return MT_FORMAS[n]=L;
}
/* desenha a cena dentro de uma caixa em mm, encostada à direita e embaixo */
function mtCena(d,n,x1,y1,w,h){ const L=mtFormas(n), c=CN[n]; if(!L) return false; const e=Math.min(w/c.w,h/c.h), ox=x1-c.w*e, oy=y1-c.h*e;
  L.forEach(([C,o])=>d.forma(C.map(q=>[q[0],...q.slice(1).map((v,i)=>i%2?oy+v*e:ox+v*e)]),{...o,...(o.lw?{lw:Math.max(.12,o.lw*e)}:{})})); return true; }
const mtCor=m=>(typeof IVid!=='undefined'&&IVid[m.id])?'#0B5265':'#7A4411';
function mtLayout1(m,x,K,arte){
  K=K||1; const COR=mtCor(m);
  const d=mtDoc(), W=MT.W, X0=MT.X0, X1=MT.X1;
  let y=MT.TOP, top=MT.TOP, primeira=true;
  const arr_=v=>v==null?[]:Array.isArray(v)?v:[v];
  const LH=(size,k)=>size*MT_PT*(k||1.32);
  const novaPagina=()=>{
    d.newPage(); primeira=d.count()===1;
    if(primeira){ cabecalho(); }
    else { d.text(X0,18,`${x.titulo} (continuação)`,{size:8.5,color:.35}); d.line(X0,20.4,X1,20.4,{lw:.3,color:.55}); y=26; top=26; }
  };
  const precisa=h=>{ if(y+h>MT.BOT&&y>top+0.5) novaPagina(); };
  const linhas=(segsL,x0,y0,size,o)=>{ // desenha linhas já quebradas; devolve y final
    o=o||{}; const lh=o.lh||LH(size); let yy=y0;
    segsL.forEach(segs=>{ if(o.quebra){ if(yy+lh>MT.BOT){ novaPagina(); yy=y; } } let xc=x0; segs.forEach(sg=>{ d.text(xc,yy+lh*0.78,sg.t,{size,bold:sg.b||o.bold,italic:o.italic,color:o.color}); xc+=PDFW.tw(sg.t,size,sg.b||o.bold); }); yy+=lh; });
    return yy;
  };
  const para=(t,size,o)=>{ // parágrafo que pode atravessar páginas
    o=o||{}; const w=o.w||W, x0=o.x||X0, lh=o.lh||LH(size);
    const ls=mtWrap(t,size,w-(o.recuo||0),o.bold);
    ls.forEach((segs,i)=>{ precisa(lh); let xc=x0+(o.recuo||0); segs.forEach(sg=>{ d.text(xc,y+lh*0.78,sg.t,{size,bold:sg.b||o.bold,italic:o.italic,color:o.color}); xc+=PDFW.tw(sg.t,size,sg.b||o.bold); }); y+=lh; });
  };
  const paragrafos=(t,size,o)=>{ String(t||'').split(/\n\n+/).filter(Boolean).forEach((p,i,a)=>{ para(p,size,o); if(i<a.length-1) y+=1.6; }); };
  const altLinhas=ls=>ls.length*LH(ls.size||10);

  /* cabeçalho da primeira página */
  function cabecalho(){
    y=MT.TOP;
    d.rect(X0,y,8,8,{r:1.8,lw:.3,color:.5}); d.rect(X0+1.9,y+2.2,3.3,3.6,{r:1.5,fill:.15,stroke:false}); d.rect(X0+4.4,y+2.2,2.6,3.6,{fill:.6,stroke:false});
    const LA=arte&&mtCena(d,arte,X1,MT.TOP+24,34,24)?38:0;
    const pub=PS_PUB[x.publico]||'', cabe=n=>PDFW.tw(`Material de apoio · ${n}`,8.5)<W-LA-10.5-PDFW.tw(pub,8.5)-4; let nm=m.nome; if(!cabe(nm)) nm=nm.replace(/\s*\([^)]*\)$/,''); while(!cabe(nm)&&/\s/.test(nm)) nm=nm.replace(/\s+\S+$/,''); if(nm.length<m.nome.length&&!m.nome.startsWith(nm+' (')) nm=nm.replace(/\s+(de|do|da|no|na|e|em|para|por|com)$/,'')+'…';
    d.text(X0+10.5,y+5.4,`Material de apoio · ${nm}`,{size:8.5,color:.3});
    d.text(X1-LA,y+5.4,pub,{size:8.5,color:.3,align:'right'});
    d.line(X0,y+10,X1-LA,y+10,{lw:.3,color:.55});
    y+=15.5;
    const tl=mtWrap(x.titulo,19,W-LA,true); tl.forEach(segs=>{ d.text(X0,y+7,segs.map(s=>s.t).join(''),{size:19,bold:true,color:COR}); y+=8.4; });
    if(x.subtitulo){ y+=0.8; para(x.subtitulo,11.5,{color:.3,w:y<MT.TOP+27?W-LA:W}); }
    y+=3; if(LA) y=Math.max(y,MT.TOP+27);
    const cab=arr_(x.campos_cabecalho);
    if(cab.length){
      const pesos=cab.map(c=>/^nome/i.test(c)?2.2:1), sp=pesos.reduce((a,v)=>a+v,0), gap=5, tot=W-(cab.length-1)*gap; let xc=X0;
      cab.forEach((c,i)=>{ const w=pesos[i]/sp*tot; d.text(xc,y+6,c+':',{size:9.5,color:.25}); const lw=PDFW.tw(c+': ',9.5); d.line(xc+lw+0.5,y+6.4,xc+w,y+6.4,{lw:.3,color:.35}); xc+=w+gap; });
      y+=11;
    }
    const ins=arr_(x.instrucoes);
    if(ins.length){
      const size=10, w=W-10, ls=ins.map(t=>mtWrap(t,size,w-5)), alt=ls.reduce((a,l)=>a+l.length*LH(size,1.3)+1.3,0)+11;
      d.rect(X0,y,W,alt,{r:1.6,fill:.95,stroke:false});
      d.text(X0+5,y+5.6,'COMO USAR',{size:8,bold:true,color:.3});
      let yy=y+8.2;
      ls.forEach((l,i)=>{ d.text(X0+5,yy+LH(size,1.3)*.78,'•',{size}); l.forEach(segs=>{ let xc=X0+10; segs.forEach(sg=>{ d.text(xc,yy+LH(size,1.3)*.78,sg.t,{size,bold:sg.b}); xc+=PDFW.tw(sg.t,size,sg.b); }); yy+=LH(size,1.3); }); yy+=1.3; });
      y+=alt+5;
    }
    top=y;
  }
  const titulo=(t,keep)=>{ if(!t) return; precisa(9+(keep||14)); const ls=mtWrap(t,12,W,true); ls.forEach(segs=>{ d.text(X0,y+4.6,segs.map(s=>s.t).join(''),{size:12,bold:true,color:COR}); y+=5.6; }); y+=1.4; };

  const B={
    texto(b){ titulo(b.titulo,14); paragrafos(b.texto,11); },
    lista(b){
      titulo(b.titulo,12); const est=b.estilo||'marcador', size=11, lh=LH(size,1.3);
      arr_(b.itens).forEach((t,i)=>{
        const rec=est==='caixa'?8:est==='numero'?7:6, ls=mtWrap(t,size,W-rec), h=ls.length*lh;
        precisa(h+1.5);
        if(est==='caixa') d.rect(X0,y+(lh-3.8)/2+.3,3.8,3.8,{r:.6,lw:.4,color:.15});
        else if(est==='numero') d.text(X0,y+lh*.78,(i+1)+'.',{size,bold:true});
        else d.text(X0+1.2,y+lh*.78,'•',{size});
        ls.forEach(segs=>{ let xc=X0+rec; segs.forEach(sg=>{ d.text(xc,y+lh*.78,sg.t,{size,bold:sg.b}); xc+=PDFW.tw(sg.t,size,sg.b); }); y+=lh; });
        y+=1.5;
      });
    },
    passos(b){
      titulo(b.titulo,14); if(b.texto) paragrafos(b.texto,11); const size=11, lh=LH(size,1.3);
      arr_(b.itens).forEach((t,i)=>{
        const ls=mtWrap(t,size,W-11), h=Math.max(7,ls.length*lh); precisa(h+2.4);
        d.circle(X0+3.4,y+3.5,3.3,{fill:.12,stroke:false}); d.text(X0+3.4,y+4.9,String(i+1),{size:10,bold:true,color:1,align:'center'});
        let yy=y+(h-ls.length*lh)/2; ls.forEach(segs=>{ let xc=X0+11; segs.forEach(sg=>{ d.text(xc,yy+lh*.78,sg.t,{size,bold:sg.b}); xc+=PDFW.tw(sg.t,size,sg.b); }); yy+=lh; });
        y+=h+2.4;
      });
    },
    tabela(b){
      const cols=arr_(b.colunas), n=cols.length; if(!n) return;
      const pw=b.pesos&&b.pesos.length===n?b.pesos:cols.map(()=>1), sp=pw.reduce((a,v)=>a+v,0), cw=pw.map(v=>v/sp*W);
      const alt=K*{baixa:9,normal:12,alta:16.5}[b.altura||'normal'], hs=n>=7?7.8:8.6, ds=n>=7?8.6:9.2, pad=1.6;
      const hl=LH(hs,1.22), dl=LH(ds,1.25);
      const hdr=cols.map((c,i)=>mtWrap(c,hs,cw[i]-2*pad,true)), hh=Math.max(...hdr.map(l=>l.length))*hl+2*pad+.4;
      titulo(b.titulo,hh+alt+4); if(b.texto) paragrafos(b.texto,10.5);
      const cabTab=()=>{
        d.rect(X0,y,W,hh,{fill:.9,lw:.35,color:.25});
        let xc=X0; cols.forEach((c,i)=>{ if(i>0) d.line(xc,y,xc,y+hh,{lw:.25,color:.45}); let yy=y+pad+.2; hdr[i].forEach(segs=>{ d.text(xc+pad,yy+hl*.8,segs.map(s=>s.t).join(''),{size:hs,bold:true}); yy+=hl; }); xc+=cw[i]; });
        y+=hh;
      };
      const linha=(cells,pre)=>{
        const ls=cells.map((c,i)=>c?mtWrap(c,ds,cw[i]-2*pad,false):[]), h=Math.max(alt,Math.max(...ls.map(l=>l.length))*dl+2*pad);
        if(y+h>MT.BOT){ novaPagina(); cabTab(); }
        d.rect(X0,y,W,h,{lw:.3,color:.35});
        let xc=X0; cols.forEach((c,i)=>{ if(i>0) d.line(xc,y,xc,y+h,{lw:.25,color:.45}); let yy=y+pad; ls[i].forEach(segs=>{ d.text(xc+pad,yy+dl*.78,segs.map(s=>s.t).join(''),{size:ds,italic:pre,color:pre?.3:0}); yy+=dl; }); xc+=cw[i]; });
        y+=h;
      };
      precisa(hh+alt+1); cabTab();
      arr_(b.linhas).forEach(l=>linha(l.map(c=>String(c==null?'':c)),/^exemplo/i.test(String(l[0]||''))));
      for(let i=0;i<(b.linhas_vazias||0);i++) linha(cols.map(()=>''),false);
    },
    anotar(b){
      titulo(b.titulo,16); if(b.texto) paragrafos(b.texto,10.5);
      const sp=K*{baixa:8,normal:9.6,alta:12}[b.altura||'normal'], n=b.linhas_vazias||4;
      for(let i=0;i<n;i++){ precisa(sp); d.line(X0,y+sp-1.2,X1,y+sp-1.2,{lw:.25,color:.55}); y+=sp; }
    },
    campos(b){
      titulo(b.titulo,16); const its=arr_(b.itens), size=10, RK=9.4*K;
      let i=0;
      while(i<its.length){
        const a=its[i], b2=its[i+1]; const par=a.meia&&b2&&b2.meia;
        const grupo=par?[a,b2]:[a]; const wcol=par?(W-8)/2:W;
        const alt=Math.max(...grupo.map(g=>{ const ls=mtWrap(g.rotulo,size,wcol,true); return ls.length*LH(size,1.25)+(g.linhas||1)*RK+1; }));
        precisa(alt+1.5);
        grupo.forEach((g,k)=>{ const xc=X0+k*(wcol+8); const ls=mtWrap(g.rotulo,size,wcol,true); let yy=y; ls.forEach(segs=>{ d.text(xc,yy+LH(size,1.25)*.8,segs.map(s=>s.t).join(''),{size,bold:true}); yy+=LH(size,1.25); }); for(let q=0;q<(g.linhas||1);q++){ d.line(xc,yy+RK*(q+1)-1.4,xc+wcol,yy+RK*(q+1)-1.4,{lw:.3,color:.45}); } });
        y+=alt+2.2; i+=par?2:1;
      }
    },
    escala(b){
      const n=b.ate-b.de+1, its=arr_(b.itens);
      titulo(b.titulo,its.length?24:20); if(b.texto) paragrafos(b.texto,10.5);
      const gap=1.1;
      if(!its.length){
        const s=Math.min(11.5,(W-(n-1)*gap)/n), tot=n*s+(n-1)*gap, x0=X0+(W-tot)/2; precisa(s+9);
        for(let i=0;i<n;i++){ d.rect(x0+i*(s+gap),y,s,s,{r:1.3,lw:.45,color:.15}); d.text(x0+i*(s+gap)+s/2,y+s*.62,String(b.de+i),{size:10,align:'center'}); }
        y+=s+4.2; if(b.rotulo_de) d.text(x0,y,b.rotulo_de,{size:8.2,color:.3}); if(b.rotulo_ate) d.text(x0+tot,y,b.rotulo_ate,{size:8.2,color:.3,align:'right'}); y+=4.6;
      } else {
        const lw=Math.min(72,W*.4), area=W-lw-4, s=Math.min(9.6,(area-(n-1)*gap)/n), tot=n*s+(n-1)*gap, x0=X1-tot;
        precisa(8+its.length*(s+3));
        if(b.rotulo_de) d.text(x0,y+2.6,b.rotulo_de,{size:7.8,color:.3}); if(b.rotulo_ate) d.text(X1,y+2.6,b.rotulo_ate,{size:7.8,color:.3,align:'right'}); y+=4.6;
        its.forEach(t=>{ const ls=mtWrap(t,10,lw,false), h=Math.max(s,ls.length*LH(10,1.25)); precisa(h+3); let yy=y+(h-ls.length*LH(10,1.25))/2; ls.forEach(segs=>{ d.text(X0,yy+LH(10,1.25)*.8,segs.map(sg=>sg.t).join(''),{size:10}); yy+=LH(10,1.25); }); for(let i=0;i<n;i++){ d.rect(x0+i*(s+gap),y+(h-s)/2,s,s,{r:1.2,lw:.4,color:.2}); d.text(x0+i*(s+gap)+s/2,y+(h-s)/2+s*.64,String(b.de+i),{size:8.6,align:'center',color:.35}); } y+=h+3; });
      }
    },
    matriz(b){
      let hc={baixa:38,normal:52,alta:68}[b.altura||'normal']; const disp=MT.BOT-top-2; if(hc*2>disp) hc=Math.floor(disp/2);
      titulo(b.titulo,hc*2+1+(b.texto?10:0)); if(b.texto) paragrafos(b.texto,10.5);
      precisa(hc*2+1); const cw=W/2, q=arr_(b.quadrantes);
      for(let r=0;r<2;r++) for(let c=0;c<2;c++){
        const qd=q[r*2+c]||{}, x0=X0+c*cw, y0=y+r*hc; d.rect(x0,y0,cw,hc,{lw:.5,color:.15});
        let yy=y0+2.2; mtWrap(qd.titulo||'',10.5,cw-6,true).forEach(segs=>{ d.text(x0+3,yy+LH(10.5,1.2)*.8,segs.map(s=>s.t).join(''),{size:10.5,bold:true}); yy+=LH(10.5,1.2); });
        if(qd.dica) mtWrap(qd.dica,8.4,cw-6,false).forEach(segs=>{ d.text(x0+3,yy+LH(8.4,1.2)*.8,segs.map(s=>s.t).join(''),{size:8.4,italic:true,color:.35}); yy+=LH(8.4,1.2); });
        for(let ly=yy+7.5;ly<y0+hc-1;ly+=8) d.line(x0+3,ly,x0+cw-3,ly,{lw:.22,color:.65});
      }
      y+=hc*2+2;
    },
    colunas(b){
      const cs=arr_(b.colunas), k=cs.length, gap=3, cw=(W-(k-1)*gap)/k, size=9.6;
      const hd=cs.map(c=>({t:mtWrap(c.titulo||'',size,cw-4,true),dc:c.dica?mtWrap(c.dica,8,cw-4,false):[]}));
      const hh=Math.max(...hd.map(h=>h.t.length*LH(size,1.2)+h.dc.length*LH(8,1.2)))+4.4;
      const sp=K*{baixa:8,normal:9.4,alta:11.5}[b.altura||'normal']; let n=b.linhas_vazias||8; const disp=MT.BOT-top-hh-2; if(n*sp>disp) n=Math.floor(disp/sp);
      const alt=hh+n*sp+1.5; titulo(b.titulo,alt+1+(b.texto?10:0)); if(b.texto) paragrafos(b.texto,10.5); precisa(alt+1);
      cs.forEach((c,i)=>{ const x0=X0+i*(cw+gap); d.rect(x0,y,cw,alt,{lw:.45,color:.2}); d.rect(x0,y,cw,hh,{fill:.92,lw:.45,color:.2}); let yy=y+2.2; hd[i].t.forEach(segs=>{ d.text(x0+2,yy+LH(size,1.2)*.8,segs.map(s=>s.t).join(''),{size,bold:true}); yy+=LH(size,1.2); }); hd[i].dc.forEach(segs=>{ d.text(x0+2,yy+LH(8,1.2)*.8,segs.map(s=>s.t).join(''),{size:8,italic:true,color:.35}); yy+=LH(8,1.2); }); for(let q=1;q<=n;q++) d.line(x0+2,y+hh+q*sp-.6,x0+cw-2,y+hh+q*sp-.6,{lw:.22,color:.6}); });
      y+=alt+2;
    },
    etapas(b){
      const its=arr_(b.itens), n=b.n||its.length;
      const rh=Math.min(12.5,(MT.BOT-top-14)/n), dx=n>1?Math.min(7,(W*.26)/(n-1)):0, medW=30;
      titulo(b.titulo,n*rh+9+(b.texto?10:0)); if(b.texto) paragrafos(b.texto,10.5);
      precisa(n*rh+9);
      d.text(X1,y+3,b.medida||'Ansiedade (0 a 10)',{size:8.4,bold:true,align:'right'}); d.text(X0,y+3,b.rotulo||'Situação, de mais difícil (em cima) a mais fácil (embaixo)',{size:8.4,bold:true}); y+=5.6;
      for(let i=n;i>=1;i--){
        const xr=X0+(i-1)*dx, bw=W-(i-1)*dx-medW-3, hh=rh-1.6;
        d.rect(xr,y,bw,hh,{r:1.3,lw:.45,color:.2}); d.circle(xr+4.6,y+hh/2,3.2,{fill:.12,stroke:false}); d.text(xr+4.6,y+hh/2+1.3,String(i),{size:9.5,bold:true,color:1,align:'center'});
        const t=its[n-i]; if(t) d.text(xr+10,y+hh/2+1.2,t,{size:9,italic:true,color:.4}); else d.line(xr+10,y+hh-2.2,xr+bw-3,y+hh-2.2,{lw:.25,color:.55});
        d.rect(X1-medW,y,medW,hh,{r:1.3,lw:.45,color:.2});
        y+=rh;
      }
      y+=1;
    },
    grafico(b){
      const nx=Math.max(4,Math.min(40,b.colunas||20)), ny=Math.max(4,Math.min(20,b.linhas||10));
      let gh=K*{baixa:55,normal:72,alta:92}[b.altura||'normal']; const disp=MT.BOT-top-24; if(gh>disp) gh=disp;
      titulo(b.titulo,gh+17+(b.texto?10:0)); if(b.texto){ paragrafos(b.texto,10.5); y+=2; }
      precisa(gh+17);
      const yl=13, gx0=X0+yl, gw=W-yl, cw=gw/nx, rh=gh/ny;
      d.text(X0,y+3,b.rotulo_y||'Valor (escreva a escala na coluna da esquerda)',{size:8.4,bold:true}); y+=5;
      for(let i=0;i<=ny;i++) d.line(X0,y+i*rh,X1,y+i*rh,{lw:i===0||i===ny?.45:.22,color:i===0||i===ny?.2:.62});
      for(let j=0;j<=nx;j++) d.line(gx0+j*cw,y,gx0+j*cw,y+gh,{lw:j===0||j===nx?.45:.22,color:j===0||j===nx?.2:.62});
      d.line(X0,y,X0,y+gh,{lw:.45,color:.2});
      for(let j=0;j<nx;j++) d.text(gx0+(j+.5)*cw,y+gh+3.8,String(j+1),{size:7.6,align:'center',color:.35});
      d.text(gx0+gw/2,y+gh+8.4,b.rotulo_x||'Semana',{size:8.4,color:.3,align:'center'});
      y+=gh+10;
    },
    tortas(b){
      const its=arr_(b.itens).slice(0,3), n=its.length||1;
      const gap=6, cw=(W-(n-1)*gap)/n, r=Math.min(36,cw/2-3), nl=Math.max(2,Math.min(8,b.linhas||5)), sp=K*8.8;
      const h=7.5+2*r+4+nl*sp+1; titulo(b.titulo,h+1+(b.texto?10:0)); if(b.texto){ paragrafos(b.texto,10.5); y+=2.6; } precisa(h+1);
      for(let i=0;i<n;i++){
        const x0=X0+i*(cw+gap), cx=x0+cw/2;
        d.text(cx,y+4,its[i]||'',{size:10.5,bold:true,align:'center'});
        d.circle(cx,y+7.5+r,r,{lw:.6,color:.15});
        const y0=y+7.5+2*r+4;
        for(let q=0;q<nl;q++){ d.text(x0,y0+(q+1)*sp-1.6,(q+1)+'.',{size:8.6,color:.35}); d.line(x0+4.5,y0+(q+1)*sp-1.2,x0+cw,y0+(q+1)*sp-1.2,{lw:.25,color:.55}); }
      }
      y+=h;
    },
    quadro(b){
      const est=b.estilo||'destaque', rec=est==='recorte', w=rec?Math.min(W,118):W, pad=4, iw=w-2*pad-(est==='destaque'?2.5:0), size=10.6, lh=LH(size,1.3);
      const tl=b.titulo?mtWrap(b.titulo,11.8,iw,true):[], tx=b.texto?String(b.texto).split(/\n\n+/).map(p=>mtWrap(p,size,iw,false)):[], it=arr_(b.itens).map(t=>mtWrap(t,size,iw-5,false));
      const th=tl.length*LH(11.8,1.25)+(tl.length?1.8:0);
      const h=pad*2+th+tx.reduce((a,l)=>a+l.length*lh+1.6,0)+it.reduce((a,l)=>a+l.length*lh+1.3,0);
      if(rec){ precisa(h+7); d.text(X0,y+3,'Recorte na linha pontilhada e guarde',{size:7.8,italic:true,color:.4}); y+=4.6; } else precisa(h+1);
      if(est==='destaque'){ d.rect(X0,y,w,h,{fill:.94,stroke:false}); d.rect(X0,y,1.4,h,{fill:.15,stroke:false}); }
      else if(est==='alerta'){ d.rect(X0,y,w,h,{lw:1,color:.05}); }
      else d.rect(X0,y,w,h,{lw:.6,color:.2,dash:[2.2,1.6]});
      const xi=X0+pad+(est==='destaque'?2.5:0); let yy=y+pad;
      tl.forEach(segs=>{ d.text(xi,yy+LH(11.8,1.25)*.8,segs.map(s=>s.t).join(''),{size:11.8,bold:true}); yy+=LH(11.8,1.25); }); if(tl.length) yy+=1.8;
      tx.forEach(ls=>{ ls.forEach(segs=>{ let xc=xi; segs.forEach(sg=>{ d.text(xc,yy+lh*.78,sg.t,{size,bold:sg.b}); xc+=PDFW.tw(sg.t,size,sg.b); }); yy+=lh; }); yy+=1.6; });
      it.forEach(ls=>{ d.text(xi,yy+lh*.78,'•',{size}); ls.forEach(segs=>{ let xc=xi+5; segs.forEach(sg=>{ d.text(xc,yy+lh*.78,sg.t,{size,bold:sg.b}); xc+=PDFW.tw(sg.t,size,sg.b); }); yy+=lh; }); yy+=1.3; });
      y+=h+1;
    },
    assinaturas(b){
      const its=arr_(b.itens).length?arr_(b.itens):['Paciente','Profissional']; titulo(b.titulo,24); if(b.texto) paragrafos(b.texto,10.5);
      const k=its.length+(b.data===false?0:1), gap=10, w=(W-(k-1)*gap)/k; precisa(24);
      its.concat(b.data===false?[]:['Data']).forEach((t,i)=>{ const x0=X0+i*(w+gap); d.line(x0,y+14,x0+w,y+14,{lw:.4,color:.2}); d.text(x0,y+18,t,{size:8.8,color:.3}); });
      y+=22;
    },
    quebra(){ if(y>top+1) novaPagina(); }
  };

  novaPagina();
  /* blocos curtos não são partidos entre páginas: se atravessariam a quebra e cabem em uma página nova, passam inteiros para a seguinte */
  const MANTER={lista:1,passos:1,campos:1,quadro:1,colunas:1,escala:1,matriz:1,etapas:1,assinaturas:1,texto:1,grafico:1,tortas:1};
  arr_(x.blocos).forEach((b,i)=>{
    if(!B[b.tipo]) return;
    if(MANTER[b.tipo]){
      const sn=d.snap(), y0=y, t0=top, p0=primeira, n0=d.count();
      B[b.tipo](b);
      if(d.count()>n0&&y0>t0+4){
        const y1=y;
        d.restore(sn); y=y0; top=t0; primeira=p0;
        novaPagina(); const ini=y; B[b.tipo](b);
        if(d.count()>n0+1||(y-ini)>95){ d.restore(sn); y=y0; top=t0; primeira=p0; B[b.tipo](b); }
      }
    } else B[b.tipo](b);
    if(b.tipo!=='quebra') y+=4.5*K;
  });
  const ultimoY=y;

  /* rodapé de cada página */
  const total=d.count();
  const cred=(x.creditos||(x.origem==='original'?'Material original do Guia de Psicofármacos.':x.origem==='dominio-publico'?'Material de domínio público.':x.origem==='uso-livre'?'Material de uso livre.':''))+((x.publico==='clinico')?'':' Apoio ao tratamento; não substitui a consulta. Em dúvida ou piora, procure sua equipe de saúde.');
  for(let p=0;p<total;p++){
    d.use(p);
    d.line(X0,272.9,X1,272.9,{lw:.3,color:.6});
    mtWrap(cred,6.6,W,false).slice(0,2).forEach((segs,i)=>{ d.text(X0,276.1+i*2.6,segs.map(s=>s.t).join(''),{size:6.6,color:.45}); });
    d.text(X0,282.5,`Guia de Psicofármacos · ${m._iv?'Psiquiatria intervencionista':'Psicoterapias'} · ${m.nome}`,{size:7.5,color:.35});
    d.text(X1,282.5,`Página ${p+1} de ${total}`,{size:7.5,color:.35,align:'right'});
  }
  return {pages:d.pages,titulo:x.titulo,total,ultimoY:ultimoY};
}


/* Layout com compactação automática: se o material ocupa mais de uma página, tenta reduzir os espaços verticais
   (até 14%) e só adota a versão compacta se ela diminuir o número de páginas. */
function mtLayout(m,x){
  const faz=arte=>{ const L=mtLayout1(m,x,1,arte); if(L.total>1){ for(const k of [0.94,0.89,0.85]){ const L2=mtLayout1(m,x,k,arte); if(L2.total<L.total) return [L2,k]; } } return [L,1]; };
  const s=norm(x.id+' '+x.titulo), arte=(MT_CENA.find(([r])=>r.test(s))||[0,'orientar'])[1], B=faz('');
  if(!CN[arte]||!CN[arte].s||x.modelo==='indicacao-externa') return B[0];
  /* a ilustração só entra se não custar uma página nem letra menor */
  const A=faz(arte); return A[0].total>B[0].total||A[1]<B[1]?B[0]:A[0];
}


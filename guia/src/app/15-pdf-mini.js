/* ---------- INÍCIO ---------- */
/* Escritor mínimo de PDF: A4, Helvetica (WinAnsi), sem dependências. Coordenadas em mm a partir do canto superior esquerdo. */
const PDFW = (function(){
  const WN = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,0,556,0,222,556,333,1000,556,556,333,1000,667,333,1000,0,611,0,0,222,222,333,333,350,556,1000,333,1000,500,333,944,0,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500], WB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,0,556,0,278,556,500,1000,556,556,333,1000,667,333,1000,0,611,0,0,278,278,500,500,350,556,1000,333,1000,556,333,944,0,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556];
  const PT = 72/25.4, PW = 210, PH = 297;
  const CP = {0x20AC:128,0x201A:130,0x0192:131,0x201E:132,0x2026:133,0x2020:134,0x2021:135,0x02C6:136,0x2030:137,0x0160:138,0x2039:139,0x0152:140,0x017D:142,0x2018:145,0x2019:146,0x201C:147,0x201D:148,0x2022:149,0x2013:150,0x2014:151,0x02DC:152,0x2122:153,0x0161:154,0x203A:155,0x0153:156,0x017E:158,0x0178:159};
  function enc(s){ let o=''; for(const ch of String(s==null?'':s)){ const c=ch.codePointAt(0); if((c>=32&&c<=126)||(c>=160&&c<=255)) o+=String.fromCharCode(c); else if(CP[c]) o+=String.fromCharCode(CP[c]); else if(c===9||c===10||c===13) o+=' '; else o+='?'; } return o; }
  /* largura em mm de um texto (já aceito por enc) */
  function tw(s,size,bold){ const t=bold?WB:WN; let w=0; const e=enc(s); for(let i=0;i<e.length;i++){ const c=e.charCodeAt(i)-32; w+=(t[c]||0); } return w*size/1000/PT; }
  const lit = s => { let o='('; for(let i=0;i<s.length;i++){ const c=s.charCodeAt(i); if(c===40||c===41||c===92) o+='\\'+String.fromCharCode(c); else if(c<32||c>126) o+='\\'+c.toString(8).padStart(3,'0'); else o+=String.fromCharCode(c); } return o+')'; };
  const hex16 = s => { let o='<FEFF'; for(const ch of String(s)){ const c=ch.codePointAt(0); if(c>0xFFFF){ const d=c-0x10000; o+=((0xD800+(d>>10)).toString(16)).padStart(4,'0')+((0xDC00+(d&1023)).toString(16)).padStart(4,'0'); } else o+=c.toString(16).padStart(4,'0'); } return o+'>'; };
  const n2 = v => (Math.round(v*100)/100).toString();
  function doc(opts){
    opts=opts||{}; const pages=[]; let ops=null;
    const X = x => n2(x*PT), Y = y => n2((PH-y)*PT);
    const gray = (g,st) => typeof g==='string'?[1,3,5].map(i=>n2(parseInt(g.substr(i,2),16)/255)).join(' ')+(st?' RG':' rg'):`${n2(g)} ${st?'G':'g'}`;
    const d = {
      PW, PH, tw, enc,
      newPage(){ ops=[]; pages.push(ops); return pages.length-1; },
      use(i){ ops=pages[i]; },
      count(){ return pages.length; },
      text(x,y,s,o){ o=o||{}; const f=o.bold?(o.italic?'F4':'F2'):(o.italic?'F3':'F1'); const size=o.size||10; let xx=x; if(o.align==='right') xx=x-tw(s,size,o.bold); else if(o.align==='center') xx=x-tw(s,size,o.bold)/2; ops.push(`BT ${gray(o.color==null?0:o.color)} /${f} ${n2(size)} Tf ${X(xx)} ${Y(y)} Td ${lit(enc(s))} Tj ET`); },
      line(x1,y1,x2,y2,o){ o=o||{}; ops.push(`q ${n2((o.lw||0.4)*PT)} w ${gray(o.color==null?0:o.color,1)} ${o.dash?`[${o.dash.map(v=>n2(v*PT)).join(' ')}] 0 d `:''}${X(x1)} ${Y(y1)} m ${X(x2)} ${Y(y2)} l S Q`); },
      rect(x,y,w,h,o){ o=o||{}; const fill=o.fill!=null, st=o.stroke!==false&&o.lw!==0; let p=''; const r=o.r||0;
        if(r>0){ const k=0.5523*r; const x2=x+w,y2=y+h; p=`${X(x+r)} ${Y(y)} m ${X(x2-r)} ${Y(y)} l ${X(x2-r+k)} ${Y(y)} ${X(x2)} ${Y(y+r-k)} ${X(x2)} ${Y(y+r)} c ${X(x2)} ${Y(y2-r)} l ${X(x2)} ${Y(y2-r+k)} ${X(x2-r+k)} ${Y(y2)} ${X(x2-r)} ${Y(y2)} c ${X(x+r)} ${Y(y2)} l ${X(x+r-k)} ${Y(y2)} ${X(x)} ${Y(y2-r+k)} ${X(x)} ${Y(y2-r)} c ${X(x)} ${Y(y+r)} l ${X(x)} ${Y(y+r-k)} ${X(x+r-k)} ${Y(y)} ${X(x+r)} ${Y(y)} c h`; }
        else p=`${X(x)} ${Y(y+h)} ${n2(w*PT)} ${n2(h*PT)} re`;
        ops.push(`q ${fill?gray(o.fill)+' ':''}${st?`${n2((o.lw||0.4)*PT)} w ${gray(o.color==null?0:o.color,1)} ${o.dash?`[${o.dash.map(v=>n2(v*PT)).join(' ')}] 0 d `:''}`:''}${p} ${fill&&st?'B':fill?'f':'S'} Q`); },
      circle(cx,cy,r,o){ o=o||{}; const k=0.5523*r; const fill=o.fill!=null;
        const p=`${X(cx+r)} ${Y(cy)} m ${X(cx+r)} ${Y(cy+k)} ${X(cx+k)} ${Y(cy+r)} ${X(cx)} ${Y(cy+r)} c ${X(cx-k)} ${Y(cy+r)} ${X(cx-r)} ${Y(cy+k)} ${X(cx-r)} ${Y(cy)} c ${X(cx-r)} ${Y(cy-k)} ${X(cx-k)} ${Y(cy-r)} ${X(cx)} ${Y(cy-r)} c ${X(cx+k)} ${Y(cy-r)} ${X(cx+r)} ${Y(cy-k)} ${X(cx+r)} ${Y(cy)} c h`;
        ops.push(`q ${fill?gray(o.fill)+' ':''}${n2((o.lw||0.4)*PT)} w ${gray(o.color==null?0:o.color,1)} ${p} ${fill?(o.stroke===false?'f':'B'):'S'} Q`); },
      /* desenho: lista de formas já em mm, com pontos absolutos (M, L, C, Z) */
      forma(cmds,o){ o=o||{}; const fill=o.fill!=null, st=o.color!=null; ops.push(`q ${fill?gray(o.fill)+' ':''}${st?`${n2((o.lw||.2)*PT)} w 1 J 1 j ${gray(o.color,1)} `:''}${cmds.map(c=>c[0]==='Z'?'h':c.slice(1).map((v,i)=>i%2?Y(v):X(v)).join(' ')+(c[0]==='M'?' m':c[0]==='L'?' l':' c')).join(' ')} ${fill?(st?'B*':'f*'):'S'} Q`); },
      output(){
        const objs=[null,null];
        const add=s=>{ objs.push(s); return objs.length; };
        const fonts=['Helvetica','Helvetica-Bold','Helvetica-Oblique','Helvetica-BoldOblique'].map(n=>add(`<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`));
        const info=add(`<< /Title ${hex16(opts.title||'Guia de Psicofármacos')} /Author ${hex16('Guia de Psicofármacos')} /Producer ${hex16('Guia de Psicofármacos')} >>`);
        const kids=[];
        pages.forEach(p=>{ const c=p.join('\n'); const cid=add(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`);
          kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n2(PW*PT)} ${n2(PH*PT)}] /Resources << /Font << /F1 ${fonts[0]} 0 R /F2 ${fonts[1]} 0 R /F3 ${fonts[2]} 0 R /F4 ${fonts[3]} 0 R >> >> /Contents ${cid} 0 R >>`)); });
        objs[0]='<< /Type /Catalog /Pages 2 0 R >>';
        objs[1]=`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${kids.length} >>`;
        let out='%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'; const offs=[];
        objs.forEach((o,i)=>{ offs.push(out.length); out+=`${i+1} 0 obj\n${o}\nendobj\n`; });
        const xr=out.length;
        out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+offs.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('');
        out+=`trailer\n<< /Size ${objs.length+1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xr}\n%%EOF\n`;
        const u=new Uint8Array(out.length); for(let i=0;i<out.length;i++) u[i]=out.charCodeAt(i)&255; return u;
      }
    };
    return d;
  }
  return { doc, tw, enc };
})();


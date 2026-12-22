// Regras dos estilos, conferidas em todo build (build.mjs para com erro se alguma for quebrada):
// 1. cada seletor é definido em um lugar só (uma vez por largura de tela, tema ou impressão);
// 2. !important só nos casos da lista abaixo; para vencer outra regra, edite a regra original;
// 3. toda variável usada com var(--x) existe.
// Uso avulso: node ferramentas/confere_estilos.mjs
import fs from 'node:fs';
import path from 'node:path';

// casos em que !important é necessário (acessibilidade, impressão ou estilo definido na própria página)
export const FORCADOS = [
  "[hidden] › display",
  "main select › padding-right",
  "@media (prefers-reduced-motion:reduce) * › scroll-behavior",
  "@media (prefers-reduced-motion:reduce) * › transition",
  "@media (prefers-reduced-motion:reduce) *::before › transition",
  "@media (prefers-reduced-motion:reduce) *::after › transition",
  ":where(.fsec) ul › padding-left",
  "div.kv>div › border-bottom",
  "div.kv>div:nth-last-child(-n+2) › border-bottom",
  "@media (max-width:600px) div.kv>div:nth-child(odd) › border-bottom",
  ".itable th › font-size",
  ".itable th › color",
  ".warnbox › margin",
  "@media (max-width:700px) table.empilha td › min-width",
  "@media (max-width:700px) table.empilha td › text-align",
  ".callout › background",
  ".callout › border",
  ".callout › border-left",
  "@media (max-width:700px) .tabbar a › border-top",
  "@media (max-width:700px) .tabbar button › border-top",
  ".ficha .fbody h4 › margin",
  ".ficha .popc h4 › margin",
  ".ind › padding-left",
  ".rc-sinais › padding",
  ".df-comp › max-width",
  ".cmp tbody th › font-size",
  ".eqt th › font-size",
  "@media print .toc-btn › display",
  "@media print .pe-tf › min-width"
];

export function lerRegras(css) {
  const t = css.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  const regras = []; const pilha = []; let ini = 0, asp = '';
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (asp) { if (c === '\\') i++; else if (c === asp) asp = ''; continue; }
    if (c === '"' || c === "'") { asp = c; continue; }
    if (c === '{') {
      const cab = t.slice(ini, i).trim(); const linha = t.slice(0, i).split('\n').length;
      if (/^@(media|supports)/.test(cab)) pilha.push({ media: cab.replace(/\s+/g, ' ').replace(/\s*:\s*/g, ':') });
      else pilha.push({ regra: cab, linha, corpo: i + 1 });
      ini = i + 1;
    } else if (c === '}') {
      const b = pilha.pop();
      if (b && b.regra !== undefined) regras.push({ cab: b.regra, media: pilha.map(p => p.media).join(' '), corpo: t.slice(b.corpo, i), linha: b.linha });
      ini = i + 1;
    } else if (c === ';' && !(pilha.length && pilha[pilha.length - 1].regra !== undefined)) ini = i + 1;
  }
  return regras;
}
export function separar(cab) { // separa por vírgula fora de parênteses
  const out = []; let n = 0, a = '';
  for (const c of cab) { if (c === '(' || c === '[') n++; if (c === ')' || c === ']') n--; if (c === ',' && !n) { out.push(a); a = ''; } else a += c; }
  out.push(a); return out.map(s => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
}
export function conferirEstilos(dir, outrosTextos = '') {
  const erros = [], onde = new Map(), forcados = []; let tudo = '';
  for (const arq of fs.readdirSync(dir).filter(a => a.endsWith('.css')).sort()) {
    const css = fs.readFileSync(path.join(dir, arq), 'utf8'); tudo += css;
    for (const r of lerRegras(css)) {
      if (r.cab.startsWith('@')) continue;
      for (const s of separar(r.cab)) {
        const k = r.media + '|' + s, lug = `${arq}:${r.linha}`;
        // em 01-cores.css a raiz aparece em blocos separados de propósito (cores, áreas, fontes)
        if (onde.has(k) && !(arq === '01-cores.css' && s.startsWith(':root'))
          && !(s.startsWith(':root') && onde.get(k).startsWith('01-cores.css'))) erros.push(`estilos: "${s}"${r.media ? ` em ${r.media}` : ''} definido duas vezes (${onde.get(k)} e ${lug}); junte em um lugar só`);
        else onde.set(k, lug);
        for (const d of r.corpo.split(';')) if (/!\s*important/.test(d)) forcados.push([`${r.media ? r.media + ' ' : ''}${s} › ${d.split(':')[0].trim()}`, lug]);
      }
    }
  }
  const lista = new Set(FORCADOS);
  for (const [f, lug] of forcados) if (!lista.has(f)) erros.push(`estilos: !important novo em ${lug} (${f}); edite a regra que está vencendo em vez de forçar`);
  const base = tudo + outrosTextos, def = new Set([...base.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]));
  for (const v of new Set([...tudo.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)].map(m => m[1]))) if (!def.has(v)) erros.push(`estilos: variável ${v} usada e não definida`);
  return { erros, seletores: onde.size, forcados: forcados.map(f => f[0]) };
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const R = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
  const app = fs.readdirSync(path.join(R, 'src/app')).map(a => fs.readFileSync(path.join(R, 'src/app', a), 'utf8')).join('');
  const r = conferirEstilos(path.join(R, 'src/estilos'), app);
  if (process.argv.includes('--forcados')) console.log(JSON.stringify([...new Set(r.forcados)], null, 2));
  else { r.erros.forEach(e => console.error(e)); console.log(`${r.seletores} seletores, ${r.forcados.length} !important, ${r.erros.length} erro(s)`); process.exit(r.erros.length ? 1 : 0); }
}

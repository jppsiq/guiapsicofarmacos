// Servidor estático com brotli (como o Vercel), para medir o tempo de carregamento. Uso: node servidor-br.mjs PASTA PORTA
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const [,, raiz, porta] = process.argv; const cache = new Map();
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(raiz, p); if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('404'); }
  const ext = path.extname(f); const ct = tipos[ext] || 'application/octet-stream';
  const comp = /\.(html|js|json|css|svg|webmanifest)$/.test(f) && /br/.test(req.headers['accept-encoding'] || '');
  const h = { 'Content-Type': ct, 'Cache-Control': 'no-cache' };
  if (comp) { const k = f + fs.statSync(f).mtimeMs; if (!cache.has(k)) cache.set(k, zlib.brotliCompressSync(fs.readFileSync(f), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } })); h['Content-Encoding'] = 'br'; res.writeHead(200, h); return res.end(cache.get(k)); }
  res.writeHead(200, h); fs.createReadStream(f).pipe(res);
}).listen(+porta, () => console.log('ok', porta));

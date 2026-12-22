// Build do Guia de Psicofármacos
// Uso: node build.mjs [-v]
//   gera dist/web/ (site publicado no Vercel: index.html, escalas.html, sw.js, manifesto, fontes e ícones),
//   dist/guia-psicofarmacos.html (arquivo único) e dist/artifact.html.
// Interface: src/estilos/*.css e src/app/*.js, concatenados em ordem. Página: src/pagina/.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { conferirEstilos } from './ferramentas/confere_estilos.mjs';
const R = path.dirname(new URL(import.meta.url).pathname);
const rd = p => JSON.parse(fs.readFileSync(path.join(R, p), 'utf8'));
const erros = [], avisos = [];

const classes = rd('dados/classes.json');
const meta = rd('dados/meta.json');
const equivalencias = rd('dados/equivalencias.json');
const trocas = rd('dados/trocas.json');
const pares = rd('dados/interacoes-pares.json');
const clinicos = rd('dados/farmacos-clinicos.json');
let farmacos = [];
for (const f of fs.readdirSync(path.join(R, 'dados/farmacos')).filter(f => f.endsWith('.json')).sort()) {
  try {
    const d = rd('dados/farmacos/' + f);
    (Array.isArray(d) ? d : [d]).forEach(x => { x._arquivo = f; farmacos.push(x); });
  } catch (e) { erros.push(`JSON inválido em dados/farmacos/${f}: ${e.message}`); }
}

// validação
const ids = new Set(), cls = new Set(classes.map(c => c.id));
const GRAV = ['contraindicada', 'grave', 'moderada', 'leve'];
const NIV = ['preferencial', 'aceitavel', 'cautela', 'evitar', 'contraindicado'];
for (const f of farmacos) {
  const w = m => erros.push(`${f._arquivo} › ${f.id || '?'}: ${m}`);
  if (!f.id || !/^[a-z0-9-]+$/.test(f.id)) w('id ausente ou com caracteres inválidos (use a-z, 0-9 e hífen)');
  if (ids.has(f.id)) w('id duplicado'); ids.add(f.id);
  if (!f.nome) w('sem nome');
  if (!cls.has(f.classe)) w(`classe "${f.classe}" não existe em classes.json`);
  (f.classes_secundarias || []).forEach(c => { if (!cls.has(c)) w(`classe secundária "${c}" inexistente`); });
  (f.interacoes || []).forEach(i => { if (!GRAV.includes(i.gravidade)) w(`gravidade inválida "${i.gravidade}" em interação com ${i.com}`); });
  Object.entries(f.populacoes || {}).forEach(([k, v]) => { if (v && v.nivel && !NIV.includes(v.nivel)) w(`nível inválido "${v.nivel}" em populacoes.${k}`); });
  (f.indicacoes || []).forEach(i => { if (!['anvisa', 'off_label'].includes(i.status)) w(`status de indicação inválido "${i.status}"`); });
  ['farmacodinamica', 'farmacocinetica', 'prescricao', 'efeitos_adversos', 'populacoes', 'suspensao', 'superdosagem'].forEach(s => { if (!f[s]) avisos.push(`${f.id}: seção "${s}" vazia`); });
  delete f._arquivo;
}
// complementos clínicos (dados/complementos/*.json): mesclados às fichas pelo id
const byIdF = Object.fromEntries(farmacos.map(f => [f.id, f]));
const compDir = path.join(R, 'dados/complementos');
if (fs.existsSync(compDir)) for (const arq of fs.readdirSync(compDir).filter(a => a.endsWith('.json')).sort()) {
  let lista; try { lista = rd('dados/complementos/' + arq); } catch (e) { erros.push(`JSON inválido em dados/complementos/${arq}: ${e.message}`); continue; }
  for (const c of lista) {
    const f = byIdF[c.id]; if (!f) { erros.push(`complementos/${arq}: id "${c.id}" não existe`); continue; }
    if (c.marcadores) f.marcadores = [...new Set([...(f.marcadores || []), ...c.marcadores])];
    ['efeito_aumento', 'efeito_reducao'].forEach(k => { if (c[k]) f[k] = c[k]; });
    f.pratica = f.pratica || {};
    if (c.perolas) f.pratica.perolas = [...(f.pratica.perolas || []), ...c.perolas];
    if (c.erros) f.pratica.erros = [...(f.pratica.erros || []), ...c.erros];
    const cl = {}; ['resumo', 'quando_escolher', 'quando_evitar', 'comparacao', 'monitorar'].forEach(k => { if (c[k]) cl[k] = c[k]; });
    if (Object.keys(cl).length) f.clinica = cl;
    (c.comparacao || []).forEach(x => { if (x.id && !byIdF[x.id]) avisos.push(`complementos/${arq} › ${c.id}: comparação com "${x.id}" sem ficha`); });
  }
}
for (const f of farmacos) { if (!f.clinica) avisos.push(`${f.id}: sem complemento clínico`); }
// usos clínicos (dados/usos/*.json): substituem o campo indicacoes da ficha; arquivos posteriores somam usos
const usosDir = path.join(R, 'dados/usos');
const PAPEL = ['1', '2', 'P', 'A', 'S', 'U', 'X'], EVID = ['A', 'B', 'C', 'D'];
const usos = {};
for (const arq of fs.readdirSync(usosDir).filter(a => a.endsWith('.json') && !['condicoes.json', 'discussoes.json'].includes(a)).sort()) {
  let d; try { d = rd('dados/usos/' + arq); } catch (e) { erros.push(`JSON inválido em dados/usos/${arq}: ${e.message}`); continue; }
  for (const [id, lista] of Object.entries(d)) { if (id.startsWith('_')) continue;
    if (!byIdF[id]) { erros.push(`usos/${arq}: id "${id}" não existe`); continue; }
    lista.forEach((u, k) => { const w = m => erros.push(`usos/${arq} › ${id}[${k}]: ${m}`);
      if (!u.g || !u.c) w('sem grupo ou condição'); if (!['a', 'o'].includes(u.s)) w(`status "${u.s}" inválido`);
      if (!EVID.includes(u.e)) w(`evidência "${u.e}" inválida`); if (!PAPEL.includes(u.p)) w(`papel "${u.p}" inválido`);
      (usos[id] = usos[id] || []).push({ condicao: u.c, grupo: u.g, status: u.s === 'a' ? 'anvisa' : 'off_label', evidencia: u.e, papel: u.p, dose: u.d, discussao: u.t, tambem: u.tambem }); }); } }
// ajustes de usos revisados contra as diretrizes (dados/usos/ajustes/*.json): lista de { f, g, c?, set?, remove?, add?, motivo }
const ajDir = path.join(usosDir, 'ajustes');
if (fs.existsSync(ajDir)) for (const arq of fs.readdirSync(ajDir).filter(a => a.endsWith('.json')).sort()) {
  let d; try { d = rd('dados/usos/ajustes/' + arq); } catch (e) { erros.push(`JSON inválido em dados/usos/ajustes/${arq}: ${e.message}`); continue; }
  for (const [k, a] of (Array.isArray(d) ? d : []).entries()) { const w = m => erros.push(`ajustes/${arq}[${k}] ${a.f || ''}: ${m}`);
    if (!byIdF[a.f]) { w('fármaco inexistente'); continue; }
    const l = usos[a.f] = usos[a.f] || [];
    if (a.add) { const u = a.add; if (!PAPEL.includes(u.p) || !EVID.includes(u.e) || !['a', 'o'].includes(u.s) || !u.g || !u.c) { w('add inválido'); continue; }
      l.push({ condicao: u.c, grupo: u.g, status: u.s === 'a' ? 'anvisa' : 'off_label', evidencia: u.e, papel: u.p, dose: u.d, discussao: u.t, tambem: u.tambem }); continue; }
    const alvo = l.filter(u => u.grupo === a.g && (!a.c || u.condicao === a.c));
    if (!alvo.length) { avisos.push(`ajustes/${arq}[${k}] ${a.f}: uso em "${a.g}"${a.c ? ' / ' + a.c : ''} não encontrado`); continue; }
    if (a.remove) { usos[a.f] = l.filter(u => !alvo.includes(u)); continue; }
    const S = a.set || {};
    if (S.p && !PAPEL.includes(S.p)) { w('papel inválido'); continue; } if (S.e && !EVID.includes(S.e)) { w('evidência inválida'); continue; }
    alvo.forEach(u => { if (S.p) u.papel = S.p; if (S.e) u.evidencia = S.e; if (S.s) u.status = S.s === 'a' ? 'anvisa' : 'off_label'; if (S.d !== undefined) u.dose = S.d; if (S.t) u.discussao = S.t; if (S.c) u.condicao = S.c; });
  }
}
const disc = rd('dados/usos/discussoes.json');
for (const [id, m] of Object.entries(disc)) { if (id.startsWith('_')) continue; if (!usos[id]) { erros.push(`usos/discussoes.json: id "${id}" sem usos`); continue; }
  for (const [c, t] of Object.entries(m)) { const u = usos[id].find(x => x.condicao === c); if (!u) avisos.push(`usos/discussoes.json › ${id}: condição "${c}" não encontrada`); else if (!u.discussao) u.discussao = t; } }
for (const [id, l] of Object.entries(usos)) byIdF[id].indicacoes = l;
for (const f of farmacos) if (!usos[f.id]) avisos.push(`${f.id}: sem usos clínicos em dados/usos`);
const condicoes = rd('dados/usos/condicoes.json');
for (const arq of fs.readdirSync(path.join(usosDir, 'condicoes')).filter(a => a.endsWith('.json')).sort()) {
  let d; try { d = rd('dados/usos/condicoes/' + arq); } catch (e) { erros.push(`JSON inválido em dados/usos/condicoes/${arq}: ${e.message}`); continue; }
  for (const [g, v] of Object.entries(d)) condicoes[g] = { ...(condicoes[g] || {}), ...v };
}
{ const gs = new Set(Object.values(usos).flat().map(u => u.grupo)); gs.forEach(g => { if (!condicoes[g]) avisos.push(`condição "${g}" sem panorama`); }); }
// camada do guia de prescrição (dados/stahl): Stahl's Prescriber's Guide, 6.ª ed. (2017)
const stDir = path.join(R, 'dados/stahl');
if (fs.existsSync(stDir)) for (const arq of fs.readdirSync(stDir).filter(a => a.endsWith('.json')).sort()) {
  let d; try { d = rd('dados/stahl/' + arq); } catch (e) { erros.push(`JSON inválido em dados/stahl/${arq}: ${e.message}`); continue; }
  for (const [id, v] of Object.entries(d)) { if (id.startsWith('_')) continue; const f = byIdF[id]; if (!f) { erros.push(`stahl/${arq}: id "${id}" não existe`); continue; }
    f.stahl = v; const fonte = 'Stahl SM. Prescriber’s Guide: Stahl’s Essential Psychopharmacology, 6.ª ed. Cambridge University Press, 2017';
    f.fontes = f.fontes || []; if (!f.fontes.some(x => /Prescriber/.test(x))) f.fontes.push(fonte); }
}
// camada do motor de interações (dados/motor): farmacocinética detalhada e ajustes farmacodinâmicos
const pkM = rd('dados/motor/farmacocinetica.json'), pdM = rd('dados/motor/farmacodinamica.json');
const VIAS = ['p', 'c', 'm'], FOR = ['f', 'm', 'w'];
for (const [id, v] of Object.entries(pkM)) { if (id.startsWith('_')) continue; const f = byIdF[id]; if (!f) { erros.push(`motor/farmacocinetica.json: id "${id}" não existe`); continue; }
  Object.values(v.s || {}).forEach(x => { if (!VIAS.includes(x)) erros.push(`motor/farmacocinetica.json › ${id}: fração inválida "${x}"`); });
  [...Object.values(v.i || {}), ...Object.values(v.n || {})].forEach(x => { if (!FOR.includes(x)) erros.push(`motor/farmacocinetica.json › ${id}: força inválida "${x}"`); });
  f.pk = v; }
for (const f of farmacos) if (!f.pk) avisos.push(`${f.id}: sem dados em motor/farmacocinetica.json`);
for (const [id, v] of Object.entries(pdM)) { if (id.startsWith('_')) continue; const f = byIdF[id]; if (!f) { erros.push(`motor/farmacodinamica.json: id "${id}" não existe`); continue; }
  if (v.perfil) f.perfil = { ...(f.perfil || {}), ...v.perfil };
  if (v.marcadores) f.marcadores = [...new Set([...(f.marcadores || []), ...v.marcadores])]; }
clinicos.forEach(c => { if (ids.has(c.id)) erros.push(`farmacos-clinicos.json: id duplicado ${c.id}`); ids.add(c.id); });
for (const f of farmacos) {
  (f.relacionados || []).forEach(r => { if (!ids.has(r)) avisos.push(`${f.id}: relacionado "${r}" não existe`); });
  if (f.ficha_ligada && !ids.has(f.ficha_ligada)) avisos.push(`${f.id}: ficha_ligada "${f.ficha_ligada}" não existe`);
}
pares.forEach((p, i) => {
  if (!GRAV.includes(p.gravidade)) erros.push(`interacoes-pares.json[${i}]: gravidade inválida`);
  [p.a, p.b].forEach(s => { const [t, v] = String(s).split(':'); if (t === 'id' && v.split(',').some(x => !ids.has(x))) avisos.push(`interacoes-pares.json[${i}]: id "${v}" sem ficha nem item clínico`); });
});
equivalencias.tabelas.forEach(t => t.itens.forEach(i => { if (!ids.has(i.id) && !(t.nomes || {})[i.id]) avisos.push(`equivalências/${t.id}: "${i.id}" sem ficha nem nome`); }));

// psicoeducação (dados/psicoeducacao/*.json): { "Condição": [fichas] }
const psicoeducacao = {};
const PE_FIGS = ['abstinencia-alcool','balanca','caminho-recuperacao','ciclo-ansiedade','ciclo-compulsao','ciclo-panico','ciclo-toc','clozapina-exames','curva-remedio','escada-exposicao','escala-humor','humor-bipolar','iceberg','janela-sono','litio-faixa','onda-fissura','organizador','rede-apoio','reducao-gradual','refeicoes-dia','respiracao','rotina-dia','semaforo','sinapse','termometro','triangulo-tcc'];
const PE_TIPOS = ['texto','lista','passos','checklist','fazer','semaforo','mitos','tabela','destaque','anotar','cartao','ciclo','escala','figura','fluxo','icones','linha_tempo'];
const peDir = path.join(R, 'dados/psicoeducacao');
if (fs.existsSync(peDir)) for (const arq of fs.readdirSync(peDir).filter(a => a.endsWith('.json')).sort()) {
  let d; try { d = rd('dados/psicoeducacao/' + arq); } catch (e) { erros.push(`JSON inválido em dados/psicoeducacao/${arq}: ${e.message}`); continue; }
  for (const [g, l] of Object.entries(d)) { if (g.startsWith('_')) continue;
    if (!condicoes[g]) avisos.push(`psicoeducacao/${arq}: condição "${g}" sem panorama`);
    const lista = psicoeducacao[g] = psicoeducacao[g] || [];
    for (const f of l) { const w = m => erros.push(`psicoeducacao/${arq} › ${g} › ${f.id || '?'}: ${m}`);
      if (!f.id || !/^[a-z0-9-]+$/.test(f.id)) { w('id inválido'); continue; } if (lista.some(x => x.id === f.id)) { w('id repetido'); continue; }
      if (!f.titulo) w('sem título'); if (f.figura && !PE_FIGS.includes(f.figura)) w(`figura "${f.figura}" inexistente`);
      (f.blocos || []).forEach((b, k) => { if (b.tipo && !PE_TIPOS.includes(b.tipo)) w(`bloco ${k}: tipo "${b.tipo}" inválido`); });
      lista.push(f); } } }
// estilos: cada seletor em um lugar só, sem !important novo, sem variável inexistente
erros.push(...conferirEstilos(path.join(R, 'src/estilos'), fs.readdirSync(path.join(R, 'src/app')).map(a => fs.readFileSync(path.join(R, 'src/app', a), 'utf8')).join('')).erros);
if (erros.length) { console.error('ERROS:\n' + erros.join('\n')); process.exit(1); }
if (avisos.length && process.argv.includes('-v')) console.warn('Avisos:\n' + avisos.join('\n'));

// partes que vivem em pastas próprias: psicoterapias, intervenções, busca e referências
const lerPasta = (dir, filtro = a => a.endsWith('.json')) => fs.existsSync(path.join(R, dir)) ? fs.readdirSync(path.join(R, dir)).filter(filtro).sort() : [];
const psicoterapias = {
  indice: rd('dados/psicoterapias/_indice.json'),
  modulos: lerPasta('dados/psicoterapias/modulos').map(a => rd('dados/psicoterapias/modulos/' + a)),
  decisao: rd('dados/psicoterapias/_decisao.json'),
};
const busca = rd('dados/busca.json');
const referencias = rd('dados/referencias.json');
const intervencoes = {
  indice: rd('dados/intervencoes/_indice.json'),
  compartilhados: rd('dados/intervencoes/_compartilhados.json'),
  decisao: rd('dados/intervencoes/_decisao.json'),
  fichas: lerPasta('dados/intervencoes/fichas').map(a => rd('dados/intervencoes/fichas/' + a)),
};
const figurasIntervencoes = Object.fromEntries(lerPasta('dados/intervencoes/figuras', a => a.endsWith('.svg'))
  .map(a => [a.replace(/\.svg$/, ''), fs.readFileSync(path.join(R, 'dados/intervencoes/figuras', a), 'utf8')]));
{ const idsPs = new Set(psicoterapias.modulos.map(m => m.id)); if (idsPs.size !== psicoterapias.modulos.length) erros.push('psicoterapias: id de módulo repetido');
  const idsIv = new Set(intervencoes.fichas.map(m => m.id)); if (idsIv.size !== intervencoes.fichas.length) erros.push('intervencoes: id de ficha repetido'); }
if (erros.length) { console.error('ERROS:\n' + erros.join('\n')); process.exit(1); }

const dados = { meta, classes, farmacos, equivalencias, trocas, pares, clinicos, condicoes, psicoeducacao, psicoterapias, busca, referencias };
// dentro de <script>, "</" vira "<\/" para não fechar a tag
const emScript = o => JSON.stringify(o).replace(/<\//g, '<\\/');
const lerJunto = dir => lerPasta(dir, a => /\.(css|js)$/.test(a)).map(a => fs.readFileSync(path.join(R, dir, a), 'utf8')).join('');
const css = lerJunto('src/estilos');
const js = lerJunto('src/app');
const pag = a => fs.readFileSync(path.join(R, 'src/pagina', a), 'utf8');
const preencher = (molde, m) => molde.replace(/\{\{([A-Z_]+)\}\}/g, (x, k) => { if (!(k in m)) throw new Error('marcador sem valor: ' + k); return m[k]; });
const blocos = {
  CSS: css, DADOS: emScript(dados), DADOS_INTERVENCOES: emScript(intervencoes), FIGURAS_INTERVENCOES: emScript(figurasIntervencoes),
  PRE: pag('pre-escalas-url.js'), JS: js, POS_ROTULOS: pag('pos-rotulos-sumario.js'), POS_SW: pag('pos-service-worker.js'),
  FONTES: '<link rel="stylesheet" href="fontes/fontes.css">', PRE_AREAS: '',
};

// ---------- dados por área (só no site publicado) ----------
// A página traz o essencial (fármacos sem as notas do Stahl, nomes e índices das outras áreas).
// O detalhe de cada área vem de dist/web/dados/<área>.<hash>.json na primeira vez que a área é aberta;
// o service worker guarda tudo para uso sem internet. O arquivo único continua com tudo embutido.
const pick = (o, ks) => Object.fromEntries(ks.filter(k => k in o).map(k => [k, o[k]]));
const omit = (o, ks) => Object.fromEntries(Object.entries(o).filter(([k]) => !ks.includes(k)));
const MAT_LEVE = ['id', 'titulo', 'subtitulo', 'modelo', 'publico', 'tipo', 'origem', 'quando_entregar', 'nome', 'escala_id'];
const PSI_LEVE = ['id', 'nome', 'siglas', 'sinonimos', 'familia', 'resumo_curto', 'indicacoes', 'comparador', 'farmaco'];
const IV_LEVE = ['id', 'nome', 'nome_curto', 'siglas', 'sinonimos', 'grupo', 'situacao', 'situacao_nota', 'evidencia_global', 'resumo_curto', 'resumo', 'indicacoes', 'comparador', 'figuras', 'relacionadas', 'farmacos_ficha', 'escalas_compartilhado', 'ferramentas', 'interacoes', 'interacoes_texto'];
const PE_LEVE = ['id', 'titulo', 'subtitulo', 'publico', 'tipo', 'figura'];
const COND_LEVE = ['area', 'resumo'];
const leveMod = (m, ks) => ({ ...pick(m, ks), ...(m.tecnicas ? { tecnicas: m.tecnicas.map(t => pick(t, ['id', 'nome', 'tambem_chamada'])) } : {}), ...(m.materiais ? { materiais: m.materiais.map(x => pick(x, MAT_LEVE)) } : {}) });
const areas = {
  stahl: Object.fromEntries(farmacos.filter(f => f.stahl).map(f => [f.id, f.stahl])),
  condicoes: Object.fromEntries(Object.entries(condicoes).map(([g, c]) => [g, omit(c, COND_LEVE)])),
  psicoeducacao: Object.fromEntries(Object.entries(psicoeducacao).map(([g, l]) => [g, Object.fromEntries(l.map(s => [s.id, omit(s, PE_LEVE)]))])),
  psicoterapias: { decisao: psicoterapias.decisao, modulos: Object.fromEntries(psicoterapias.modulos.map(m => [m.id, omit(m, PSI_LEVE)])) },
  intervencoes: { fichas: Object.fromEntries(intervencoes.fichas.map(m => [m.id, omit(m, IV_LEVE)])), figuras: figurasIntervencoes },
};
const hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);
const areaArq = {};
const areaTxt = Object.fromEntries(Object.entries(areas).map(([k, v]) => { const t = JSON.stringify(v); areaArq[k] = `dados/${k}.${hash(t)}.json`; return [k, t]; }));
const dadosLeve = { ...dados,
  meta: { ...meta, areas: areaArq },
  farmacos: farmacos.map(f => omit(f, ['stahl'])),
  condicoes: Object.fromEntries(Object.entries(condicoes).map(([g, c]) => [g, pick(c, COND_LEVE)])),
  psicoeducacao: Object.fromEntries(Object.entries(psicoeducacao).map(([g, l]) => [g, l.map(s => pick(s, PE_LEVE))])),
  psicoterapias: { ...psicoterapias, decisao: { diagnosticos: (psicoterapias.decisao?.diagnosticos || []).map(d => ({ condicao: d.condicao })), por_perfil: [] }, modulos: psicoterapias.modulos.map(m => leveMod(m, PSI_LEVE)) },
};
const intervencoesLeve = { ...intervencoes, fichas: intervencoes.fichas.map(m => leveMod(m, IV_LEVE)) };
const fontesCss = fs.readFileSync(path.join(R, 'src/fontes/fontes.css'), 'utf8');
const preFontes = p => ['ibm-plex-sans-latin-400-normal', 'ibm-plex-sans-latin-600-normal', 'ibm-plex-serif-latin-600-normal'].map(f => `<link rel="preload" href="${p}${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n');
const figDecisao = new Set(JSON.stringify(intervencoes.decisao).match(/"figura":"[^"]+"/g)?.map(x => x.slice(10, -1)) || []);
const blocosWeb = { ...blocos, DADOS: emScript(dadosLeve), DADOS_INTERVENCOES: emScript(intervencoesLeve), FIGURAS_INTERVENCOES: emScript(pick(figurasIntervencoes, [...figDecisao])),
  FONTES: preFontes('fontes/') + '\n<style>' + fontesCss.replace(/url\("/g, 'url("fontes/') + '</style>',
  // começa a baixar, junto com a página, o arquivo da área que a primeira tela vai pedir
  PRE_AREAS: `<script>(function(){var A=${JSON.stringify(areaArq)},h=location.hash.slice(1),a=/^ficha-/.test(h)?'stahl':/^condicao-/.test(h)?'condicoes':/^(psicoterapia-|psicoterapias-|referencias)/.test(h)?'psicoterapias':/^(intervencao-|intervencoes-)/.test(h)?'intervencoes':/^(psico-|material-psico-|psicoeducacao)/.test(h)?'psicoeducacao':'';if(a&&A[a]){var l=document.createElement('link');l.rel='preload';l.as='fetch';l.crossOrigin='anonymous';l.href=A[a];document.head.appendChild(l);}})();</script>` };

// ---------- dist/web: site publicado ----------
const W = path.join(R, 'dist/web');
fs.mkdirSync(W, { recursive: true });
const index = preencher(pag('index.molde.html'), blocosWeb);
fs.writeFileSync(path.join(W, 'index.html'), index);
fs.rmSync(path.join(W, 'dados'), { recursive: true, force: true }); fs.mkdirSync(path.join(W, 'dados'), { recursive: true });
for (const [k, t] of Object.entries(areaTxt)) fs.writeFileSync(path.join(W, areaArq[k]), t);
// escalas: aplicação Psicometria Clínica compilada (src/escalas), com os estilos do guia editáveis
const escMolde = fs.readFileSync(path.join(R, 'src/escalas/escalas-compilado.html'), 'utf8');
const escalas = escMolde.replace('/*GUIA_AJUSTE*/', () => fs.readFileSync(path.join(R, 'src/escalas/guia-ajuste.css'), 'utf8'))
  .replace('/*GUIA_TEMA*/', () => fs.readFileSync(path.join(R, 'src/escalas/guia-tema.css'), 'utf8'));
fs.writeFileSync(path.join(W, 'escalas.html'), escalas);
fs.copyFileSync(path.join(R, 'src/pagina/manifest.webmanifest'), path.join(W, 'manifest.webmanifest'));
for (const [de, para] of [['src/fontes', 'fontes'], ['src/icones', 'icones']]) {
  fs.rmSync(path.join(W, para), { recursive: true, force: true }); fs.mkdirSync(path.join(W, para), { recursive: true });
  for (const a of lerPasta(de, () => true)) fs.copyFileSync(path.join(R, de, a), path.join(W, para, a));
}
// service worker: a versão muda a cada build para renovar o cache
const versao = process.env.GUIA_VERSAO || ('guia-' + new Date().toISOString().slice(0, 16).replace('T', '-').replace(':', ''));
const ativos = ['./', 'index.html', 'escalas.html', 'manifest.webmanifest', ...lerPasta('src/icones', () => true).map(a => 'icones/' + a), ...lerPasta('src/fontes', a => /\.(woff2|css)$/.test(a)).map(a => 'fontes/' + a), ...Object.values(areaArq)];
const sw = `const V='${versao}';const A=${JSON.stringify(ativos).replace(/","/g, '", "')};
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(A)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&new URL(e.request.url).origin===location.origin){const cp=res.clone();caches.open(V).then(c=>c.put(e.request,cp));}return res;}).catch(()=>caches.match('index.html'))));});
`;
fs.writeFileSync(path.join(W, 'sw.js'), sw);

// ---------- arquivo único (abre sem internet; escalas e fontes vêm do site) ----------
const SITE = 'https://guiapsicofarmacos.vercel.app/';
const b64 = f => fs.readFileSync(path.join(R, 'src/icones', f)).toString('base64');
const ico32 = 'data:image/png;base64,' + b64('icon32.png'), ico180 = 'data:image/png;base64,' + b64('icon180.png');
const unico = preencher(pag('index.molde.html'), { ...blocos, PRE: `window.ESCALAS_URL='${SITE}escalas.html';`, POS_SW: '' })
  .replace('<link rel="manifest" href="manifest.webmanifest">\n', '')
  .replace('href="icones/icon32.png"', `href="${ico32}"`).replace('href="icones/icon180.png"', `href="${ico180}"`)
  .replace('href="fontes/fontes.css"', `href="${SITE}fontes/fontes.css"`).split('href="fontes/').join(`href="${SITE}fontes/`);
fs.writeFileSync(path.join(R, 'dist/guia-psicofarmacos.html'), unico);
const art = unico.replace(/^[\s\S]*?<title>/, '<title>').replace(/<\/head>\n<body>\n/, '').replace(/\n<\/body>\n<\/html>\n$/, '\n');
fs.writeFileSync(path.join(R, 'dist/artifact.html'), art);
console.log(`OK: ${farmacos.length} fichas, ${classes.length} classes, ${pares.length} pares, ${Object.keys(condicoes).length} condições, ${psicoterapias.modulos.length} psicoterapias, ${intervencoes.fichas.length} intervenções. ${avisos.length} avisos (use -v para listar). index.html: ${(index.length / 1024).toFixed(0)} KB`);

// Sito viaggiabruzzo.it · copia le pagine di sito/ in dist/ e aggiunge CNAME, robots e sitemap.
// Uso: node genera.mjs            (DOMINIO=www.viaggiabruzzo.it per il dominio proprio)
// Nota: la pagina nasce come prototipo su claude.ai. Fuori da claude.ai il database del prototipo (window.claude) non c'è:
// la pagina mostra i suoi dati di esempio. Prezzi e disponibilità veri arrivano dal gestionale (vedi README).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync, rmSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const R = dirname(fileURLToPath(import.meta.url)), SRC = join(R, 'sito'), OUT = join(R, 'dist');
const DOMINIO = (process.env.DOMINIO || '').trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
const ORIGINE = DOMINIO ? `https://${DOMINIO}` : '';
if (existsSync(OUT)) rmSync(OUT, { recursive: true });
mkdirSync(OUT, { recursive: true });
const copia = (a, b) => { for (const f of readdirSync(a)) { const p = join(a, f), q = join(b, f); if (statSync(p).isDirectory()) { mkdirSync(q, { recursive: true }); copia(p, q); } else copyFileSync(p, q); } };
copia(SRC, OUT);
// 10/12/2026: i contenuti del portale (strutture, esperienze, domande, contatti) stanno in dati/*.json e finiscono in dist/dati.json.
// Foto, descrizioni delle camere, prezzi e disponibilità arrivano dal vivo da Hotel Matrix (api/portal?a=catalog e api/vetrina).
const leggi = f => JSON.parse(readFileSync(join(R, 'dati', f), 'utf8'));
const dati = {
  strutture: leggi('strutture.json'),
  esperienze: leggi('esperienze.json'),
  info: leggi('info.json').map(i => ({ ...i, visibilita: 'sito' })),
  impostazioni: [{ id: 'contatti', telefono: '0858542272', whatsapp: '3465297835', dalle: '08:00', alle: '23:00' }],
  articoli: [], eventi: [], consigliati: [], domande: [], prenotazioni: [],
};
writeFileSync(join(OUT, 'dati.json'), JSON.stringify(dati));
let idx = readFileSync(join(OUT, 'index.html'), 'utf8');
if (!/<html[^>]*lang=/i.test(idx)) idx = idx.replace(/<html/i, '<html lang="it"');
if (ORIGINE && !/rel="canonical"/.test(idx)) idx = idx.replace(/<\/head>/i, `<link rel="canonical" href="${ORIGINE}/"></head>`);
writeFileSync(join(OUT, 'index.html'), idx);
writeFileSync(join(OUT, '.nojekyll'), '');
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n${ORIGINE ? `Sitemap: ${ORIGINE}/sitemap.xml\n` : ''}`);
if (ORIGINE) {
  writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${ORIGINE}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`);
  writeFileSync(join(OUT, 'CNAME'), DOMINIO + '\n');
}
console.log(`Sito costruito in dist/${DOMINIO ? ' (dominio ' + DOMINIO + ')' : ''}`);

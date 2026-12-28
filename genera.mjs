// Sito viaggiabruzzo.it · copia le pagine di sito/ in dist/ e aggiunge CNAME, robots e sitemap.
// Uso: node genera.mjs            (DOMINIO=www.viaggiabruzzo.it per il dominio proprio)
// Nota: la pagina nasce come prototipo su claude.ai. Fuori da claude.ai il database del prototipo (window.claude) non c'è:
// la pagina mostra i suoi dati di esempio. Prezzi e disponibilità veri arrivano dal gestionale (vedi README).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync, rmSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { costruisci, ANALYTICS } from './seo.mjs';
import { TUTTE, PERCORSI, NOMI, invitoLingua } from './lingue.mjs';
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
// 28/12/2026: impostazioni, eventi e luoghi consigliati si salvano dal back-office del sito (file creati al primo salvataggio)
const leggiSe = (f, d) => existsSync(join(R, 'dati', f)) ? leggi(f) : d;
const CONTATTI = { id: 'contatti', telefono: '3899490945', whatsapp: '3899490945', dalle: '08:00', alle: '23:00' };
const impostazioni = leggiSe('impostazioni.json', []);
const dati = {
  strutture: leggi('strutture.json'),
  esperienze: leggi('esperienze.json'),
  // le voci «solo staff» non finiscono nel sito pubblico
  info: leggi('info.json').map(i => ({ ...i, visibilita: i.visibilita || 'sito' })).filter(i => i.visibilita === 'sito'),
  impostazioni: [{ ...CONTATTI, ...(impostazioni.find(x => x.id === 'contatti') || {}) }, ...impostazioni.filter(x => x.id !== 'contatti')],
  articoli: leggi('guide.json'), eventi: leggiSe('eventi.json', []), consigliati: leggiSe('consigliati.json', []), domande: [], prenotazioni: [],
};
writeFileSync(join(OUT, 'dati.json'), JSON.stringify(dati));
let idx = readFileSync(join(OUT, 'index.html'), 'utf8');
if (!/<html[^>]*lang=/i.test(idx)) idx = idx.replace(/<html/i, '<html lang="it"');
// Titolo, descrizione e anteprima per WhatsApp/Facebook/Google: il prototipo li ha nel <body> o non li ha.
const TIT = 'Escursioni e turismo in Abruzzo · esperienze e dove dormire | ViaggiAbruzzo.it';
const DESC = 'Escursioni in Abruzzo con guide del territorio: e-bike, canoa, ciaspolate, cavallo e trekking tra Majella, Gran Sasso e Costa dei Trabocchi. E dove dormire, prenotando direttamente.';
const BASE = ORIGINE || '';
idx = idx.replace(/<title>[\s\S]*?<\/title>\s*/i, '');
const testa = `<title>${TIT}</title>
<meta name="description" content="${DESC}">
<meta property="og:type" content="website">
<meta property="og:locale" content="it_IT">
<meta property="og:site_name" content="ViaggiAbruzzo.it">
<meta property="og:title" content="${TIT}">
<meta property="og:description" content="${DESC}">
${ORIGINE ? `<meta property="og:url" content="${ORIGINE}/">\n<meta property="og:image" content="${ORIGINE}/anteprima.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="ViaggiAbruzzo.it: colline d'Abruzzo">\n<meta name="twitter:image" content="${ORIGINE}/anteprima.jpg">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${TIT}">
<meta name="twitter:description" content="${DESC}">
`;
idx = idx.replace(/<\/head>/i, testa + '</head>');
// SEO e GEO: pagine statiche per strutture, esperienze e zone, llms.txt, dati strutturati (seo.mjs).
const seo = costruisci({ OUT, ORIGINE, dati });
const sost = (da, a, nome) => { if (!idx.includes(da)) { console.error('genera: non trovo «' + nome + '» in index.html'); process.exit(1); } idx = idx.replace(da, a); };
idx = idx.replace(/<\/head>/i, `<meta name="theme-color" content="#0B3954">\n<link rel="alternate" type="text/plain" title="ViaggiAbruzzo.it in breve, per le intelligenze artificiali" href="/llms.txt">\n${seo.homeLd}\n${ANALYTICS}\n</head>`);
// sul sito i dati sono quelli veri (dati.json): l'avviso del prototipo non serve, e chi legge senza JavaScript non deve vederlo
idx = idx.replace(/<div class="demo" id="demo-banner">[\s\S]*?<\/div><\/div>\n?/, '');
idx = idx.replace(/<footer class="foot">/, seo.homeLink + '\n<footer class="foot">');
// consenso: avvisa Google Analytics quando il visitatore sceglie nel banner
sost("function salvaConsenso(scelte) { LS.set('cookie', { ...scelte, necessari: true, data: new Date().toISOString(), v: 1 }); mostraCookie(false); }",
  "function salvaConsenso(scelte) { LS.set('cookie', { ...scelte, necessari: true, data: new Date().toISOString(), v: 1 }); mostraCookie(false); try { window.dispatchEvent(new Event('va-consenso')); } catch (e) { /* ignorato */ } }", 'salvaConsenso');
sost("Ci aiuterebbero a capire in forma anonima come viene usato il sito. Al momento non ne usiamo.", "Google Analytics 4: ci aiuta a capire in forma anonima come viene usato il sito (pagine viste, provenienza, dispositivo).", 'testo statistiche');
sost("Al momento **non usiamo cookie di statistica n\\u00e9 di marketing**. Se in futuro li aggiungeremo, partiranno solo dopo il tuo consenso dal banner.",
  "**Statistiche:** solo se le accetti nel banner, usiamo **Google Analytics 4** (Google Ireland Ltd.) per contare in forma aggregata pagine viste, provenienza delle visite e dispositivo. Se rifiuti, Google Analytics non viene caricato. **Non usiamo cookie di marketing.**", 'privacy statistiche');
// indirizzi diretti dalle pagine statiche: /#struttura=<id>, /#esperienza=<id>, /#zona=<chiave>
// e ogni pagina del portale ha il suo indirizzo (#struttura=hotel-halanus…), condivisibile, con il tasto Indietro funzionante
sost("if (HASH.includes(hv)) S.view = hv;", "vaLeggiHash();", 'avvio');
sost("function go(view, p = {}) {",
  `const VA_DETT = ['struttura', 'esperienza', 'guida', 'evento'];
function vaHash(view, p = {}) { return HASH.includes(view) ? '#' + view : VA_DETT.includes(view) && p.id ? '#' + view + '=' + encodeURIComponent(p.id) : view === 'zona' && p.z ? '#zona=' + encodeURIComponent(p.z) : ''; }
function vaLeggiHash() { const hv = (location.hash || '').slice(1); S.p = {}; if (HASH.includes(hv)) { S.view = hv; return; } const [hk, hid] = hv.split('='); if (hid && VA_DETT.includes(hk)) { S.view = hk; S.p = { id: decodeURIComponent(hid) }; } else if (hid && hk === 'zona') { S.view = 'zona'; S.p = { z: decodeURIComponent(hid) }; } else S.view = 'home'; }
window.addEventListener('popstate', () => { const hv = (location.hash || '').slice(1); if (hv && !HASH.includes(hv) && !hv.includes('=')) return; vaLeggiHash(); S.flash = null; S.editing = false; render(); window.scrollTo(0, 0); });
function go(view, p = {}) {`, 'go helper');
sost("try { history.replaceState(null, '', HASH.includes(view) ? '#' + view : location.pathname + location.search); } catch (e) { /* ignorato */ }",
  "try { const u = vaHash(view, p); if (u !== location.hash) history.pushState(null, '', u || location.pathname + location.search); } catch (e) { /* ignorato */ }", 'go url');

// foto delle guide (id «guida-<id>»): file statici in /guide/img, non asset del prototipo
sost("UUID_RE.test(id) ? `${HM_API}?a=photo&id=${id}` : '/_blob/' + id);",
  "UUID_RE.test(id) ? `${HM_API}?a=photo&id=${id}` : id.startsWith('guida-') ? '/guide/img/' + id.slice(6) + '-1600.jpg' : '/_blob/' + id);", 'blobSrc');
if (ORIGINE && !/rel="canonical"/.test(idx)) idx = idx.replace(/<\/head>/i, `<link rel="canonical" href="${ORIGINE}/">${TUTTE.map(l => `<link rel="alternate" hreflang="${l}" href="${ORIGINE}${PERCORSI[l].home === '/' ? '/' : PERCORSI[l].home}">`).join('')}<link rel="alternate" hreflang="x-default" href="${ORIGINE}/"></head>`);
// barra delle lingue nel portale (il portale è in italiano; le altre lingue hanno le loro pagine)
if (!idx.includes('class="va-lingue"')) idx = idx.replace('<header class="top">', `<div class="va-lingue" style="background:#082a3f;padding:4px 16px;display:flex;justify-content:flex-end;gap:4px;font:600 13px 'DM Sans',system-ui,sans-serif">${TUTTE.map(l => `<a href="${PERCORSI[l].home}" hreflang="${l}" lang="${l}" title="${NOMI[l]}" style="color:#fff;text-decoration:none;padding:2px 6px;border-radius:6px;${l === 'it' ? 'background:rgba(255,255,255,.15)' : 'opacity:.8'}"${l === 'it' ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('')}</div><header class="top">`);
if (!idx.includes("va:lingua")) idx = idx.replace(/<\/body>/i, invitoLingua() + '</body>');
writeFileSync(join(OUT, 'index.html'), idx);
writeFileSync(join(OUT, '.nojekyll'), '');
// 28/12/2026: www.viaggiabruzzo.it/area-riservata porta al back-office del portale (accesso con il login del gestionale)
writeFileSync(join(OUT, 'area-riservata.html'), '<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Area riservata · ViaggiAbruzzo.it</title><meta http-equiv="refresh" content="0;url=/#backoffice"><script>location.replace("/#backoffice")</script></head><body><p><a href="/#backoffice">Vai all\'area riservata</a></p></body></html>');
// motori di ricerca e assistenti IA (GEO): tutti ammessi esplicitamente
const BOT = ['Googlebot', 'Bingbot', 'Google-Extended', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Applebot', 'Applebot-Extended', 'CCBot', 'DuckAssistBot', 'Meta-ExternalAgent'];
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\n${BOT.map(b => `User-agent: ${b}\nAllow: /\n`).join('\n')}${ORIGINE ? `\nSitemap: ${ORIGINE}/sitemap.xml\n` : ''}`);
if (ORIGINE) {
  writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${ORIGINE}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n${seo.pagine.map(p => `  <url><loc>${ORIGINE}${p}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n`).join('')}</urlset>\n`);
  writeFileSync(join(OUT, 'CNAME'), DOMINIO + '\n');
}
console.log(`Sito costruito in dist/${DOMINIO ? ' (dominio ' + DOMINIO + ')' : ''}`);

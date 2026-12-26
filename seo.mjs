// SEO e GEO di viaggiabruzzo.it: pagine leggibili anche senza JavaScript (strutture, esperienze, zone),
// dati strutturati per Google e per le IA, llms.txt, sitemap e Google Analytics col consenso.
// Le pagine si costruiscono da dati/*.json, gli stessi del portale. Il portale interattivo resta in index.html.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { costruisciGuide } from './guide.mjs';
import { costruisciSpunti, CSS_SPUNTI } from './spunti.mjs';
import { costruisciLingue, invitoLingua, alternati, selettore, navLingua, bannerLingua, CSS_LINGUE, DIZIONARIO, PERCORSI, TUTTE, NOMI } from './lingue.mjs';

export const GA4 = 'G-SWJRLNE34E';
const SITO = 'ViaggiAbruzzo.it';
const EMAIL = 'centroprenotazioniabruzzo@gmail.com';

const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cifre = n => String(n || '').replace(/[^\d]/g, '');
const telFmt = n => { const d = cifre(n); return d.length === 10 && d[0] === '0' ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : d; };
const waUrl = (n, msg) => `https://wa.me/39${cifre(n)}${msg ? '?text=' + encodeURIComponent(msg) : ''}`;
const paragrafi = t => String(t || '').split(/\n{2,}/).map(p => p.trim()).filter(Boolean).map(p => `<p>${h(p).replace(/\n/g, '<br>')}</p>`).join('');
const testo1 = t => String(t || '').replace(/\s+/g, ' ').trim();
const a = c => (/^[aeiouAEIOU]/.test(c || '') ? 'ad ' : 'a ') + c;
const corto = (t, n = 158) => { const s = testo1(t); return s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…'; };

export const ZONE = {
  mare: { nome: 'Mare', titolo: 'Al mare in Abruzzo', testo: 'Spiagge di Pescara e della costa, la Costa dei Trabocchi, lidi e piscine sul mare.' },
  montagna: { nome: 'Montagna', titolo: 'In montagna in Abruzzo', testo: 'Majella, Gran Sasso e parchi: escursioni, e-bike, canoa e notti sotto le stelle.' },
  colline: { nome: 'Colline e borghi', titolo: 'Colline e borghi d\'Abruzzo', testo: 'Borghi di pietra, vigne e uliveti tra il mare e le montagne, con il benessere dell\'Halanus.' },
};
const TIPI = { hotel: 'Hotel', affittacamere: 'Affittacamere', residence: 'Residence', appartamento: 'Appartamenti', agriturismo: 'Agriturismo' };
const SCHEMA_TIPO = { hotel: 'Hotel', affittacamere: 'BedAndBreakfast', residence: 'LodgingBusiness', appartamento: 'LodgingBusiness', agriturismo: 'LodgingBusiness' };

// ---------- Google Analytics: si carica solo se il visitatore accetta le statistiche nel banner ----------
// Il consenso è lo stesso del portale (localStorage «va:cookie»), quindi vale su tutte le pagine del sito.
export const ANALYTICS = `<script>
(function(){var ID='${GA4}',on=false;
function ok(){try{var c=JSON.parse(localStorage.getItem('va:cookie')||'null');return !!(c&&c.statistiche)}catch(e){return false}}
window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};
function avvia(){if(on||!ok())return;on=true;gtag('js',new Date());gtag('config',ID);var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(s)}
window.vaEvento=function(n,p){if(on)gtag('event',n,p||{})};
avvia();window.addEventListener('va-consenso',avvia);window.addEventListener('storage',avvia);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var u=a.getAttribute('href')||'';
if(/wa\\.me|whatsapp\\.com/.test(u))vaEvento('clic_whatsapp',{pagina:location.pathname});else if(u.indexOf('tel:')===0)vaEvento('clic_telefono',{pagina:location.pathname});},true);
document.addEventListener('submit',function(e){var f=e.target&&e.target.dataset&&e.target.dataset.form;
if(f==='conferma')vaEvento('prenotazione_inviata');else if(f==='piano')vaEvento('proposta_ia');else if(f==='chiedi')vaEvento('domanda_inviata');},true);
})();
</script>`;

// Banner del consenso per le pagine statiche (il portale ha il suo, con le stesse scelte).
const BANNER = `<div id="ck" class="ck" hidden><p>Usiamo cookie tecnici, necessari al sito. Con il tuo consenso usiamo anche Google Analytics per statistiche anonime sulle visite. <a href="/#privacy">Privacy e cookie</a></p><div class="ck-az"><button type="button" data-ck="0">Rifiuta</button><button type="button" data-ck="1" class="pieno">Accetta</button></div></div>
<script>(function(){var b=document.getElementById('ck');var c=null;try{c=JSON.parse(localStorage.getItem('va:cookie')||'null')}catch(e){}
if(!c)b.hidden=false;b.addEventListener('click',function(e){var t=e.target.closest('[data-ck]');if(!t)return;var si=t.getAttribute('data-ck')==='1';
try{localStorage.setItem('va:cookie',JSON.stringify({preferenze:si,statistiche:si,marketing:false,necessari:true,data:new Date().toISOString(),v:1}))}catch(e){}
b.hidden=true;window.dispatchEvent(new Event('va-consenso'))});})();</script>`;

const CSS = `<style>
:root{--ink:#0B3954;--ink2:#1D5577;--sea:#3B82A0;--terra:#C8553D;--cta:#A9432E;--bg:#FBF8F2;--sand:#F6F1E7;--line:#E3DACB;--fg:#1E2A33;--muted:#4E5D66;--chip:#D5E9F2}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 'DM Sans',system-ui,-apple-system,'Segoe UI',sans-serif}
a{color:var(--ink2)}.wrap{max-width:1040px;margin:0 auto;padding-inline:max(16px,env(safe-area-inset-left,0px)) max(16px,env(safe-area-inset-right,0px))}
header.top{background:var(--ink);color:#fff}header.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-block:14px;flex-wrap:wrap}
.logo{font:400 26px 'DM Serif Display',Georgia,serif;color:#fff;text-decoration:none}.logo span{color:#E07A5F}
header nav{display:flex;gap:16px;flex-wrap:wrap}header nav a{color:#D5E9F2;text-decoration:none;font-weight:600;font-size:15px}
main{padding-block:28px 48px}.crumbs{font-size:14px;color:var(--muted);margin:0 0 8px}.crumbs a{color:var(--muted)}
h1,h2,h3{font-family:'DM Serif Display',Georgia,serif;font-weight:400;color:var(--ink);line-height:1.15;text-wrap:balance}
h1{font-size:clamp(32px,5vw,48px);margin:4px 0 12px}h2{font-size:clamp(24px,3.4vw,32px);margin:36px 0 12px}h3{font-size:22px;margin:0 0 6px}
.lead{font-size:19px;color:var(--muted);max-width:720px}.prosa{max-width:760px}
.chips{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:12px 0;list-style:none}.chips li{background:var(--chip);color:var(--ink);border-radius:999px;padding:4px 12px;font-size:14px}
.cta{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0}.btn{display:inline-block;background:var(--cta);color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:999px}
.btn.sec{background:#fff;color:var(--ink);border:1px solid var(--line)}.btn.wa{background:#1F7A4D}
.griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;margin-top:16px}
.card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px;min-width:0}.card p{margin:6px 0 0;color:var(--muted);font-size:15px}.card .meta{font-size:13px;text-transform:uppercase;letter-spacing:1px;color:var(--sea);font-weight:700}
.card a.tit{color:var(--ink);text-decoration:none}.card a.tit:hover{text-decoration:underline}
dl.dati{display:grid;grid-template-columns:max-content 1fr;gap:6px 18px;margin:12px 0}dl.dati dt{font-weight:700;color:var(--ink)}dl.dati dd{margin:0}
details{background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin:8px 0}summary{font-weight:700;cursor:pointer;color:var(--ink)}
footer.foot{background:var(--ink);color:#D5E9F2;padding-block:32px;font-size:15px}footer .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px}
footer a{color:#fff}footer h4{font:400 20px 'DM Serif Display',Georgia,serif;color:#fff;margin:0 0 8px}footer ul{list-style:none;padding:0;margin:0;display:grid;gap:4px}
.ck{position:fixed;left:16px;right:16px;bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:50;max-width:620px;margin:0 auto;background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px;box-shadow:0 10px 30px rgba(11,57,84,.2);font-size:14px}
.ck p{margin:0 0 10px}.ck-az{display:flex;gap:8px;justify-content:flex-end}.ck button{font:inherit;font-weight:700;border-radius:999px;padding:8px 16px;border:1px solid var(--line);background:#fff;color:var(--ink);cursor:pointer}.ck button.pieno{background:var(--cta);color:#fff;border-color:var(--cta)}
</style>`;

export function costruisci({ OUT, ORIGINE, dati }) {
  const U = p => (ORIGINE || '') + p;
  const c = (dati.impostazioni || []).find(i => i.id === 'contatti') || {};
  const tel = c.telefono, wa = c.whatsapp || c.telefono, orari = c.dalle && c.alle ? `tutti i giorni ${c.dalle.replace(/^0/, '').replace(/:00$/, '')}–${c.alle.replace(/^0/, '').replace(/:00$/, '')}` : '';
  const S = (dati.strutture || []).filter(s => s.pubblicata !== false).sort((a, b) => (a.ordine || 99) - (b.ordine || 99));
  const E = (dati.esperienze || []).filter(e => e.pubblicata !== false).sort((a, b) => (a.ordine || 99) - (b.ordine || 99));
  const INFO = dati.info || [];
  const G = (dati.articoli || []).filter(g => g.pubblicato !== false).sort((a, b) => (a.ordine ?? 99) - (b.ordine ?? 99));
  const urlS = s => `/strutture/${s.id}`, urlE = e => `/esperienze/${e.id}`, urlZ = k => `/zone/${k}`;
  const pagine = [];
  const OGGI = new Date(Date.now() + 3600e3).toISOString().slice(0, 10);   // data di costruzione (ora italiana, inverno)

  const ORG = { '@type': 'Organization', '@id': U('/#organizzazione'), name: SITO, url: U('/'), email: EMAIL, ...(tel ? { telephone: '+39' + cifre(tel) } : {}), logo: U('/anteprima.jpg'), parentOrganization: { '@type': 'Organization', name: 'Halanus Hotel SRLS' }, areaServed: { '@type': 'State', name: 'Abruzzo' } };
  const ld = o => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`;
  const briciole = voci => ld({ '@type': 'BreadcrumbList', itemListElement: voci.map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: U(p) })) });
  const faqLd = qs => qs.length ? ld({ '@type': 'FAQPage', mainEntity: qs.map(q => ({ '@type': 'Question', name: q.domanda, acceptedAnswer: { '@type': 'Answer', text: q.risposta } })) }) : '';
  const faqHtml = qs => qs.length ? `<h2>Domande frequenti</h2>${qs.map(q => `<details><summary>${h(q.domanda)}</summary>${paragrafi(q.risposta)}</details>`).join('')}` : '';
  const contattiHtml = msg => `<div class="cta">${tel ? `<a class="btn sec" href="tel:+39${cifre(tel)}">Chiama ${h(telFmt(tel))}</a>` : ''}${wa ? `<a class="btn wa" href="${h(waUrl(wa, msg))}" target="_blank" rel="noopener">Scrivici su WhatsApp</a>` : ''}</div>${orari ? `<p class="crumbs">Telefono e WhatsApp ${h(orari)} · ${EMAIL}</p>` : ''}`;

  const piede = `<footer class="foot"><div class="wrap cols">
<div><h4>${SITO}</h4><p>Il portale delle strutture Halanus e dei partner del territorio.</p><p>Halanus Hotel SRLS<br>${EMAIL}${tel ? `<br>Tel. <a href="tel:+39${cifre(tel)}">${h(telFmt(tel))}</a>` : ''}${wa ? ` · <a href="${h(waUrl(wa))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</p><p><a href="/#privacy">Privacy e cookie</a></p><p>${TUTTE.filter(l => l !== 'it').map(l => `<a href="${PERCORSI[l].home}" hreflang="${l}" lang="${l}">${NOMI[l]}</a>`).join(' · ')}</p><p>Gestionale: <a href="https://www.hotelmatrix.it/">Hotel Matrix</a></p>
<h4 style="margin-top:16px">Per chi viaggia</h4><ul><li><a href="/coppie">Coppie</a></li><li><a href="/famiglie">Famiglie</a></li><li><a href="/gruppi-e-aziende">Gruppi e aziende</a></li><li><a href="/idee-regalo">Buoni regalo</a></li><li><a href="/calendario">Calendario escursioni</a></li></ul></div>
<div><h4>Dove dormire</h4><ul>${S.map(s => `<li><a href="${urlS(s)}">${h(s.nome)}</a></li>`).join('')}</ul></div>
${G.length ? `<div><h4>Guide</h4><ul>${G.map(g => `<li><a href="/guide/${g.id}">${h(g.titolo.split(':')[0])}</a></li>`).join('')}<li><a href="/guide">Tutte le guide</a></li></ul></div>` : ''}
<div><h4>Esperienze</h4><ul>${E.map(e => `<li><a href="${urlE(e)}">${h(e.titolo)}</a></li>`).join('')}</ul><h4 style="margin-top:16px">Località</h4><ul><li><a href="/localita">Tutte le località</a></li>${Object.entries(ZONE).map(([k, z]) => `<li><a href="${urlZ(k)}">${h(z.nome)}</a></li>`).join('')}</ul></div>
</div></footer>`;
  const piedeLingua = l => { const T = DIZIONARIO[l], P = PERCORSI[l];
    return `<footer class="foot"><div class="wrap cols"><div><h4>${SITO}</h4><p>${h(T.piede.desc)}</p><p>Halanus Hotel SRLS<br>${EMAIL}${tel ? `<br>${h(T.piede.tel)} <a href="tel:+39${cifre(tel)}">+39 ${h(telFmt(tel))}</a>` : ''}${wa ? ` · <a href="${h(waUrl(wa))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</p><p><a href="/#privacy" hreflang="it">${h(T.piede.privacy)}</a></p><p>${TUTTE.filter(x => x !== l).map(x => `<a href="${PERCORSI[x].home}" hreflang="${x}" lang="${x}">${NOMI[x]}</a>`).join(' · ')}</p><p>${h(T.piede.gestionale)}: <a href="https://www.hotelmatrix.it/">Hotel Matrix</a></p></div>
<div><h4>${h(T.piede.esplora)}</h4><ul>${['soggiorni', 'esperienze', 'localita', 'regalo'].map(k => `<li><a href="${P[k]}">${h(T.nav[k])}</a></li>`).join('')}</ul></div>
<div><h4>${h(T.nav.soggiorni)}</h4><ul>${S.map(s => `<li><a href="${P.s(s.id)}">${h(s.nome)}</a></li>`).join('')}</ul></div></div></footer>`; };

  const pagina = ({ path, titolo, desc, corpo, schede = [], og = {}, attivo = '', css = '', lingua = 'it', alts = null }) => {
    const hreflang = alts && ORIGINE ? TUTTE.filter(l => alts[l]).map(l => `<link rel="alternate" hreflang="${l}" href="${U(alts[l])}">`).join('') + (alts.it ? `<link rel="alternate" hreflang="x-default" href="${U(alts.it)}">` : '') : '';
    const it = lingua === 'it', T = it ? null : DIZIONARIO[lingua];
    const voce = (href, t, k) => `<a href="${href}"${attivo === k ? ' aria-current="page"' : ''}>${t}</a>`;
    const html = `<!doctype html><html lang="${lingua}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${h(titolo)}</title><meta name="description" content="${h(desc)}">${ORIGINE ? `<link rel="canonical" href="${U(path)}">` : ''}${hreflang}
<meta property="og:type" content="${og.tipo || 'website'}"><meta property="og:locale" content="${it ? 'it_IT' : T.og}">${alts ? TUTTE.filter(l => l !== lingua && alts[l]).map(l => `<meta property="og:locale:alternate" content="${l === 'it' ? 'it_IT' : DIZIONARIO[l].og}">`).join('') : ''}<meta property="og:site_name" content="${SITO}"><meta property="og:title" content="${h(titolo)}"><meta property="og:description" content="${h(desc)}">${ORIGINE ? `<meta property="og:url" content="${U(path)}"><meta property="og:image" content="${og.img || U('/anteprima.jpg')}">${og.alt ? `<meta property="og:image:alt" content="${h(og.alt)}">` : ''}${og.extra || ''}<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0B3954"><link rel="alternate" type="text/plain" title="${SITO} in breve, per le intelligenze artificiali" href="/llms.txt">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700&display=swap">
${CSS}<style>${CSS_LINGUE}</style>${css}${ANALYTICS}${schede.join('')}</head><body>
<header class="top"><div class="wrap"><a class="logo" href="${it ? '/' : PERCORSI[lingua].home}">ViaggiAbruzzo<span>.it</span></a><nav aria-label="${it ? 'Menu principale' : h(T.menu)}">${it ? `${voce('/soggiorni', 'Soggiorni', 'soggiorni')}${voce('/#offerte', 'Offerte', '')}${voce('/esperienze', 'Esperienze', 'esperienze')}${voce('/localita', 'Località', 'localita')}${voce(G.length ? '/guide' : '/#guide', 'Guide', 'guide')}${voce('/#pianifica', 'Vacanza su misura', '')}` : navLingua(lingua, attivo)}</nav>${selettore(lingua, alts || {})}</div></header>
<main><div class="wrap">${corpo}</div></main>${it ? piede : piedeLingua(lingua)}${it ? BANNER + invitoLingua(alts || {}) : bannerLingua(lingua, BANNER)}</body></html>`;
    // file «percorso.html»: il server risponde a /percorso (come sui siti Halanus: try_files $uri $uri.html)
    const file = join(OUT, path + '.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
    pagine.push(path);
  };

  const cardS = s => `<article class="card"><div class="meta">${h(TIPI[s.tipo] || s.tipo)} · ${h(s.comune)}</div><h3><a class="tit" href="${urlS(s)}">${h(s.nome)}</a></h3><p>${h(s.breve)}</p></article>`;
  const cardE = e => `<article class="card"><div class="meta">${h(e.comune)}${e.durata ? ` · ${durata(e.durata)}` : ''}</div><h3><a class="tit" href="${urlE(e)}">${h(e.titolo)}</a></h3><p>${h(e.breve)}</p></article>`;
  const durata = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`;

  // ---------- strutture ----------
  for (const s of S) {
    const qs = INFO.filter(i => i.ambito === 'struttura' && i.rif === s.id && i.domanda && i.risposta && i.visibilita !== 'staff');
    const z = ZONE[s.zona];
    const camere = (s.camere || []).filter(r => r.nome);
    const pacchetti = (s.pacchetti || []).filter(p => p.titolo && p.pubblicato !== false);
    const titolo = `${s.nome} · ${TIPI[s.tipo] || 'Struttura'} ${a(s.comune)}, Abruzzo | ${SITO}`;
    const corpo = `<p class="crumbs"><a href="/">Home</a> › <a href="/soggiorni">Soggiorni</a>${z ? ` › <a href="${urlZ(s.zona)}">${h(z.nome)}</a>` : ''} › ${h(s.nome)}</p>
<h1>${h(s.nome)}</h1><p class="lead">${h(s.breve)}</p>
<div class="cta"><a class="btn" href="/#struttura=${encodeURIComponent(s.id)}">Vedi disponibilità e prezzi</a></div>
<div class="prosa">${paragrafi(s.descrizione)}</div>
${(s.servizi || []).length ? `<h2>Servizi</h2><ul class="chips">${s.servizi.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : ''}
${camere.length ? `<h2>${s.tipo === 'appartamento' ? 'Appartamenti' : 'Camere'}</h2><div class="griglia">${camere.map(r => `<article class="card"><h3>${h(r.nome)}</h3>${r.ospiti ? `<div class="meta">Fino a ${r.ospiti} ${r.ospiti === 1 ? 'ospite' : 'ospiti'}${r.mq ? ` · ${r.mq} m²` : ''}</div>` : ''}<p>${h(r.descrizione)}</p></article>`).join('')}</div>` : ''}
${pacchetti.length ? `<h2>Pacchetti e offerte</h2><div class="griglia">${pacchetti.slice(0, 12).map(p => `<article class="card"><h3>${h(p.titolo)}</h3><p>${h(corto(p.descrizione || p.breve || '', 200))}</p></article>`).join('')}</div>` : ''}
<h2>Informazioni utili</h2><dl class="dati"><dt>Indirizzo</dt><dd>${h(s.indirizzo || s.comune)}</dd>${s.checkIn ? `<dt>Check-in</dt><dd>dalle ${h(s.checkIn)}</dd>` : ''}${s.checkOut ? `<dt>Check-out</dt><dd>entro le ${h(s.checkOut)}</dd>` : ''}${s.animali ? `<dt>Animali</dt><dd>${h(s.animali)}</dd>` : ''}</dl>
${faqHtml(qs)}
<h2>Prenota o chiedi informazioni</h2><p>Prenoti direttamente con chi gestisce la struttura. Scegli le date nel portale o scrivici.</p>
<div class="cta"><a class="btn" href="/#struttura=${encodeURIComponent(s.id)}">Vedi disponibilità e prezzi</a></div>${contattiHtml(`Buongiorno, vorrei informazioni su ${s.nome}.`)}
${(() => { const vicine = E.filter(e => e.zona === s.zona).slice(0, 3); return vicine.length ? `<h2>Esperienze in zona</h2><div class="griglia">${vicine.map(cardE).join('')}</div>` : ''; })()}`;
    const lodging = { '@type': SCHEMA_TIPO[s.tipo] || 'LodgingBusiness', '@id': U(urlS(s) + '#struttura'), name: s.nome, url: U(urlS(s)), description: testo1(s.descrizione || s.breve),
      address: { '@type': 'PostalAddress', streetAddress: (s.indirizzo || '').split(',')[0], addressLocality: s.comune, addressRegion: 'Abruzzo', addressCountry: 'IT' },
      ...(s.checkIn ? { checkinTime: s.checkIn } : {}), ...(s.checkOut ? { checkoutTime: s.checkOut } : {}),
      amenityFeature: (s.servizi || []).map(n => ({ '@type': 'LocationFeatureSpecification', name: n, value: true })),
      ...(tel ? { telephone: '+39' + cifre(tel) } : {}), image: U('/anteprima.jpg') };
    pagina({ path: urlS(s), alts: alternati('s', s.id), titolo, desc: corto(`${s.nome}, ${(TIPI[s.tipo] || '').toLowerCase()} ${a(s.comune)}: ${s.breve}.`), corpo,
      schede: [ld(lodging), briciole([['Home', '/'], ['Soggiorni', '/soggiorni'], [s.nome, urlS(s)]]), faqLd(qs)] });
  }

  // ---------- esperienze ----------
  const spunti = costruisciSpunti({ U, ld, briciole, pagina, ORG, S, E, G, INFO, tel, wa, orari, cifre, telFmt, waUrl, EMAIL, cardS, cardE, urlE, OGGI });
  for (const e of E) {
    const B = spunti.blocchiEsperienza(e);
    const qs = INFO.filter(i => i.ambito === 'esperienza' && i.rif === e.id && i.domanda && i.risposta && i.visibilita !== 'staff');
    const z = ZONE[e.zona];
    const corpo = `<p class="crumbs"><a href="/">Home</a> › <a href="/esperienze">Esperienze</a>${z ? ` › <a href="${urlZ(e.zona)}">${h(z.nome)}</a>` : ''} › ${h(e.titolo)}</p>
<h1>${h(e.titolo)}</h1><p class="lead">${h(e.breve)}</p>${B.prezzo}
<div class="cta"><a class="btn" href="/#esperienza=${encodeURIComponent(e.id)}">Vedi date e prenota</a></div>
<div class="prosa">${paragrafi(e.descrizione)}</div>
<h2>In breve</h2><dl class="dati"><dt>Dove</dt><dd>${h(e.comune)}${e.ritrovo ? ` · ritrovo: ${h(e.ritrovo)}` : ''}</dd>${e.durata ? `<dt>Durata</dt><dd>${durata(e.durata)}</dd>` : ''}${e.eta ? `<dt>Età</dt><dd>${h(e.eta)}</dd>` : ''}${e.partner ? `<dt>Organizza</dt><dd>${h(e.partner)}</dd>` : ''}${Array.isArray(e.include) && e.include.length ? `<dt>Comprende</dt><dd>${h(e.include.join(', '))}</dd>` : (e.include ? `<dt>Comprende</dt><dd>${h(e.include)}</dd>` : '')}</dl>
${B.sotto}
${faqHtml(qs)}
<h2>Prenota o chiedi informazioni</h2><div class="cta"><a class="btn" href="/#esperienza=${encodeURIComponent(e.id)}">Vedi date e prenota</a></div>${contattiHtml(`Buongiorno, vorrei informazioni su: ${e.titolo}.`)}
${(() => { const vicine = S.filter(s => s.zona === e.zona).slice(0, 3); return vicine.length ? `<h2>Dove dormire</h2><div class="griglia">${vicine.map(cardS).join('')}</div>` : ''; })()}`;
    const trip = { '@type': 'TouristTrip', '@id': U(urlE(e) + '#esperienza'), name: e.titolo, url: U(urlE(e)), description: testo1(e.descrizione || e.breve), touristType: e.categoria || undefined,
      ...(e.partner ? { provider: { '@type': 'Organization', name: e.partner } } : {}), itinerary: { '@type': 'Place', name: e.comune, address: { '@type': 'PostalAddress', addressLocality: e.comune, addressRegion: 'Abruzzo', addressCountry: 'IT' } }, ...B.offerta };
    pagina({ path: urlE(e), alts: alternati('e', e.id), titolo: `${e.titolo} · ${e.comune}, Abruzzo | ${SITO}`, desc: corto(`${e.titolo} ${a(e.comune)}: ${e.breve}.`), corpo, css: CSS_SPUNTI,
      schede: [ld(trip), briciole([['Home', '/'], ['Esperienze', '/esperienze'], [e.titolo, urlE(e)]]), faqLd(qs)] });
  }

  // ---------- elenchi e zone ----------
  pagina({ path: '/soggiorni', titolo: `Dove dormire in Abruzzo: hotel, appartamenti e camere | ${SITO}`,
    desc: corto(`${S.length} strutture in Abruzzo da prenotare direttamente: hotel, appartamenti e affittacamere al mare, in collina e vicino a Pescara.`),
    alts: alternati('soggiorni'),
    corpo: `<p class="crumbs"><a href="/">Home</a> › Soggiorni</p><h1>Dove dormire in Abruzzo</h1><p class="lead">${S.length} strutture tra mare, colline e borghi, da prenotare direttamente con chi le gestisce.</p><div class="cta"><a class="btn" href="/#cerca">Cerca per date</a></div>
${Object.entries(ZONE).map(([k, z]) => { const l = S.filter(s => s.zona === k); return l.length ? `<h2><a href="${urlZ(k)}" style="color:inherit">${h(z.nome)}</a></h2><div class="griglia">${l.map(cardS).join('')}</div>` : ''; }).join('')}`,
    schede: [ld({ '@type': 'ItemList', name: 'Strutture', itemListElement: S.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: U(urlS(s)), name: s.nome })) }), briciole([['Home', '/'], ['Soggiorni', '/soggiorni']])] });

  pagina({ path: '/esperienze', titolo: `Escursioni in Abruzzo: e-bike, canoa, ciaspolate e trekking | ${SITO}`,
    desc: corto('Escursioni, e-bike, canoa, ciaspolate, cavallo, spa e spiaggia in Abruzzo: esperienze con guide e partner del territorio, da prenotare online.'),
    alts: alternati('esperienze'),
    corpo: `<p class="crumbs"><a href="/">Home</a> › Esperienze</p><h1>Escursioni ed esperienze in Abruzzo</h1><p class="lead">Dalla Majella al Gran Sasso fino alla Costa dei Trabocchi: escursioni con guide e partner del territorio, da prenotare online o su WhatsApp.</p>
<div class="cta"><a class="btn" href="/calendario">Calendario delle prossime uscite</a><a class="btn sec" href="/localita">Scegli la località</a><a class="btn sec" href="/idee-regalo">Buoni regalo</a></div>
<p class="crumbs">Per chi viaggia: <a href="/coppie">coppie</a> · <a href="/famiglie">famiglie</a> · <a href="/gruppi-e-aziende">gruppi e aziende</a></p>
${Object.entries(ZONE).map(([k, z]) => { const l = E.filter(e => e.zona === k); return l.length ? `<h2><a href="${urlZ(k)}" style="color:inherit">${h(z.nome)}</a></h2><div class="griglia">${l.map(cardE).join('')}</div>` : ''; }).join('')}`,
    schede: [ld({ '@type': 'ItemList', name: 'Esperienze', itemListElement: E.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: U(urlE(e)), name: e.titolo })) }), briciole([['Home', '/'], ['Esperienze', '/esperienze']])] });

  for (const [k, z] of Object.entries(ZONE)) {
    const ls = S.filter(s => s.zona === k), le = E.filter(e => e.zona === k);
    pagina({ path: urlZ(k), titolo: `${z.titolo}: dove dormire e cosa fare | ${SITO}`, desc: corto(`${z.titolo}. ${z.testo}`),
      corpo: `<p class="crumbs"><a href="/">Home</a> › ${h(z.nome)}</p><h1>${h(z.titolo)}</h1><p class="lead">${h(z.testo)}</p>
${ls.length ? `<h2>Dove dormire</h2><div class="griglia">${ls.map(cardS).join('')}</div>` : ''}${le.length ? `<h2>Cosa fare</h2><div class="griglia">${le.map(cardE).join('')}</div>` : ''}${contattiHtml('Buongiorno, vorrei organizzare una vacanza in Abruzzo.')}`,
      schede: [briciole([['Home', '/'], [z.nome, urlZ(k)]])] });
  }

  // ---------- guide ----------
  const guide = costruisciGuide(G, { U, ld, briciole, pagina, ZONE, ORG, S, E, tel, wa, orari, cifre, telFmt, waUrl, EMAIL });
  if (guide.llmsFull) writeFileSync(join(OUT, 'llms-full.txt'), guide.llmsFull);

  const lingue = costruisciLingue({ U, ld, briciole, pagina, S, E, G, tel, wa, orari, cifre, telFmt, waUrl, EMAIL, OGGI, SITO });

  // ---------- home: dati strutturati e link leggibili senza JavaScript ----------
  const homeLd = ld({ '@graph': [ORG, { '@type': 'WebSite', '@id': U('/#sito'), name: SITO, url: U('/'), inLanguage: 'it-IT', publisher: { '@id': U('/#organizzazione') } }] });
  const portaleQ = INFO.filter(i => i.ambito === 'portale' && i.domanda && i.risposta);
  const homeLink = `<nav class="seo-indice" aria-label="Tutte le strutture ed esperienze" style="background:#0B3954;color:#D5E9F2;font-size:14px"><div class="wrap" style="padding-block:20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px">
<div><strong style="color:#fff">Esperienze</strong><br>${E.map(e => `<a href="${urlE(e)}" style="color:#fff">${h(e.titolo)}</a>`).join(' · ')}</div>
<div><strong style="color:#fff">Dove dormire</strong><br>${S.map(s => `<a href="${urlS(s)}" style="color:#fff">${h(s.nome)}</a>`).join(' · ')}<br><a href="/soggiorni" style="color:#fff">Tutti i soggiorni</a></div>
${G.length ? `<div><strong style="color:#fff">Guide</strong><br>${G.map(g => `<a href="/guide/${g.id}" style="color:#fff">${h(g.titolo.split(':')[0])}</a>`).join(' · ')}<br><a href="/guide" style="color:#fff">Tutte le guide</a></div>` : ''}
<div><strong style="color:#fff">Zone e località</strong><br>${Object.entries(ZONE).map(([k, z]) => `<a href="${urlZ(k)}" style="color:#fff">${h(z.nome)}</a>`).join(' · ')} · <a href="/localita" style="color:#fff">Tutte le località</a><br><strong style="color:#fff">Per chi viaggia</strong><br><a href="/coppie" style="color:#fff">Coppie</a> · <a href="/famiglie" style="color:#fff">Famiglie</a> · <a href="/gruppi-e-aziende" style="color:#fff">Gruppi e aziende</a> · <a href="/idee-regalo" style="color:#fff">Buoni regalo</a> · <a href="/calendario" style="color:#fff">Calendario</a> · <a href="/en" style="color:#fff">English</a></div></div></nav>`;

  // ---------- llms.txt ----------
  const llms = `# ${SITO}

> Escursioni e turismo in Abruzzo: ${E.length} esperienze ed escursioni con guide e partner del territorio (e-bike, canoa, ciaspolate, cavallo, trekking tra Majella, Gran Sasso e Costa dei Trabocchi) e ${S.length} strutture dove dormire (hotel, appartamenti e affittacamere), da prenotare direttamente. Gestito da Halanus Hotel SRLS.

Contatti: ${tel && cifre(tel) === cifre(wa) ? `telefono e WhatsApp +39 ${telFmt(tel)}` : `${tel ? `telefono +39 ${telFmt(tel)}` : ''}${wa ? `, WhatsApp +39 ${telFmt(wa)}` : ''}`}${orari ? ` (${orari})` : ''}, email ${EMAIL}.

## Esperienze
${E.map(e => `- [${e.titolo}](${U(urlE(e))}): ${e.comune}${e.partner ? `, con ${e.partner}` : ''}. ${testo1(e.breve)}`).join('\n')}

## Strutture
${S.map(s => `- [${s.nome}](${U(urlS(s))}): ${TIPI[s.tipo] || s.tipo} ${a(s.comune)}. ${testo1(s.breve)}`).join('\n')}

${guide.llmsSezione}${guide.llmsFull ? `\nTesto completo delle guide: ${U('/llms-full.txt')}\n` : ''}
${spunti.llms}${lingue.llms}
## Zone
${Object.entries(ZONE).map(([k, z]) => `- [${z.titolo}](${U(urlZ(k))}): ${z.testo}`).join('\n')}
${portaleQ.length ? `\n## Domande frequenti\n${portaleQ.map(q => `- ${q.domanda} ${testo1(q.risposta)}`).join('\n')}\n` : ''}`;
  writeFileSync(join(OUT, 'llms.txt'), llms);

  return { pagine, homeLd, homeLink };
}

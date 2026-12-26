// Guide di viaggio (dati/guide.json): pagine /guide e /guide/<id>, leggibili senza JavaScript,
// con dati strutturati Article, BreadcrumbList e FAQPage, blocco «In breve» per le IA e llms-full.txt.
// Le foto stanno in sito/guide/img/<id>-{800,1600}.{webp,jpg} e <id>-social.jpg (1200×630).

import { altGuida, altIndiceGuide } from './lingue.mjs';

const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
export const dataIT = s => { const [y, m, d] = String(s).split('-').map(Number); return y && m && d ? `${d} ${MESI[m - 1]} ${y}` : String(s || ''); };
const breve = t => String(t || '').split(':')[0];
export const slug = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const TIPI_LUOGO = new Set(['Park', 'Museum', 'Beach', 'Church', 'Winery', 'SkiResort', 'TouristAttraction', 'LandmarksOrHistoricalBuildings', 'Place']);

// ---------- markdown minimo: titoli ##/###, paragrafi, elenchi, grassetto, corsivo, link ----------
function inline(t) {
  let s = h(t);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, txt, url) => /^https?:\/\//.test(url) ? `<a href="${url}" target="_blank" rel="noopener">${txt}</a>` : `<a href="${url}">${txt}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  return s;
}
export function md(testo) {
  const righe = String(testo || '').replace(/\r/g, '').split('\n'), out = [], toc = [], usati = new Set();
  let par = [], lista = null;
  const chiudiPar = () => { if (par.length) { out.push(`<p>${par.map(inline).join('<br>')}</p>`); par = []; } };
  const chiudiLista = () => { if (lista) { out.push(`<${lista.tipo}>${lista.voci.map(v => `<li>${inline(v)}</li>`).join('')}</${lista.tipo}>`); lista = null; } };
  for (const r0 of righe) {
    const r = r0.replace(/\s+$/, ''), hard = / {2,}$/.test(r0);
    const t = r.match(/^(#{2,3})\s+(.*)$/), ul = r.match(/^\s*[-*]\s+(.*)$/), ol = r.match(/^\s*\d+\.\s+(.*)$/);
    if (t) {
      chiudiPar(); chiudiLista();
      const testoT = t[2].replace(/\*\*/g, ''); let id = slug(testoT), b = id, n = 2; while (usati.has(id)) id = `${b}-${n++}`; usati.add(id);
      if (t[1] === '##') toc.push([id, testoT]);
      out.push(`<h${t[1].length} id="${id}">${inline(t[2])}</h${t[1].length}>`);
    } else if (ul || ol) {
      chiudiPar(); const tipo = ul ? 'ul' : 'ol';
      if (lista && lista.tipo !== tipo) chiudiLista();
      if (!lista) lista = { tipo, voci: [] };
      lista.voci.push((ul || ol)[1]);
    } else if (!r.trim()) { chiudiPar(); chiudiLista(); }
    else { chiudiLista(); par.push(r.trim()); if (!hard) { /* riga normale: stessa paragrafo */ } }
  }
  chiudiPar(); chiudiLista();
  return { html: out.join('\n'), toc };
}

export const CSS_GUIDE = `<style>
header nav a[aria-current]{color:#fff;text-decoration:underline;text-underline-offset:4px}
.metaart{font-size:14px;color:var(--muted);margin:0 0 18px}.metaart a{color:var(--muted)}
figure.hero{margin:0 0 24px}figure.hero img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:16px;background:var(--sand)}
figure.hero figcaption{font-size:13px;color:var(--muted);margin-top:6px}figure.hero figcaption a{color:var(--muted)}
.inbreve{background:var(--sand);border:1px solid var(--line);border-left:4px solid var(--terra);border-radius:12px;padding:16px 20px;margin:0 0 24px;max-width:760px}
.inbreve h2{font-size:22px;margin:0 0 8px}.inbreve ul{margin:0;padding-left:20px}.inbreve li{margin:4px 0}
nav.indice{max-width:760px;margin:0 0 8px;font-size:15px}nav.indice ol{margin:6px 0 0;padding-left:20px;columns:2 260px}nav.indice b{color:var(--ink)}
.prosa h2{scroll-margin-top:16px}.prosa h3{margin-top:24px}.prosa li{margin:4px 0}
.box-cta{background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px;margin:36px 0 0;max-width:760px}.box-cta h2{margin-top:0;font-size:26px}.box-cta p{margin:0 0 4px;color:var(--muted)}
ol.fonti{font-size:14px;color:var(--muted);max-width:760px;padding-left:20px}ol.fonti a{color:var(--ink2);word-break:break-word}
.card.foto{padding:0;overflow:hidden;display:flex;flex-direction:column}.card.foto img{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;background:var(--sand)}.card.foto .in{padding:16px 18px 18px}
.filtri{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 0;padding:0;list-style:none}.filtri a{display:inline-block;background:#fff;border:1px solid var(--line);border-radius:999px;padding:6px 14px;text-decoration:none;color:var(--ink);font-weight:600;font-size:14px}
@media (max-width:600px){h2{margin-top:28px}.lead{font-size:17px}}
</style>`;

export const picture = (g, eager = false, sizes = '(max-width:1040px) 100vw, 1008px') => {
  const s = g.id, lazy = eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<picture><source type="image/webp" srcset="/guide/img/${s}-800.webp 800w, /guide/img/${s}-1600.webp 1600w" sizes="${sizes}"><img src="/guide/img/${s}-1600.jpg" srcset="/guide/img/${s}-800.jpg 800w, /guide/img/${s}-1600.jpg 1600w" sizes="${sizes}" width="${g.fotoW || 1600}" height="${g.fotoH || 1067}" alt="${h(g.fotoAlt)}" ${lazy}></picture>`;
};

// Costruisce le pagine. «ctx» viene da seo.mjs: { U, ld, briciole, faqLd, pagina, ZONE, ORG, S, E, tel, wa, orari, cifre, telFmt, waUrl, EMAIL }
export function costruisciGuide(G, ctx) {
  const { U, ld, briciole, pagina, ZONE, ORG, S, E, tel, wa, orari, cifre, telFmt, waUrl, EMAIL } = ctx;
  if (!G.length) return { llmsSezione: '', llmsFull: '' };
  const zonaNome = k => (ZONE[k] || {}).nome || k;
  const ABRUZZO = { '@type': 'AdministrativeArea', name: 'Abruzzo', sameAs: 'https://it.wikipedia.org/wiki/Abruzzo' };
  const cardG = g => `<article class="card foto">${picture(g, false, '(max-width:600px) 100vw, 330px')}<div class="in"><div class="meta">${h(g.categoria)} · ${h(zonaNome(g.zona))}</div><h3><a class="tit" href="/guide/${g.id}">${h(g.titolo)}</a></h3><p>${h(g.descrizione)}</p></div></article>`;
  const contatti = msg => `<div class="cta"><a class="btn" href="/#pianifica">Chiedi una vacanza su misura</a>${wa ? `<a class="btn wa" href="${h(waUrl(wa, msg))}" target="_blank" rel="noopener">Scrivici su WhatsApp</a>` : ''}${tel ? `<a class="btn sec" href="tel:+39${cifre(tel)}">Chiama ${h(telFmt(tel))}</a>` : ''}</div>`;

  for (const g of G) {
    const path = `/guide/${g.id}`, { html: corpo, toc } = md(g.corpo), fc = g.fotoCredito || {};
    const col = g.collegati || {};
    const cards = [
      ...(col.esperienze || []).map(id => E.find(e => e.id === id)).filter(Boolean).map(e => `<article class="card"><div class="meta">Esperienza · ${h(e.comune)}</div><h3><a class="tit" href="/esperienze/${e.id}">${h(e.titolo)}</a></h3><p>${h(e.breve)}</p></article>`),
      ...(col.strutture || []).map(id => S.find(s => s.id === id)).filter(Boolean).map(s => `<article class="card"><div class="meta">Dove dormire · ${h(s.comune)}</div><h3><a class="tit" href="/strutture/${s.id}">${h(s.nome)}</a></h3><p>${h(s.breve)}</p></article>`),
    ];
    const altre = [...G.filter(x => x.id !== g.id && x.zona === g.zona), ...G.filter(x => x.id !== g.id && x.zona !== g.zona)].slice(0, 3);
    const html = `<p class="crumbs"><a href="/">Home</a> › <a href="/guide">Guide</a> › ${h(breve(g.titolo))}</p>
<article>
<h1>${h(g.titolo)}</h1>
<p class="lead">${h(g.sottotitolo)}</p>
<p class="metaart">${h(g.categoria)} · <a href="/zone/${h(g.zona)}">${h(zonaNome(g.zona))}</a> · Aggiornata il <time datetime="${h(g.aggiornato)}">${dataIT(g.aggiornato)}</time> · ${g.tempoLettura || 6} min di lettura · ${h(g.autore)}</p>
<figure class="hero">${picture(g, true)}<figcaption>${h(g.fotoAlt)}${fc.autore ? `. Foto: <a href="${h(fc.pagina)}" target="_blank" rel="noopener nofollow">${h(fc.autore)}</a> (${h(fc.licenza)})` : ''}</figcaption></figure>
<section class="inbreve" aria-labelledby="in-breve"><h2 id="in-breve">In breve</h2><ul>${(g.inBreve || []).map(x => `<li>${h(x)}</li>`).join('')}</ul></section>
<nav class="indice" aria-label="Indice della guida"><b>In questa guida</b><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${h(t)}</a></li>`).join('')}<li><a href="#domande-frequenti">Domande frequenti</a></li><li><a href="#fonti">Fonti</a></li></ol></nav>
<div class="prosa">
${corpo}
</div>
<section class="box-cta"><h2>Vuoi organizzare il viaggio?</h2><p>Ti aiutiamo a scegliere dove dormire e a prenotare le esperienze di questa guida.${orari ? ` Telefono e WhatsApp ${h(orari)}.` : ''}</p>${contatti(`Ciao, ho letto la guida «${breve(g.titolo)}» e vorrei informazioni`)}</section>
${cards.length ? `<h2>Da prenotare con questa guida</h2><div class="griglia">${cards.join('')}</div>` : ''}
<h2 id="domande-frequenti">Domande frequenti</h2>
<div class="prosa">${(g.faq || []).map(f => `<details><summary>${h(f.d)}</summary><p>${h(f.r)}</p></details>`).join('')}</div>
<h2 id="fonti">Fonti</h2>
<p class="prosa" style="color:var(--muted);font-size:15px">Informazioni verificate su queste fonti il ${dataIT(g.aggiornato)}. Orari, prezzi e aperture cambiano: controllali sempre prima di partire.</p>
<ol class="fonti">${(g.fonti || []).map(f => `<li><a href="${h(f.url)}" target="_blank" rel="noopener">${h(f.titolo)}</a></li>`).join('')}</ol>
</article>
<h2>Altre guide</h2>
<div class="griglia">${altre.map(cardG).join('')}</div>`;
    const articolo = { '@type': 'Article', '@id': U(path + '#articolo'), headline: g.titolo, alternativeHeadline: g.sottotitolo, description: g.descrizione,
      image: [U(`/guide/img/${g.id}-1600.jpg`), U(`/guide/img/${g.id}-social.jpg`)], datePublished: g.aggiornato, dateModified: g.aggiornato, inLanguage: 'it-IT',
      author: { '@type': 'Organization', name: g.autore || 'Redazione ViaggiAbruzzo', url: U('/guide') }, publisher: ORG, mainEntityOfPage: { '@type': 'WebPage', '@id': U(path) },
      articleSection: g.categoria, keywords: (g.parole || []).join(', '), wordCount: (g.corpo.match(/[\p{L}\p{N}]+/gu) || []).length, timeRequired: `PT${g.tempoLettura || 6}M`,
      spatialCoverage: ABRUZZO, about: (g.luoghi || []).map(l => ({ '@type': TIPI_LUOGO.has(l.tipo) ? l.tipo : 'Place', name: l.nome, containedInPlace: ABRUZZO })),
      citation: (g.fonti || []).map(f => f.url), isAccessibleForFree: true,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.lead', '.inbreve'] } };
    pagina({ path, alts: altGuida(g.id), titolo: `${g.titolo} | ViaggiAbruzzo.it`, desc: g.descrizione, corpo: html, attivo: 'guide', css: CSS_GUIDE,
      og: { tipo: 'article', img: U(`/guide/img/${g.id}-social.jpg`), alt: g.fotoAlt, extra: `<meta property="article:published_time" content="${h(g.aggiornato)}"><meta property="article:modified_time" content="${h(g.aggiornato)}"><meta property="article:section" content="${h(g.categoria)}">` },
      schede: [ld(articolo), briciole([['Home', '/'], ['Guide', '/guide'], [breve(g.titolo), path]]),
        ld({ '@type': 'FAQPage', mainEntity: (g.faq || []).map(f => ({ '@type': 'Question', name: f.d, acceptedAnswer: { '@type': 'Answer', text: f.r } })) })] });
  }

  // ---------- elenco /guide ----------
  const faqIdx = [
    ['Cosa vedere in Abruzzo in pochi giorni?', 'Per un primo viaggio conviene unire una giornata in montagna (Majella o Gran Sasso, con Rocca Calascio e Campo Imperatore), una sulla Costa dei Trabocchi e una tra i borghi e le cantine delle colline pescaresi. Le distanze sono brevi: dalle colline di Alanno si arriva al mare in circa 20 minuti e alla Majella in meno di un\'ora.'],
    ['Qual è il periodo migliore per visitare l\'Abruzzo?', 'Da giugno a settembre per mare, canoa ed escursioni in quota; ottobre per lo zafferano di Navelli, la vendemmia e i colori dei boschi; da dicembre a marzo per sci e ciaspolate su Majella e Gran Sasso.'],
    ['Le informazioni delle guide sono aggiornate?', 'Ogni guida riporta la data di aggiornamento e l\'elenco delle fonti consultate. Orari, prezzi e aperture cambiano spesso: prima di partire verificali sui siti ufficiali o chiedi a noi.'],
  ];
  const gruppi = ['montagna', 'mare', 'colline'].map(z => { const l = G.filter(g => g.zona === z); return l.length ? `<h2 id="${z}">${h(zonaNome(z))}</h2><div class="griglia">${l.map(cardG).join('')}</div>` : ''; }).join('');
  pagina({ path: '/guide', alts: altIndiceGuide(), titolo: 'Guide di viaggio sull\'Abruzzo: escursioni, borghi e mare | ViaggiAbruzzo.it', attivo: 'guide', css: CSS_GUIDE,
    desc: 'Guide pratiche sull\'Abruzzo con fonti verificate: Majella, Gran Sasso, Trabocchi in bici, canoa sul Tirino, borghi, cosa mangiare e Abruzzo con bambini.',
    og: { tipo: 'website', img: U(`/guide/img/${G[0].id}-social.jpg`), alt: G[0].fotoAlt },
    corpo: `<p class="crumbs"><a href="/">Home</a> › Guide</p>
<h1>Guide di viaggio sull'Abruzzo</h1>
<p class="lead">${G.length} guide scritte dalla nostra redazione e verificate sulle fonti ufficiali: escursioni, borghi, mare, sapori e consigli per organizzare il viaggio tra Majella, Gran Sasso e Costa dei Trabocchi.</p>
<ul class="filtri"><li><a href="#montagna">Montagna</a></li><li><a href="#mare">Mare</a></li><li><a href="#colline">Colline e borghi</a></li></ul>
${gruppi}
<h2>Domande frequenti</h2><div class="prosa">${faqIdx.map(([d, r]) => `<details><summary>${h(d)}</summary><p>${h(r)}</p></details>`).join('')}</div>
<section class="box-cta"><h2>Preferisci un itinerario su misura?</h2><p>Raccontaci date e interessi: ti proponiamo dove dormire, cosa vedere e le esperienze da prenotare.</p>${contatti('Ciao, vorrei organizzare una vacanza in Abruzzo')}</section>`,
    schede: [ld({ '@type': 'CollectionPage', '@id': U('/guide#pagina'), name: 'Guide di viaggio sull\'Abruzzo', url: U('/guide'), inLanguage: 'it-IT', publisher: ORG, about: ABRUZZO,
      mainEntity: { '@type': 'ItemList', numberOfItems: G.length, itemListElement: G.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: U('/guide/' + g.id), name: g.titolo })) } }),
      briciole([['Home', '/'], ['Guide', '/guide']]),
      ld({ '@type': 'FAQPage', mainEntity: faqIdx.map(([d, r]) => ({ '@type': 'Question', name: d, acceptedAnswer: { '@type': 'Answer', text: r } })) })] });

  // ---------- testi per le IA ----------
  const llmsSezione = `\n## Guide di viaggio\n${G.map(g => `- [${g.titolo}](${U('/guide/' + g.id)}): ${g.descrizione}`).join('\n')}\n`;
  const llmsFull = [`# ViaggiAbruzzo.it — guide di viaggio complete`, '',
    `> Testo integrale delle guide di ViaggiAbruzzo.it sull'Abruzzo, con fonti. Redazione ViaggiAbruzzo (Halanus Hotel SRLS). Contatti: ${tel ? `telefono e WhatsApp +39 ${telFmt(tel)}` : ''}${orari ? `, ${orari}` : ''}; email ${EMAIL}.`, '',
    ...G.flatMap(g => [`# ${g.titolo}`, '', `URL: ${U('/guide/' + g.id)}`, `Aggiornata: ${g.aggiornato}`, '', `> ${g.sottotitolo}`, '', '## In breve', ...(g.inBreve || []).map(x => `- ${x}`), '',
      String(g.corpo).replace(/\]\(\//g, `](${U('/')}`), '', '## Domande frequenti', ...(g.faq || []).map(f => `**${f.d}** ${f.r}`), '', '## Fonti', ...(g.fonti || []).map(f => `- [${f.titolo}](${f.url})`), '', '---', ''])].join('\n');
  return { llmsSezione, llmsFull };
}

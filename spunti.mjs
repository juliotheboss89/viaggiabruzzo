// Idee prese dai migliori siti di escursioni abruzzesi, adattate a ViaggiAbruzzo (vetrina + centro prenotazioni):
// - calendario «Prossime date» costruito dai turni delle esperienze (/calendario)
// - pagine per località (/localita e /localita/<id>): guide, esperienze, dove dormire e domande frequenti in un'unica pagina
// - idee regalo (/idee-regalo): i buoni regalo in vendita su Hotel Matrix (vetrina pubblica + pagina /buoni con pagamento online)
// - blocchi per la scheda esperienza: prezzo «da», prossime date, guide da leggere, buono a sapersi, perché prenotare con noi

const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const iso = d => d.toISOString().slice(0, 10);
const piu = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const dow = s => new Date(s + 'T12:00:00Z').getUTCDay();
const mese = s => Number(s.slice(5, 7));
export const giornoIT = s => { const d = new Date(s + 'T12:00:00Z'); return `${GIORNI[d.getUTCDay()]} ${d.getUTCDate()} ${MESI[d.getUTCMonth()]}`; };
const maiusc = s => s.charAt(0).toUpperCase() + s.slice(1);

// stessa regola del portale (VA.espandiTurni): date precise oppure giorni della settimana (0 = domenica) e mesi
export function prossimeDate(e, da, giorni = 60) {
  const out = new Map();
  for (let d = da, i = 0; i < giorni; d = piu(d, 1), i++) {
    for (const r of e.turni || []) {
      const ok = r.date && r.date.length ? r.date.includes(d) : (r.giorni || []).includes(dow(d)) && (!r.mesi || !r.mesi.length || r.mesi.includes(mese(d)));
      if (ok) { const l = out.get(d) || []; for (const o of r.orari || []) if (!l.includes(o)) l.push(o); out.set(d, l.sort()); }
    }
  }
  return [...out.entries()].map(([data, orari]) => ({ data, orari }));
}
const prezzoDa = e => e.prezzo > 0 ? `da ${e.prezzo} €${e.prezzoBambini > 0 ? ` · bambini ${e.prezzoBambini} €` : ''}` : '';

// ---------- località ----------
export const LOCALITA = [
  { id: 'gran-sasso-campo-imperatore', nome: 'Gran Sasso, Campo Imperatore e Rocca Calascio', breve: 'Gran Sasso e Rocca Calascio',
    lead: 'L\'altopiano più vasto dell\'Appennino, la vetta del Corno Grande e i borghi della Baronia: Rocca Calascio, Santo Stefano di Sessanio e la piana dello zafferano di Navelli.',
    guide: ['campo-imperatore-gran-sasso', 'rocca-calascio-e-borghi', 'abruzzo-in-inverno-neve'], esperienze: ['rocca-calascio-notturna', 'zafferano-navelli', 'ciaspolata-prati-di-tivo', 'ciaspolata-voltigno'], strutture: ['hotel-halanus', 'agriexperience'], vicine: ['valle-del-tirino', 'majella'] },
  { id: 'majella', nome: 'Majella: gole, eremi e sentieri', breve: 'Majella',
    lead: 'Il Parco Nazionale della Majella, Geoparco UNESCO: le gole di Fara San Martino, la Valle dell\'Orfento, gli eremi di Celestino V, il Blockhaus e il Monte Amaro.',
    guide: ['escursioni-majella', 'abruzzo-in-inverno-neve', 'abruzzo-con-bambini'], esperienze: ['gole-fara-san-martino', 'ebike-valle-giumentina', 'cavallo-valle-orta', 'ciaspolata-majella-spa'], strutture: ['hotel-halanus', 'agriexperience'], vicine: ['colline-pescaresi', 'valle-del-tirino'] },
  { id: 'valle-del-tirino', nome: 'Valle del Tirino e Capestrano', breve: 'Valle del Tirino',
    lead: 'Il fiume dalle acque trasparenti tra Capestrano e Bussi sul Tirino: canoa per tutta la famiglia, il castello Piccolomini e il lago di Capodacqua.',
    guide: ['canoa-fiume-tirino', 'abruzzo-con-bambini'], esperienze: ['canoa-tirino', 'zafferano-navelli'], strutture: ['hotel-halanus', 'agriexperience'], vicine: ['gran-sasso-campo-imperatore', 'colline-pescaresi'] },
  { id: 'parco-abruzzo-sulmona-scanno', nome: 'Parco d\'Abruzzo, Sulmona e Scanno', breve: 'Parco d\'Abruzzo e Scanno',
    lead: 'Orsi, lupi e camosci nel Parco Nazionale d\'Abruzzo, Lazio e Molise, le Gole del Sagittario, il lago di Scanno a forma di cuore e Sulmona, la città dei confetti.',
    guide: ['parco-nazionale-abruzzo-orso-lupo', 'sulmona-scanno-borghi'], esperienze: ['giorno-da-pastore'], strutture: ['hotel-halanus', 'agriexperience'], vicine: ['majella', 'gran-sasso-campo-imperatore'] },
  { id: 'costa-dei-trabocchi', nome: 'Costa dei Trabocchi', breve: 'Costa dei Trabocchi',
    lead: 'Da Ortona a Vasto: la Via Verde in bici sull\'ex ferrovia, i trabocchi, le calette di Punta Aderci e il brodetto alla vastese.',
    guide: ['costa-dei-trabocchi-in-bici', 'cosa-mangiare-in-abruzzo', 'abruzzo-con-bambini'], esperienze: ['cavallo-trabocchi'], strutture: ['residenza-michetti', 'terrazza-sul-mare', 'alcione-233', 'halanus-a-mare'], vicine: ['pescara-francavilla'] },
  { id: 'pescara-francavilla', nome: 'Pescara, Francavilla e Montesilvano', breve: 'Pescara e Francavilla',
    lead: 'Spiagge Bandiera Blu, il Ponte del Mare, Pescara Vecchia e il pontile di Francavilla: la costa più comoda per una vacanza al mare con treno e ciclabile.',
    guide: ['pescara-francavilla-mare', 'abruzzo-con-bambini', 'cosa-mangiare-in-abruzzo'], esperienze: ['spiaggia-la-prora', 'piscine-la-prora', 'ristorante-la-prora'], strutture: ['halanus-a-mare', 'residenza-michetti', 'matteotti-nove', 'piano9-the-place', 'acquacorrente-rooms', 'fabrizi79', 'borsi-44', 'terrazza-sul-mare', 'alcione-233', 'lavino', 'livenza', 'demetra', 'acqua-room'], vicine: ['costa-dei-trabocchi', 'colline-pescaresi'] },
  { id: 'colline-pescaresi', nome: 'Colline pescaresi e Val Pescara', breve: 'Colline pescaresi',
    lead: 'Alanno, Loreto Aprutino e l\'abbazia di San Clemente a Casauria: vigne di Montepulciano, uliveti DOP e spa, a venti minuti dal mare e a un passo dalla Majella.',
    guide: ['weekend-romantico-abruzzo', 'cosa-mangiare-in-abruzzo', 'escursioni-majella'], esperienze: ['centro-benessere-halanus', 'piscina-halanus', 'ebike-valle-giumentina'], strutture: ['hotel-halanus', 'agriexperience'], vicine: ['majella', 'valle-del-tirino', 'pescara-francavilla'] },
];

export const CSS_SPUNTI = `<style>
.prezzo{display:inline-block;background:var(--sand);border:1px solid var(--line);border-radius:999px;padding:6px 14px;font-weight:700;color:var(--ink);margin:4px 0 0}
.date{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:10px 0}.date li{background:#fff;border:1px solid var(--line);border-radius:10px;padding:8px 12px;font-size:14px}.date b{color:var(--ink);display:block}
.fiducia{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:16px 0;padding:0;list-style:none}.fiducia li{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 16px;font-size:15px}.fiducia b{display:block;color:var(--ink);margin-bottom:2px}
.nota{background:var(--sand);border:1px solid var(--line);border-left:4px solid var(--sea);border-radius:12px;padding:14px 18px;margin:16px 0;max-width:760px}.nota p{margin:4px 0}
.giorno{margin:28px 0 0}.giorno h2{font-size:24px;margin:0 0 10px}.uscita{display:grid;grid-template-columns:1fr auto;gap:6px 16px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px 16px;margin:8px 0}
.uscita .t{font-weight:700;color:var(--ink);text-decoration:none}.uscita .m{font-size:14px;color:var(--muted)}.uscita .btn{padding:8px 16px;font-size:14px}
.filtri{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0;padding:0;list-style:none}.filtri a,.filtri button{display:inline-block;background:#fff;border:1px solid var(--line);border-radius:999px;padding:6px 14px;text-decoration:none;color:var(--ink);font:inherit;font-weight:600;font-size:14px;cursor:pointer}.filtri [aria-pressed="true"]{background:var(--ink);color:#fff;border-color:var(--ink)}
.importi{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:12px 0}.importi a{display:block;text-align:center;background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px 10px;text-decoration:none;color:var(--ink);font:400 30px 'DM Serif Display',Georgia,serif}.importi a span{display:block;font:600 13px 'DM Sans',sans-serif;color:var(--muted);margin-top:4px}
ol.passi{counter-reset:p;list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}ol.passi li{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 16px;counter-increment:p}ol.passi li::before{content:counter(p);display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--terra);color:#fff;font-weight:700;margin-bottom:6px}
@media (max-width:600px){.uscita{grid-template-columns:1fr}}
</style>`;

export function costruisciSpunti(ctx) {
  const { U, ld, briciole, pagina, ORG, S, E, G, INFO, tel, wa, orari, cifre, telFmt, waUrl, EMAIL, cardS, cardE, urlE, OGGI } = ctx;
  const perId = (lista, ids) => ids.map(id => lista.find(x => x.id === id)).filter(Boolean);
  const cardG = g => `<article class="card"><div class="meta">Guida · ${h(g.categoria)}</div><h3><a class="tit" href="/guide/${g.id}">${h(g.titolo)}</a></h3><p>${h(g.descrizione)}</p></article>`;
  const contatti = msg => `<div class="cta"><a class="btn" href="/#pianifica">Chiedi una vacanza su misura</a>${wa ? `<a class="btn wa" href="${h(waUrl(wa, msg))}" target="_blank" rel="noopener">Scrivici su WhatsApp</a>` : ''}${tel ? `<a class="btn sec" href="tel:+39${cifre(tel)}">Chiama ${h(telFmt(tel))}</a>` : ''}</div>${orari ? `<p class="crumbs">Telefono e WhatsApp ${h(orari)} · ${EMAIL}</p>` : ''}`;
  const fiducia = `<ul class="fiducia"><li><b>Partner del territorio</b>Guide, maneggi e strutture abruzzesi selezionati.</li><li><b>Un solo contatto</b>Dormire ed esperienze organizzati insieme, con una sola telefonata.</li><li><b>Risposte veloci</b>Telefono e WhatsApp${orari ? ` ${h(orari)}` : ''}.</li><li><b>Prezzi chiari</b>Vedi il prezzo prima di prenotare, senza sorprese.</li></ul>`;
  const LOCE = id => LOCALITA.find(l => l.esperienze.includes(id));

  // ---------- blocchi per la scheda esperienza (usati da seo.mjs) ----------
  const blocchiEsperienza = e => {
    const date = prossimeDate(e, OGGI, 60).slice(0, 8);
    const gs = G.filter(g => ((g.collegati || {}).esperienze || []).includes(e.id)).slice(0, 3);
    const nota = INFO.filter(i => i.ambito === 'portale' && i.partner && i.partner === e.partner && i.domanda && i.risposta);
    const loc = LOCE(e.id);
    const altre = E.filter(x => x.id !== e.id && (loc ? loc.esperienze.includes(x.id) : x.zona === e.zona)).slice(0, 3);
    return {
      prezzo: prezzoDa(e) ? `<p class="prezzo">${h(prezzoDa(e))}</p>` : '',
      sotto: `${date.length ? `<h2>Prossime date</h2><ul class="date">${date.map(d => `<li><b>${h(maiusc(giornoIT(d.data)))}</b>${h(d.orari.join(' · '))}</li>`).join('')}</ul><p class="crumbs">Date in programma: la disponibilità si conferma alla prenotazione. <a href="/calendario">Tutte le date in calendario</a></p>` : ''}
${nota.length ? `<div class="nota"><b>Buono a sapersi</b>${nota.map(n => `<p><b>${h(n.domanda)}</b> ${h(n.risposta)}</p>`).join('')}</div>` : ''}
<h2>Perché prenotare con ${h('ViaggiAbruzzo.it')}</h2>${fiducia}
${gs.length ? `<h2>Da leggere prima di partire</h2><div class="griglia">${gs.map(cardG).join('')}</div>` : ''}
${altre.length ? `<h2>${loc ? `Altre esperienze: ${h(loc.breve)}` : 'Altre esperienze nella zona'}</h2><div class="griglia">${altre.map(cardE).join('')}</div>` : ''}
${loc ? `<p><a href="/localita/${loc.id}">Tutto su ${h(loc.nome)} →</a></p>` : ''}`,
      offerta: e.prezzo > 0 ? { offers: { '@type': 'Offer', price: e.prezzo, priceCurrency: 'EUR', url: U(urlE(e)), availability: 'https://schema.org/InStock' } } : {},
    };
  };

  // ---------- /calendario ----------
  const giorniCal = 45, mappa = new Map();
  for (const e of E) for (const d of prossimeDate(e, OGGI, giorniCal)) { const l = mappa.get(d.data) || []; l.push({ e, orari: d.orari }); mappa.set(d.data, l); }
  const giorni = [...mappa.keys()].sort();
  const sab = (() => { let d = OGGI; while (dow(d) !== 6) d = piu(d, 1); return d; })();
  const finesettimana = new Set([sab, piu(sab, 1)]), prossimo = new Set([piu(sab, 7), piu(sab, 8)]);
  const TEMI = [['', 'Tutte'], ['escursione', 'Escursioni e ciaspole'], ['outdoor', 'E-bike, canoa e cavallo'], ['cultura', 'Cultura e sapori']];
  const cat = e => e.categoria === 'gastronomia' ? 'cultura' : e.categoria;
  const corpoCal = `<p class="crumbs"><a href="/">Home</a> › <a href="/esperienze">Esperienze</a> › Calendario</p>
<h1>Calendario delle escursioni in Abruzzo</h1>
<p class="lead">Le prossime uscite con le guide e i partner del portale, giorno per giorno. Scegli la data e prenota online o su WhatsApp.</p>
<ul class="filtri" aria-label="Quando">${[...finesettimana].some(d => mappa.has(d)) ? '<li><a href="#weekend">Questo weekend</a></li>' : ''}${[...prossimo].some(d => mappa.has(d)) ? '<li><a href="#prossimo-weekend">Prossimo weekend</a></li>' : ''}</ul>
<ul class="filtri" aria-label="Tipo di attività">${TEMI.filter(([k]) => !k || E.some(e => cat(e) === k && prossimeDate(e, OGGI, giorniCal).length)).map(([k, l]) => `<li><button type="button" data-filtro="${k}" aria-pressed="${!k}">${l}</button></li>`).join('')}</ul>
${giorni.length ? giorni.map(d => { const l = mappa.get(d); const id = d === [...finesettimana].find(x => mappa.has(x)) ? 'weekend' : d === [...prossimo].find(x => mappa.has(x)) ? 'prossimo-weekend' : 'g-' + d;
  return `<section class="giorno" id="${id}" data-giorno="${d}"><h2>${h(maiusc(giornoIT(d)))} · ${l.length} ${l.length === 1 ? 'uscita' : 'uscite'}</h2>${l.map(({ e, orari: o }) => `<div class="uscita" data-cat="${h(cat(e))}"><div><a class="t" href="${urlE(e)}">${h(e.titolo)}</a><div class="m">${h(e.comune)} · ore ${h(o.join(', '))}${prezzoDa(e) ? ` · ${h(prezzoDa(e))}` : ''}${e.partner ? ` · con ${h(e.partner)}` : ''}</div></div><a class="btn" href="/#esperienza=${encodeURIComponent(e.id)}">Prenota</a></div>`).join('')}</section>`; }).join('')
  : '<p>In questo periodo non ci sono uscite a calendario: scrivici e ti proponiamo le esperienze su richiesta.</p>'}
<div class="nota"><p><b>Non trovi la data giusta?</b> Molte esperienze si organizzano anche su richiesta, per famiglie e piccoli gruppi.</p></div>
${contatti('Buongiorno, vorrei prenotare un\'escursione: ')}
<script>(function(){var oggi=new Date().toISOString().slice(0,10);document.querySelectorAll('[data-giorno]').forEach(function(s){if(s.dataset.giorno<oggi)s.remove()});
var bs=document.querySelectorAll('[data-filtro]');bs.forEach(function(b){b.addEventListener('click',function(){var f=b.dataset.filtro;bs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
document.querySelectorAll('.uscita').forEach(function(u){u.hidden=!!f&&u.dataset.cat!==f});document.querySelectorAll('.giorno').forEach(function(g){g.hidden=!g.querySelector('.uscita:not([hidden])')})})})})();</script>`;
  pagina({ path: '/calendario', titolo: 'Calendario escursioni in Abruzzo: ciaspolate, e-bike e trekking | ViaggiAbruzzo.it', attivo: 'esperienze', css: CSS_SPUNTI,
    desc: 'Le prossime escursioni in Abruzzo giorno per giorno: ciaspolate, e-bike, canoa, cavallo e trekking con guide e partner locali. Prenota online o su WhatsApp.',
    corpo: corpoCal, schede: [briciole([['Home', '/'], ['Esperienze', '/esperienze'], ['Calendario', '/calendario']])] });

  // ---------- /localita ----------
  for (const l of LOCALITA) {
    const gs = perId(G, l.guide), es = perId(E, l.esperienze), ss = perId(S, l.strutture).slice(0, 6), vic = perId(LOCALITA, l.vicine);
    const principale = gs[0];
    const faq = gs.flatMap(g => (g.faq || []).slice(0, 2)).slice(0, 6);
    const luoghi = [...new Map(gs.flatMap(g => g.luoghi || []).map(x => [x.nome, x])).values()].slice(0, 15);
    const path = `/localita/${l.id}`;
    const conDate = es.map(e => ({ e, p: prossimeDate(e, OGGI, 60)[0] }));
    const corpo = `<p class="crumbs"><a href="/">Home</a> › <a href="/localita">Località</a> › ${h(l.breve)}</p>
<h1>${h(l.nome)}</h1>
<p class="lead">${h(l.lead)}</p>
${principale ? `<section class="nota" aria-label="In breve"><b>In breve</b><ul>${(principale.inBreve || []).slice(0, 4).map(x => `<li>${h(x)}</li>`).join('')}</ul><p><a href="/guide/${principale.id}">Leggi la guida completa →</a></p></section>` : ''}
${es.length ? `<h2>Cosa fare</h2><div class="griglia">${conDate.map(({ e, p }) => `<article class="card"><div class="meta">${h(e.comune)}${prezzoDa(e) ? ` · ${h(prezzoDa(e))}` : ''}</div><h3><a class="tit" href="${urlE(e)}">${h(e.titolo)}</a></h3><p>${h(e.breve)}</p>${p ? `<p><b>Prossima data:</b> ${h(giornoIT(p.data))}</p>` : '<p>Su richiesta o nella prossima stagione.</p>'}</article>`).join('')}</div>` : ''}
${gs.length ? `<h2>Le nostre guide</h2><div class="griglia">${gs.map(cardG).join('')}</div>` : ''}
${ss.length ? `<h2>Dove dormire</h2><div class="griglia">${ss.map(cardS).join('')}</div>` : ''}
${faq.length ? `<h2>Domande frequenti</h2><div class="prosa">${faq.map(f => `<details><summary>${h(f.d)}</summary><p>${h(f.r)}</p></details>`).join('')}</div>` : ''}
${vic.length ? `<h2>Località vicine</h2><ul class="filtri">${vic.map(v => `<li><a href="/localita/${v.id}">${h(v.breve)}</a></li>`).join('')}</ul>` : ''}
<h2>Non trovi quello che cerchi?</h2>${contatti(`Buongiorno, vorrei organizzare un viaggio: ${l.breve}.`)}`;
    pagina({ path, alt: `/en/destinations/${l.id}`, titolo: `${l.nome}: cosa fare e dove dormire | ViaggiAbruzzo.it`, attivo: 'localita', css: CSS_SPUNTI,
      desc: `${l.lead}`.slice(0, 158), og: principale ? { img: U(`/guide/img/${principale.id}-social.jpg`), alt: principale.fotoAlt } : {}, corpo,
      schede: [ld({ '@type': 'TouristDestination', '@id': U(path + '#destinazione'), name: l.nome, description: l.lead, url: U(path),
        containedInPlace: { '@type': 'AdministrativeArea', name: 'Abruzzo' }, includesAttraction: luoghi.map(x => ({ '@type': x.tipo === 'Place' ? 'Place' : 'TouristAttraction', name: x.nome })),
        ...(principale ? { image: U(`/guide/img/${principale.id}-1600.jpg`) } : {}) }),
        briciole([['Home', '/'], ['Località', '/localita'], [l.breve, path]]),
        ...(faq.length ? [ld({ '@type': 'FAQPage', mainEntity: faq.map(f => ({ '@type': 'Question', name: f.d, acceptedAnswer: { '@type': 'Answer', text: f.r } })) })] : [])] });
  }
  pagina({ path: '/localita', alt: '/en/destinations', titolo: 'Dove andare in Abruzzo: località, cosa fare e dove dormire | ViaggiAbruzzo.it', attivo: 'localita', css: CSS_SPUNTI,
    desc: 'Gran Sasso, Majella, Valle del Tirino, Parco d\'Abruzzo, Costa dei Trabocchi, Pescara e colline: cosa fare, guide e dove dormire in ogni zona dell\'Abruzzo.',
    corpo: `<p class="crumbs"><a href="/">Home</a> › Località</p><h1>Dove andare in Abruzzo</h1><p class="lead">Sette zone, dal Gran Sasso al mare: per ognuna le esperienze da prenotare, le nostre guide e dove dormire.</p>
<div class="griglia">${LOCALITA.map(l => { const g = G.find(x => x.id === l.guide[0]); return `<article class="card"><div class="meta">${perId(E, l.esperienze).length} esperienze · ${perId(G, l.guide).length} guide</div><h3><a class="tit" href="/localita/${l.id}">${h(l.nome)}</a></h3><p>${h(l.lead)}</p></article>`; }).join('')}</div>
${contatti('Buongiorno, vorrei un consiglio su dove andare in Abruzzo.')}`,
    schede: [ld({ '@type': 'ItemList', name: 'Località', itemListElement: LOCALITA.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: U('/localita/' + l.id), name: l.nome })) }), briciole([['Home', '/'], ['Località', '/localita']])] });

  // ---------- /idee-regalo: buoni regalo di Hotel Matrix ----------
  pagina({ path: '/idee-regalo', alt: '/en/gift-voucher', titolo: 'Buoni regalo in Abruzzo: suite, spa privata e soggiorni | ViaggiAbruzzo.it', attivo: '', css: CSS_SPUNTI + CSS_BUONI,
    desc: 'Regala l\'Abruzzo: buoni regalo per una notte in suite, la spa privata e i soggiorni nelle strutture Halanus. Acquisto online, il buono arriva per email.',
    corpo: paginaBuoni(S, 'it', { contatti: contatti('Buongiorno, vorrei informazioni sui buoni regalo.') }),
    schede: [briciole([['Home', '/'], ['Buoni regalo', '/idee-regalo']])] });

  // ---------- pagine per chi viaggia: coppie, famiglie, gruppi e aziende ----------
  const pacchetti = (sid, filtro) => { const s = S.find(x => x.id === sid); return s ? (s.pacchetti || []).filter(p => p.titolo && p.pubblicato !== false && filtro(p)).map(p => ({ ...p, s })) : []; };
  const cardP = p => `<article class="card"><div class="meta">${h(p.s.nome)}${p.prezzo > 0 ? ` · da ${p.prezzo} €` : ''}</div><h3>${h(p.titolo)}</h3><p>${h(p.descrizione || '')}</p>${p.periodo ? `<p><small>${h(p.periodo)}</small></p>` : ''}<p><a href="/strutture/${p.s.id}">Vedi la struttura →</a></p></article>`;
  const PUBBLICI = [
    { path: '/coppie', breve: 'Coppie', titolo: 'Vacanze romantiche in Abruzzo per coppie', seo: 'Weekend romantico in Abruzzo: suite con jacuzzi, spa privata e esperienze per coppie',
      lead: 'Suite con jacuzzi, una spa privata solo per voi, il tramonto a Rocca Calascio e le cantine del Montepulciano: idee per un weekend a due tra colline, montagna e mare.',
      strutture: ['hotel-halanus', 'agriexperience', 'halanus-a-mare'], esperienze: ['centro-benessere-halanus', 'rocca-calascio-notturna', 'cavallo-trabocchi', 'zafferano-navelli', 'ebike-valle-giumentina'],
      guide: ['weekend-romantico-abruzzo', 'sulmona-scanno-borghi', 'cosa-mangiare-in-abruzzo'],
      pacchetti: [...pacchetti('hotel-halanus', p => /love|anniversario|festeggiamo|platinum|oro/i.test(p.titolo + ' ' + (p.gruppo || ''))), ...pacchetti('agriexperience', p => /wine|relax/i.test(p.titolo))].slice(0, 6),
      msg: 'Buongiorno, vorrei organizzare un weekend romantico in Abruzzo.' },
    { path: '/famiglie', breve: 'Famiglie', titolo: 'Abruzzo con i bambini: vacanze per famiglie', seo: 'Vacanze in Abruzzo con bambini: appartamenti al mare, piscina e escursioni per famiglie',
      lead: 'Appartamenti a pochi passi dalla spiaggia, la piscina con la vasca per i bambini, la canoa sul Tirino dai 2 anni e le gole della Majella: un Abruzzo comodo per tutta la famiglia.',
      strutture: ['agriexperience', 'residenza-michetti', 'alcione-233', 'terrazza-sul-mare', 'borsi-44', 'hotel-halanus'], esperienze: ['canoa-tirino', 'piscina-halanus', 'spiaggia-la-prora', 'gole-fara-san-martino', 'giorno-da-pastore', 'ciaspolata-voltigno'],
      guide: ['abruzzo-con-bambini', 'pescara-francavilla-mare', 'canoa-fiume-tirino'], pacchetti: pacchetti('agriexperience', p => /pool|relax|quad/i.test(p.titolo)).slice(0, 3),
      msg: 'Buongiorno, siamo una famiglia e vorremmo organizzare una vacanza in Abruzzo.' },
    { path: '/gruppi-e-aziende', breve: 'Gruppi e aziende', titolo: 'Gruppi, associazioni e aziende in Abruzzo', seo: 'Viaggi di gruppo e team building in Abruzzo: alloggi ed escursioni con un solo referente',
      lead: 'Gruppi di amici, associazioni, scuole e aziende: mettiamo insieme più strutture vicine, escursioni con le guide del territorio e momenti di relax, con un solo referente dalla richiesta al rientro.',
      strutture: ['hotel-halanus', 'agriexperience', 'residenza-michetti', 'acquacorrente-rooms'], esperienze: ['ebike-valle-giumentina', 'canoa-tirino', 'ciaspolata-prati-di-tivo', 'giorno-da-pastore', 'cavallo-trabocchi', 'zafferano-navelli'],
      guide: ['escursioni-majella', 'costa-dei-trabocchi-in-bici', 'cosa-mangiare-in-abruzzo'], pacchetti: [],
      passi: ['Ci scrivete date, numero di persone, budget e cosa vi piacerebbe fare.', 'Vi mandiamo una proposta con alloggi, esperienze e costi, da modificare insieme.', 'Confermate: ci occupiamo noi di strutture e partner, con un unico referente.'],
      msg: 'Buongiorno, vorrei una proposta per un gruppo: date, numero di persone e attività.' },
  ];
  for (const P of PUBBLICI) {
    const ss = perId(S, P.strutture), es = perId(E, P.esperienze), gs = perId(G, P.guide);
    pagina({ path: P.path, titolo: `${P.seo} | ViaggiAbruzzo.it`, desc: P.lead.slice(0, 158), attivo: '', css: CSS_SPUNTI,
      og: gs[0] ? { img: U(`/guide/img/${gs[0].id}-social.jpg`), alt: gs[0].fotoAlt } : {},
      corpo: `<p class="crumbs"><a href="/">Home</a> › ${h(P.breve)}</p>
<h1>${h(P.titolo)}</h1><p class="lead">${h(P.lead)}</p>
<ul class="filtri" aria-label="Per chi viaggia">${PUBBLICI.map(x => `<li><a href="${x.path}"${x === P ? ' aria-current="page" style="background:var(--ink);color:#fff"' : ''}>${h(x.breve)}</a></li>`).join('')}<li><a href="/idee-regalo">Buoni regalo</a></li></ul>
${P.passi ? `<h2>Come lavoriamo</h2><ol class="passi">${P.passi.map(x => `<li>${h(x)}</li>`).join('')}</ol>${contatti(P.msg)}` : ''}
${P.pacchetti.length ? `<h2>Pacchetti pronti</h2><div class="griglia">${P.pacchetti.map(cardP).join('')}</div><p class="crumbs">Prezzi e condizioni dalle offerte delle strutture: si confermano alla prenotazione.</p>` : ''}
${ss.length ? `<h2>Dove dormire</h2><div class="griglia">${ss.map(cardS).join('')}</div>` : ''}
${es.length ? `<h2>Esperienze consigliate</h2><div class="griglia">${es.map(cardE).join('')}</div>` : ''}
${gs.length ? `<h2>Le guide da leggere</h2><div class="griglia">${gs.map(cardG).join('')}</div>` : ''}
<h2>Perché prenotare con ViaggiAbruzzo.it</h2>${fiducia}
${P.passi ? '' : `<h2>Organizziamo insieme</h2>${contatti(P.msg)}`}`,
      schede: [ld({ '@type': 'CollectionPage', name: P.titolo, url: U(P.path), description: P.lead, inLanguage: 'it-IT', publisher: ORG,
        hasPart: [...ss.map(s => ({ '@type': 'LodgingBusiness', name: s.nome, url: U('/strutture/' + s.id) })), ...es.map(e => ({ '@type': 'TouristTrip', name: e.titolo, url: U(urlE(e)) }))] }),
        briciole([['Home', '/'], [P.breve, P.path]])] });
  }

  const llms = `\n## Per chi viaggia\n${PUBBLICI.map(P => `- [${P.titolo}](${U(P.path)}): ${P.lead}`).join('\n')}\n\n## Località\n${LOCALITA.map(l => `- [${l.nome}](${U('/localita/' + l.id)}): ${l.lead}`).join('\n')}\n\n## Calendario e regali\n- [Calendario delle escursioni](${U('/calendario')}): le prossime uscite giorno per giorno, con orari e prezzi.\n- [Buoni regalo](${U('/idee-regalo')}): buoni regalo delle strutture Halanus (suite, spa privata, soggiorni), acquistabili online.\n`;
  return { blocchiEsperienza, llms };
}

// ---------- buoni regalo da Hotel Matrix ----------
// Solo le strutture collegate al gestionale (hotelMatrix.id, non «attivo: false»). Senza JavaScript restano i pulsanti verso la pagina
// /buoni di ogni struttura; con JavaScript la pagina legge i buoni in vendita dalla vetrina pubblica (CORS aperto, cache 5 minuti):
// nome, contenuto, prezzo, validità e condizioni sono quelli del gestionale. Il pagamento e l'invio del buono li fa Hotel Matrix.
export const CSS_BUONI = `<style>
.buoni-s{margin:28px 0 0}.buoni-s .griglia{margin-top:12px}.bv img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:10px;margin:0 0 10px;background:var(--sand)}
.bv ul{margin:8px 0 0;padding-left:18px;font-size:14px;color:var(--muted)}.bv .pz{font:400 26px 'DM Serif Display',Georgia,serif;color:var(--ink);margin:8px 0 0}.bv small{display:block;color:var(--muted);margin-top:6px}
.bv .pz small{display:inline;font:600 14px 'DM Sans',sans-serif;margin:0 0 0 6px}.bv .btn{margin-top:12px}.bv-carica{color:var(--muted);font-size:15px}
</style>`;
const TXT = {
  it: { h1: 'Regala l\'Abruzzo', lead: 'Buoni regalo per una notte in suite, la spa privata o un soggiorno nelle nostre strutture. Lo scegli e lo paghi online, arriva per email con il suo numero: chi lo riceve lo usa quando vuole, entro la validità indicata.',
    come: 'Come funziona', passi: ['<b>Scegli il buono</b><br>Tra quelli in vendita qui sotto, con contenuto, validità e condizioni.', '<b>Paga online</b><br>Il pagamento è sicuro e il buono è subito valido.', '<b>Arriva per email</b><br>Con il suo numero, da stampare o inoltrare con il tuo messaggio.', '<b>Si usa in struttura</b><br>Chi lo riceve prenota indicando il numero del buono.'],
    di: 'Buoni regalo', tutti: 'Vedi e acquista i buoni', regala: 'Regala', carica: 'Carico i buoni in vendita…', nessuno: 'In questo momento non ci sono buoni in vendita online per questa struttura: chiedici e lo prepariamo noi.',
    valore: 'valore', da: 'da', a: 'a', importo: 'Importo a scelta', domande: 'Domande sui buoni?', paga: 'Pagamento e invio del buono sono gestiti dal sistema di prenotazione delle strutture.' },
  en: { h1: 'Give Abruzzo as a gift', lead: 'Gift vouchers for a night in a suite, the private spa or a stay at our properties. Choose and pay online; the voucher arrives by email with its number and can be used any time within its validity.',
    come: 'How it works', passi: ['<b>Choose a voucher</b><br>From those on sale below, with contents, validity and terms.', '<b>Pay online</b><br>Secure payment; the voucher is valid straight away.', '<b>It arrives by email</b><br>With its number, to print or forward with your message.', '<b>Use it at the property</b><br>The recipient books quoting the voucher number.'],
    di: 'Gift vouchers', tutti: 'See and buy the vouchers', regala: 'Buy as a gift', carica: 'Loading the vouchers on sale…', nessuno: 'No vouchers are on sale online for this property right now: ask us and we will arrange one.',
    valore: 'value', da: 'from', a: 'to', importo: 'Amount of your choice', domande: 'Questions about vouchers?', paga: 'Payment and delivery of the voucher are handled by the properties\' booking system (pages in Italian).' },
};
export function paginaBuoni(S, lingua, { contatti = '' } = {}) {
  const T = TXT[lingua] || TXT.it;
  const st = S.filter(s => s.hotelMatrix && s.hotelMatrix.id && s.hotelMatrix.attivo !== false && /^https:\/\//.test(s.hotelMatrix.url || ''))
    .map(s => ({ s, base: new URL(s.hotelMatrix.url).origin, id: s.hotelMatrix.id }));
  const sezioni = st.map(({ s, base, id }) => `<section class="buoni-s" data-hm="${h(base)}" data-s="${h(id)}"><h2>${h(T.di)} · ${h(s.nome)}</h2><p class="crumbs">${h(s.comune)}</p>
<div class="griglia"><p class="bv-carica">${h(T.carica)}</p></div><p><a class="btn sec" href="${h(base)}/buoni?s=${h(id)}" target="_blank" rel="noopener">${h(T.tutti)}</a></p></section>`).join('');
  const js = `<script>(function(){var T=${JSON.stringify({ regala: T.regala, nessuno: T.nessuno, valore: T.valore, da: T.da, a: T.a, importo: T.importo })};
function e(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function eur(n){return n==null?'':(Math.round(n*100)%100?n.toFixed(2).replace('.',','):String(Math.round(n)))+' €'}
function ok(u,b){try{var x=new URL(u);return x.origin===b?x.href:''}catch(_){return''}}
document.querySelectorAll('[data-hm]').forEach(function(sec){var b=sec.getAttribute('data-hm'),id=sec.getAttribute('data-s'),g=sec.querySelector('.griglia');
fetch(b+'/api/vetrina?s='+encodeURIComponent(id)).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){var v=j&&j.buoni,p=v&&v.vendita_online&&Array.isArray(v.pacchetti)?v.pacchetti:[];
if(!p.length){sec.remove();return}
g.innerHTML=p.slice(0,12).map(function(k){var f=ok(k.foto,b),a=ok(k.acquista,b)||b+'/buoni?s='+encodeURIComponent(id);
var pz=k.importo_libero?T.importo+': '+T.da+' '+eur(k.importo_min)+' '+T.a+' '+eur(k.importo_max):eur(k.prezzo)+(k.valore&&k.valore!==k.prezzo?' <small>('+T.valore+' '+eur(k.valore)+')</small>':'');
return '<article class="card bv">'+(f?'<img src="'+e(f)+'" alt="" loading="lazy">':'')+(k.reparto?'<div class="meta">'+e(k.reparto)+'</div>':'')+'<h3>'+e(k.nome)+'</h3>'+(k.descrizione?'<p>'+e(k.descrizione)+'</p>':'')
+(k.comprende&&k.comprende.length?'<ul>'+k.comprende.map(function(c){return'<li>'+e(c)+'</li>'}).join('')+'</ul>':'')+'<p class="pz">'+(k.importo_libero?e(pz):pz)+'</p>'
+(k.validita?'<small>'+e(k.validita)+'</small>':'')+(k.condizioni?'<small>'+e(k.condizioni)+'</small>':'')+'<a class="btn" href="'+e(a)+'" target="_blank" rel="noopener">'+e(T.regala)+'</a></article>'}).join('')})
.catch(function(){g.innerHTML=''})})})();</script>`;
  return `<p class="crumbs"><a href="${lingua === 'en' ? '/en' : '/'}">Home</a> › ${lingua === 'en' ? 'Gift vouchers' : 'Buoni regalo'}</p>
<h1>${h(T.h1)}</h1><p class="lead">${h(T.lead)}</p>
<h2>${h(T.come)}</h2><ol class="passi">${T.passi.map(x => `<li>${x}</li>`).join('')}</ol>
${sezioni}
<p class="crumbs" style="margin-top:20px">${h(T.paga)}</p>
<h2>${h(T.domande)}</h2>${contatti}${js}`;
}

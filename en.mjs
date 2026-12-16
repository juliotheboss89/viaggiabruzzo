// English pages (/en): landing, stays, experiences, destinations and gift voucher.
// The detailed pages (each property, experience and guide) stay in Italian; these pages summarise them in English
// and link to them, with hreflang pairs to the Italian equivalents.
import { LOCALITA, prossimeDate, CSS_SPUNTI } from './spunti.mjs';

const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayEN = s => { const d = new Date(s + 'T12:00:00Z'); return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };

const TYPE = { hotel: 'Hotel', affittacamere: 'Guest rooms', appartamento: 'Apartments', residence: 'Residence', agriturismo: 'Farm stay' };
const STAYS = {
  'hotel-halanus': 'Resort for couples in the hills of Alanno: suites with private jacuzzi, a 70 m² private spa and a panoramic pool',
  'halanus-a-mare': 'Seafront guest rooms in central Pescara, with self check-in and a partner beach club, La Prora',
  'agriexperience': 'Independent apartments and suites with private spa in the countryside of Alanno, facing the Majella',
  'residenza-michetti': 'Three apartments 300 metres from the sea in Francavilla, opposite the station, with self check-in and parking',
  'fabrizi79': 'One-bedroom flat for two in central Pescara, a few steps from the sea and Piazza Salotto',
  'matteotti-nove': 'One-bedroom flat with a small terrace on the Pescara seafront, up to 3 guests, with parking space',
  'terrazza-sul-mare': 'Raised ground-floor flat with its own entrance and a terrace on the beach, twenty steps from the sea',
  'acquacorrente-rooms': 'Four new rooms and a one-bedroom flat in north Pescara, 250 metres from the beach',
  'acqua-room': 'Apartment with a Water Room at Città Sant\'Angelo Marina, a 5-minute walk from the sea',
  'alcione-233': 'Apartment with a large sea-view balcony in Francavilla, for families and small groups',
  'borsi-44': 'Renovated apartment in Pescara, a 10-minute walk from the sea, for families and friends',
  'lavino': 'Renovated apartment in Montesilvano, a few metres from the sea, for families and couples',
  'livenza': 'Spacious studio in the quiet Naiadi area of Montesilvano, close to the sea',
  'piano9-the-place': 'Ninth-floor flat in a new building: sea-view terrace, two bathrooms and parking',
  'demetra': 'Modern apartment in a new residence in Montesilvano, with small terrace and parking',
};
const EXP = {
  'ebike-valle-giumentina': ['E-bike in the Valle Giumentina', 'Guided e-bike ride at the foot of the Majella to the hamlet of Decontra'],
  'canoa-tirino': ['Canoeing on the Tirino river', 'One hour by canoe on the crystal-clear Tirino, also with children from age 2'],
  'gole-fara-san-martino': ['The Fara San Martino gorge', 'On foot through the Majella canyon to the ruined abbey of San Martino in Valle'],
  'rocca-calascio-notturna': ['Rocca Calascio by night', 'Sunset over the Gran Sasso from the castle, walking back under the stars with headlamps'],
  'zafferano-navelli': ['Saffron harvest on the Navelli plain', 'Pick the flowers, separate the stigmas and have lunch at a farm'],
  'giorno-da-pastore': ['A day as a shepherd', 'With the flock near the Sagittario gorge, a cheese-making workshop and a local lunch'],
  'spiaggia-la-prora': ['A beach day at La Prora', 'Umbrellas and palm trees on the Pescara seafront, even for one day; dogs welcome'],
  'piscine-la-prora': ['Pools and sun terrace at La Prora', 'Two pools by the sea, one for adults and one for children, with lounge bar'],
  'ristorante-la-prora': ['La Prora restaurant and bar', 'Adriatic seafood, pizza and cocktails on the Pescara seafront'],
  'centro-benessere-halanus': ['Private spa at Halanus Hotel', '70 m² reserved for two: sauna, steam bath and heated pool with hydromassage'],
  'piscina-halanus': ['Halanus Hotel pool', 'Pool with hydromassage waterfall, children\'s pool and 400 m² lawn with sun loungers'],
  'cavallo-trabocchi': ['Horse riding on the Trabocchi Coast', 'Ride to the trabocchi cliffs and Mottagrossa beach, beginners welcome'],
  'cavallo-valle-orta': ['Horse riding in the Majella', 'An hour and a half on horseback through the woods of the Valle dell\'Orta'],
  'ciaspolata-voltigno': ['Snowshoeing on the Voltigno plateau', 'Snowshoes through beech woods with Gran Sasso views, then lunch at an inn'],
  'ciaspolata-prati-di-tivo': ['Snowshoeing at Prati di Tivo', 'A snowshoe loop below the Corno Piccolo, at the foot of the Gran Sasso'],
  'ciaspolata-majella-spa': ['Snowshoeing with sea views on the Majella', 'Snowshoes at the Majelletta, then polenta at a mountain hut, an aperitif or a spa'],
};
const DEST = {
  'gran-sasso-campo-imperatore': ['Gran Sasso, Campo Imperatore and Rocca Calascio', 'The largest plateau of the Apennines, Corno Grande and the medieval villages of the Baronia: Rocca Calascio castle, Santo Stefano di Sessanio and the saffron plain of Navelli.'],
  'majella': ['Majella National Park', 'A UNESCO Global Geopark: the Fara San Martino gorge, the Orfento valley, the hermitages of Celestine V, the Blockhaus and Monte Amaro.'],
  'valle-del-tirino': ['Tirino Valley and Capestrano', 'A river of crystal-clear spring water between Capestrano and Bussi sul Tirino: family canoe trips, the Piccolomini castle and the Capodacqua lake.'],
  'parco-abruzzo-sulmona-scanno': ['Abruzzo National Park, Sulmona and Scanno', 'Bears, wolves and chamois in Italy\'s oldest national park, the Sagittario gorge, heart-shaped Lake Scanno and Sulmona, the town of sugared almonds.'],
  'costa-dei-trabocchi': ['The Trabocchi Coast', 'From Ortona to Vasto: the Via Verde cycle path along the old railway, wooden fishing machines on stilts, the coves of Punta Aderci.'],
  'pescara-francavilla': ['Pescara, Francavilla and Montesilvano', 'Blue Flag beaches, the Ponte del Mare, old Pescara and the Francavilla pier: an easy seaside base with trains and a coastal cycle path.'],
  'colline-pescaresi': ['The hills around Pescara', 'Alanno, Loreto Aprutino and the abbey of San Clemente a Casauria: Montepulciano vineyards, olive groves and spas, 20 minutes from the sea.'],
};

export function costruisciEn({ U, ld, briciole, pagina, S, E, G, tel, wa, orari, cifre, telFmt, waUrl, EMAIL, OGGI, urlS, urlE }) {
  const hours = orari ? orari.replace('tutti i giorni', 'every day').replace('–', ' to ') : '';
  const contact = msg => `<div class="cta">${wa ? `<a class="btn wa" href="${h(waUrl(wa, msg))}" target="_blank" rel="noopener">Message us on WhatsApp</a>` : ''}${tel ? `<a class="btn sec" href="tel:+39${cifre(tel)}">Call +39 ${h(telFmt(tel))}</a>` : ''}<a class="btn sec" href="mailto:${EMAIL}">Email us</a></div><p class="crumbs">Write to us in English or Italian${hours ? ` · ${h(hours)}` : ''}.</p>`;
  const price = e => e.prezzo > 0 ? `from €${e.prezzo}${e.prezzoBambini > 0 ? ` · children €${e.prezzoBambini}` : ''}` : '';
  const cardS = s => `<article class="card"><div class="meta">${h(TYPE[s.tipo] || s.tipo)} · ${h(s.comune)}</div><h3><a class="tit" href="${urlS(s)}" hreflang="it">${h(s.nome)}</a></h3><p>${h(STAYS[s.id] || s.breve)}</p></article>`;
  const cardE = e => { const [t, d] = EXP[e.id] || [e.titolo, e.breve]; const next = prossimeDate(e, OGGI, 60)[0];
    return `<article class="card"><div class="meta">${h(e.comune)}${price(e) ? ` · ${h(price(e))}` : ''}</div><h3><a class="tit" href="${urlE(e)}" hreflang="it">${h(t)}</a></h3><p>${h(d)}</p>${next ? `<p><b>Next date:</b> ${h(dayEN(next.data))}</p>` : ''}</article>`; };
  const note = '<p class="crumbs">Detailed pages are in Italian; write to us in English for anything you need.</p>';
  const pick = (list, ids) => ids.map(id => list.find(x => x.id === id)).filter(Boolean);

  // landing
  pagina({ en: true, css: CSS_SPUNTI, alt: '/', path: '/en', titolo: 'Abruzzo holidays: where to stay and guided experiences | ViaggiAbruzzo.it',
    desc: 'Hotels and apartments in Abruzzo, Italy, plus guided hiking, e-bike, canoe and snowshoe trips with local partners. Book directly, help in English on WhatsApp.',
    corpo: `<h1>Discover Abruzzo with the people who live here</h1>
<p class="lead">Mountains, medieval villages and the Adriatic coast, an hour apart. We are a local booking centre: ${S.length} places to stay and ${E.length} experiences with local guides and partners, booked directly through us.</p>
${contact('Hello, I would like to plan a holiday in Abruzzo.')}
<h2>Who is travelling?</h2>
<div class="griglia"><article class="card"><h3>Couples</h3><p>Suites with private jacuzzi, a private spa for two, sunset at Rocca Calascio and Montepulciano wine tastings.</p><p><a href="/coppie" hreflang="it">Ideas for couples (Italian) →</a></p></article>
<article class="card"><h3>Families</h3><p>Apartments near the beach, pools with a children's area, canoeing from age 2 and easy gorges in the Majella.</p><p><a href="/famiglie" hreflang="it">Ideas for families (Italian) →</a></p></article>
<article class="card"><h3>Groups and companies</h3><p>Several properties close together, guided outdoor activities and one contact person from first request to departure.</p><p><a href="/gruppi-e-aziende" hreflang="it">Groups (Italian) →</a></p></article></div>
<h2>Where to go</h2><div class="griglia">${LOCALITA.map(l => `<article class="card"><h3><a class="tit" href="/en/destinations/${l.id}">${h((DEST[l.id] || [l.nome])[0])}</a></h3><p>${h((DEST[l.id] || [, l.lead])[1])}</p></article>`).join('')}</div>
<h2>Where to stay</h2><div class="griglia">${pick(S, ['hotel-halanus', 'agriexperience', 'halanus-a-mare', 'residenza-michetti']).map(cardS).join('')}</div><p><a href="/en/stays">All ${S.length} places to stay →</a></p>
<h2>Experiences</h2><div class="griglia">${E.slice(0, 6).map(cardE).join('')}</div><p><a href="/en/experiences">All experiences →</a></p>
<h2>Give Abruzzo as a gift</h2><p>A gift voucher for a stay, the private spa or a guided experience. <a href="/en/gift-voucher">How it works →</a></p>`,
    schede: [ld({ '@type': 'WebPage', name: 'ViaggiAbruzzo.it in English', url: U('/en'), inLanguage: 'en', about: { '@type': 'AdministrativeArea', name: 'Abruzzo' } })] });

  pagina({ en: true, css: CSS_SPUNTI, alt: '/soggiorni', path: '/en/stays', attivo: 'soggiorni', titolo: 'Where to stay in Abruzzo: hotels and apartments | ViaggiAbruzzo.it',
    desc: `${S.length} places to stay in Abruzzo, booked directly: a couples' resort with private spa, countryside suites and apartments by the sea in Pescara and Francavilla.`,
    corpo: `<p class="crumbs"><a href="/en">Home</a> › Where to stay</p><h1>Where to stay in Abruzzo</h1><p class="lead">From a couples' resort with private spa in the hills to apartments a few steps from the beach. Book directly with the owners.</p>${note}<div class="griglia">${S.map(cardS).join('')}</div>${contact('Hello, I am looking for a place to stay in Abruzzo: dates and number of guests are ')}`,
    schede: [briciole([['Home', '/en'], ['Where to stay', '/en/stays']])] });

  pagina({ en: true, css: CSS_SPUNTI, alt: '/esperienze', path: '/en/experiences', attivo: 'esperienze', titolo: 'Things to do in Abruzzo: hiking, e-bike, canoe and snowshoeing | ViaggiAbruzzo.it',
    desc: 'Guided experiences in Abruzzo: e-bike in the Majella, canoeing on the Tirino, snowshoeing on the Gran Sasso, horse riding on the Trabocchi Coast and a private spa.',
    corpo: `<p class="crumbs"><a href="/en">Home</a> › Experiences</p><h1>Things to do in Abruzzo</h1><p class="lead">Experiences with local guides and partners, in the mountains, the countryside and by the sea. Prices are shown before you book.</p>${note}<div class="griglia">${E.map(cardE).join('')}</div>${contact('Hello, I would like to book an experience: ')}`,
    schede: [ld({ '@type': 'ItemList', name: 'Experiences in Abruzzo', itemListElement: E.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: U(urlE(e)), name: (EXP[e.id] || [e.titolo])[0] })) }), briciole([['Home', '/en'], ['Experiences', '/en/experiences']])] });

  for (const l of LOCALITA) {
    const [name, lead] = DEST[l.id] || [l.nome, l.lead], path = `/en/destinations/${l.id}`, gs = pick(G, l.guide);
    pagina({ en: true, css: CSS_SPUNTI, alt: `/localita/${l.id}`, path, attivo: 'localita', titolo: `${name}: things to do and where to stay | ViaggiAbruzzo.it`, desc: lead.slice(0, 158),
      og: gs[0] ? { img: U(`/guide/img/${gs[0].id}-social.jpg`), alt: gs[0].fotoAlt } : {},
      corpo: `<p class="crumbs"><a href="/en">Home</a> › <a href="/en/destinations">Destinations</a> › ${h(name)}</p><h1>${h(name)}</h1><p class="lead">${h(lead)}</p>
${pick(E, l.esperienze).length ? `<h2>Things to do</h2><div class="griglia">${pick(E, l.esperienze).map(cardE).join('')}</div>` : ''}
<h2>Where to stay</h2><div class="griglia">${pick(S, l.strutture).slice(0, 6).map(cardS).join('')}</div>
${gs.length ? `<h2>Travel guides (in Italian)</h2><ul>${gs.map(g => `<li><a href="/guide/${g.id}" hreflang="it">${h(g.titolo)}</a></li>`).join('')}</ul>` : ''}
${contact(`Hello, I would like to visit ${name}.`)}`,
      schede: [ld({ '@type': 'TouristDestination', name, description: lead, url: U(path), inLanguage: 'en', containedInPlace: { '@type': 'AdministrativeArea', name: 'Abruzzo' } }), briciole([['Home', '/en'], ['Destinations', '/en/destinations'], [name, path]])] });
  }
  pagina({ en: true, css: CSS_SPUNTI, alt: '/localita', path: '/en/destinations', attivo: 'localita', titolo: 'Where to go in Abruzzo: destinations | ViaggiAbruzzo.it',
    desc: 'Gran Sasso, Majella, Tirino Valley, Abruzzo National Park, Trabocchi Coast, Pescara and the hills: what to do and where to stay in each area of Abruzzo.',
    corpo: `<p class="crumbs"><a href="/en">Home</a> › Destinations</p><h1>Where to go in Abruzzo</h1><p class="lead">Seven areas from the Gran Sasso to the sea, each with experiences to book and places to stay.</p><div class="griglia">${LOCALITA.map(l => `<article class="card"><h3><a class="tit" href="/en/destinations/${l.id}">${h(DEST[l.id][0])}</a></h3><p>${h(DEST[l.id][1])}</p></article>`).join('')}</div>`,
    schede: [briciole([['Home', '/en'], ['Destinations', '/en/destinations']])] });

  pagina({ en: true, css: CSS_SPUNTI, alt: '/idee-regalo', path: '/en/gift-voucher', attivo: 'regalo', titolo: 'Abruzzo gift voucher: stays, private spa and experiences | ViaggiAbruzzo.it',
    desc: 'Give Abruzzo as a gift: a voucher for a night in a suite, the private spa or a guided experience. Request it on WhatsApp or by email.',
    corpo: `<p class="crumbs"><a href="/en">Home</a> › Gift voucher</p><h1>Give Abruzzo as a gift</h1><p class="lead">A voucher for a stay, the private spa or a guided experience: the person who receives it chooses what to do and when.</p>
<h2>Choose the amount</h2><div class="importi">${[50, 100, 150, 250].map(v => `<a href="${h(waUrl(wa, `Hello, I would like a ViaggiAbruzzo gift voucher for €${v}.`))}" target="_blank" rel="noopener">€${v}<span>Request on WhatsApp</span></a>`).join('')}</div>
<h2>How it works</h2><ol class="passi"><li><b>Write to us</b><br>Amount, the recipient's name and a message.</li><li><b>Receive the voucher</b><br>We send you the voucher with its code, to print or forward.</li><li><b>They choose</b><br>The recipient contacts us with the code and picks a stay or experience and a date.</li></ol>
<div class="nota"><p>Payment method, validity and terms are given when you request the voucher and are written on it.</p></div>${contact('Hello, I would like a gift voucher.')}`,
    schede: [briciole([['Home', '/en'], ['Gift voucher', '/en/gift-voucher']])] });
}

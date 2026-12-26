// Pagine in inglese, spagnolo, francese e tedesco: home, alloggi (elenco e scheda di ogni struttura), esperienze (elenco e scheda),
// destinazioni e buoni regalo, con hreflang tra tutte le lingue e un selettore della lingua su ogni pagina.
// I testi dell'interfaccia sono qui; i contenuti tradotti (descrizioni di strutture ed esperienze, località) sono in
// dati/traduzioni/<lingua>.json. Se manca una traduzione si usa l'inglese, poi l'italiano.
// Restano in italiano: le guide di viaggio, il portale interattivo, il sistema di prenotazione e la pagina di acquisto dei buoni.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { md, CSS_GUIDE, picture } from './guide.mjs';
import { LOCALITA, prossimeDate, CSS_SPUNTI, CSS_BUONI, paginaBuoni } from './spunti.mjs';

const h = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const paragrafi = t => String(t || '').split(/\n{2,}/).map(p => p.trim()).filter(Boolean).map(p => `<p>${h(p).replace(/\n/g, '<br>')}</p>`).join('');
const testo1 = t => String(t || '').replace(/\s+/g, ' ').trim();
const corto = (t, n = 158) => { const s = testo1(t); return s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…'; };
const maiusc = s => s.charAt(0).toUpperCase() + s.slice(1);
const durata = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`;

export const LINGUE = ['en', 'es', 'fr', 'de'];
export const TUTTE = ['it', ...LINGUE];
export const NOMI = { it: 'Italiano', en: 'English', es: 'Español', fr: 'Français', de: 'Deutsch' };

// ---------- percorsi di ogni pagina in ogni lingua ----------
const base = (l, s, e, d, g, gu) => ({ home: `/${l}`, soggiorni: `/${l}/${s}`, esperienze: `/${l}/${e}`, localita: `/${l}/${d}`, regalo: `/${l}/${g}`, guide: `/${l}/${gu}`,
  s: id => `/${l}/${s}/${id}`, e: id => `/${l}/${e}/${id}`, l: id => `/${l}/${d}/${id}`, g: id => `/${l}/${gu}/${id}` });
export const PERCORSI = {
  it: { home: '/', soggiorni: '/soggiorni', esperienze: '/esperienze', localita: '/localita', regalo: '/idee-regalo', guide: '/guide',
    s: id => `/strutture/${id}`, e: id => `/esperienze/${id}`, l: id => `/localita/${id}`, g: id => `/guide/${id}` },
  en: base('en', 'stays', 'experiences', 'destinations', 'gift-voucher', 'guides'),
  es: base('es', 'alojamientos', 'experiencias', 'destinos', 'bonos-regalo', 'guias'),
  fr: base('fr', 'hebergements', 'experiences', 'destinations', 'bons-cadeaux', 'guides'),
  de: base('de', 'unterkuenfte', 'erlebnisse', 'reiseziele', 'gutscheine', 'reisefuehrer'),
};
// { it: '/soggiorni', en: '/en/stays', … } per gli hreflang e il selettore della lingua
export const alternati = (chiave, id) => Object.fromEntries(TUTTE.map(l => [l, id === undefined ? PERCORSI[l][chiave] : PERCORSI[l][chiave](id)]));

// ---------- testi dell'interfaccia ----------
const DIZ = {
  en: {
    locale: 'en-GB', og: 'en_GB', menu: 'Main menu', lingua: 'Language', casa: 'Home',
    nav: { soggiorni: 'Where to stay', esperienze: 'Experiences', localita: 'Destinations', regalo: 'Gift vouchers' },
    tipi: { hotel: 'Hotel', affittacamere: 'Guest rooms', appartamento: 'Apartments', residence: 'Residence', agriturismo: 'Farm stay' },
    da: n => `from €${n}`, bambini: n => `children €${n}`, prossima: 'Next date',
    wa: 'Message us on WhatsApp', chiama: 'Call', email: 'Email us', scrivici: 'Write to us in English or Italian', ogni: 'every day', alle: 'to',
    nota: 'Online booking and the travel guides are in Italian: write to us in English and we will help you with everything.',
    home: { titolo: 'Abruzzo holidays: where to stay and guided experiences', desc: 'Hotels and apartments in Abruzzo, Italy, plus guided hiking, e-bike, canoe and snowshoe trips with local partners. Book directly, help in English on WhatsApp.',
      h1: 'Discover Abruzzo with the people who live here', lead: (s, e) => `Mountains, medieval villages and the Adriatic coast, an hour apart. We are a local booking centre: ${s} places to stay and ${e} experiences with local guides and partners, booked directly through us.`,
      msg: 'Hello, I would like to plan a holiday in Abruzzo.', chi: 'Who is travelling?',
      pubblici: [['Couples', 'Suites with private jacuzzi, a private spa for two, sunset at Rocca Calascio and Montepulciano wine tastings.'], ['Families', 'Apartments near the beach, pools with a children\'s area, canoeing from age 2 and easy gorges in the Majella.'], ['Groups and companies', 'Several properties close together, guided outdoor activities and one contact person from the first request to departure.']],
      dove: 'Where to go', dormire: 'Where to stay', tutte: n => `All ${n} places to stay`, esp: 'Experiences', tutteE: 'All experiences',
      regalo: 'Give Abruzzo as a gift', regaloP: 'Gift vouchers for a night in a suite, the private spa or a stay, bought online.', vedi: 'See the vouchers' },
    soggiorni: { titolo: 'Where to stay in Abruzzo: hotels and apartments', desc: n => `${n} places to stay in Abruzzo, booked directly: a couples' resort with private spa, countryside suites and apartments by the sea in Pescara and Francavilla.`,
      h1: 'Where to stay in Abruzzo', lead: 'From a couples\' resort with private spa in the hills to apartments a few steps from the beach. Book directly with the people who run them.', msg: 'Hello, I am looking for a place to stay in Abruzzo. Dates and number of guests: ' },
    esperienze: { titolo: 'Things to do in Abruzzo: hiking, e-bike, canoe and snowshoeing', desc: 'Guided experiences in Abruzzo: e-bike in the Majella, canoeing on the Tirino, snowshoeing on the Gran Sasso, horse riding on the Trabocchi Coast and a private spa.',
      h1: 'Things to do in Abruzzo', lead: 'Experiences with local guides and partners, in the mountains, in the countryside and by the sea. Prices are shown before you book.', msg: 'Hello, I would like to book an experience: ' },
    localita: { titolo: 'Where to go in Abruzzo: destinations', desc: 'Gran Sasso, Majella, Tirino Valley, Abruzzo National Park, Trabocchi Coast, Pescara and the hills: what to do and where to stay in each area of Abruzzo.',
      h1: 'Where to go in Abruzzo', lead: 'Seven areas from the Gran Sasso to the sea, each with experiences to book and places to stay.', titoloL: n => `${n}: things to do and where to stay`,
      cosa: 'Things to do', guide: 'Travel guides (in Italian)', msg: n => `Hello, I would like to visit ${n}.` },
    regalo: { titolo: 'Abruzzo gift vouchers: suites, private spa and stays', desc: 'Give Abruzzo as a gift: vouchers for a night in a suite, the private spa or a stay at the Halanus properties. Buy online, the voucher arrives by email.', msg: 'Hello, I have a question about gift vouchers.' },
    s: { titolo: (n, t, c) => `${n} · ${t} in ${c}, Abruzzo`, desc: (n, t, c, b) => `${n}, ${t.toLowerCase()} in ${c}: ${b}.`, servizi: 'Facilities', info: 'Useful information', indirizzo: 'Address',
      checkin: x => `from ${x}`, checkout: x => `by ${x}`, animali: 'Pets', prenota: 'Book or ask for information', prenotaP: 'You book directly with the people who run the property.',
      disp: 'Check availability and prices', vicino: 'Experiences nearby', msg: n => `Hello, I would like information about ${n}.` },
    e: { desc: (t, c, b) => `${t} in ${c}: ${b}.`, breve: 'At a glance', dove: 'Where', ritrovo: 'meeting point', durata: 'Duration', eta: 'Age', organizza: 'Organised by', comprende: 'Included',
      date: 'Next dates', dateNota: 'Scheduled dates: availability is confirmed when you book.', prenota: 'Book or ask for information', online: 'See dates and book', dormire: 'Where to stay nearby', msg: t => `Hello, I would like information about: ${t}.` },
    italiano: '(in Italian)',
    piede: { desc: 'Hotels, apartments and guided experiences in Abruzzo, Italy, booked directly with local hosts and guides.', tel: 'Phone', privacy: 'Privacy and cookies', esplora: 'Explore', gestionale: 'Booking system' },
    cookie: { testo: 'We use technical cookies that the site needs. With your consent we also use Google Analytics for anonymous visit statistics.', privacy: 'Privacy and cookies', no: 'Decline', si: 'Accept' },
    buoni: { h1: 'Give Abruzzo as a gift', lead: 'Gift vouchers for a night in a suite, the private spa or a stay at our properties. Choose and pay online; the voucher arrives by email with its number and can be used any time within its validity.',
      come: 'How it works', passi: ['<b>Choose a voucher</b><br>From those on sale below, with contents, validity and terms.', '<b>Pay online</b><br>Secure payment; the voucher is valid straight away.', '<b>It arrives by email</b><br>With its number, to print or forward with your message.', '<b>Use it at the property</b><br>The recipient books quoting the voucher number.'],
      di: 'Gift vouchers', tutti: 'See and buy the vouchers', regala: 'Buy as a gift', carica: 'Loading the vouchers on sale…', nessuno: 'No vouchers are on sale online for this property right now: ask us and we will arrange one.',
      valore: 'value', da: 'from', a: 'to', importo: 'Amount of your choice', domande: 'Questions about vouchers?', paga: 'Payment and delivery of the voucher are handled by the properties\' booking system (pages in Italian).', briciola: 'Gift vouchers' },
  },
  es: {
    locale: 'es-ES', og: 'es_ES', menu: 'Menú principal', lingua: 'Idioma', casa: 'Inicio',
    nav: { soggiorni: 'Alojamientos', esperienze: 'Experiencias', localita: 'Destinos', regalo: 'Bonos regalo' },
    tipi: { hotel: 'Hotel', affittacamere: 'Habitaciones', appartamento: 'Apartamentos', residence: 'Residence', agriturismo: 'Agroturismo' },
    da: n => `desde ${n} €`, bambini: n => `niños ${n} €`, prossima: 'Próxima fecha',
    wa: 'Escríbenos por WhatsApp', chiama: 'Llama al', email: 'Escríbenos un email', scrivici: 'Escríbenos en español, inglés o italiano', ogni: 'todos los días', alle: 'a',
    nota: 'La reserva online y las guías de viaje están en italiano: escríbenos en español o en inglés y te ayudamos con todo.',
    home: { titolo: 'Vacaciones en los Abruzos: dónde alojarse y experiencias guiadas', desc: 'Hoteles y apartamentos en los Abruzos (Italia) y excursiones guiadas a pie, en e-bike, en canoa y con raquetas de nieve. Reserva directa y ayuda por WhatsApp.',
      h1: 'Descubre los Abruzos con quien vive aquí', lead: (s, e) => `Montañas, pueblos medievales y la costa del Adriático, a una hora de distancia. Somos una central de reservas local: ${s} alojamientos y ${e} experiencias con guías y socios de la zona, reservados directamente con nosotros.`,
      msg: 'Hola, me gustaría organizar unas vacaciones en los Abruzos.', chi: '¿Quién viaja?',
      pubblici: [['Parejas', 'Suites con jacuzzi privado, un spa privado para dos, la puesta de sol en Rocca Calascio y catas de Montepulciano.'], ['Familias', 'Apartamentos cerca de la playa, piscinas con zona infantil, canoa desde los 2 años y gargantas fáciles en la Majella.'], ['Grupos y empresas', 'Varios alojamientos cercanos, actividades guiadas al aire libre y una sola persona de contacto desde la primera consulta hasta la salida.']],
      dove: 'Adónde ir', dormire: 'Dónde alojarse', tutte: n => `Los ${n} alojamientos`, esp: 'Experiencias', tutteE: 'Todas las experiencias',
      regalo: 'Regala los Abruzos', regaloP: 'Bonos regalo para una noche en suite, el spa privado o una estancia, comprados online.', vedi: 'Ver los bonos' },
    soggiorni: { titolo: 'Dónde alojarse en los Abruzos: hoteles y apartamentos', desc: n => `${n} alojamientos en los Abruzos con reserva directa: un resort para parejas con spa privado, suites en el campo y apartamentos junto al mar en Pescara y Francavilla.`,
      h1: 'Dónde alojarse en los Abruzos', lead: 'Desde un resort para parejas con spa privado en las colinas hasta apartamentos a pocos pasos de la playa. Reserva directamente con quien los gestiona.', msg: 'Hola, busco alojamiento en los Abruzos. Fechas y número de personas: ' },
    esperienze: { titolo: 'Qué hacer en los Abruzos: senderismo, e-bike, canoa y raquetas de nieve', desc: 'Experiencias guiadas en los Abruzos: e-bike en la Majella, canoa en el Tirino, raquetas de nieve en el Gran Sasso, paseos a caballo en la Costa de los Trabocchi y un spa privado.',
      h1: 'Qué hacer en los Abruzos', lead: 'Experiencias con guías y socios locales, en la montaña, en el campo y junto al mar. Los precios se ven antes de reservar.', msg: 'Hola, me gustaría reservar una experiencia: ' },
    localita: { titolo: 'Adónde ir en los Abruzos: destinos', desc: 'Gran Sasso, Majella, valle del Tirino, Parque Nacional de los Abruzos, Costa de los Trabocchi, Pescara y las colinas: qué hacer y dónde alojarse en cada zona.',
      h1: 'Adónde ir en los Abruzos', lead: 'Siete zonas del Gran Sasso al mar, cada una con experiencias para reservar y alojamientos.', titoloL: n => `${n}: qué hacer y dónde alojarse`,
      cosa: 'Qué hacer', guide: 'Guías de viaje (en italiano)', msg: n => `Hola, me gustaría visitar ${n}.` },
    regalo: { titolo: 'Bonos regalo en los Abruzos: suites, spa privado y estancias', desc: 'Regala los Abruzos: bonos para una noche en suite, el spa privado o una estancia en los alojamientos Halanus. Compra online, el bono llega por email.', msg: 'Hola, tengo una pregunta sobre los bonos regalo.' },
    s: { titolo: (n, t, c) => `${n} · ${t} en ${c}, Abruzos`, desc: (n, t, c, b) => `${n}, ${t.toLowerCase()} en ${c}: ${b}.`, servizi: 'Servicios', info: 'Información útil', indirizzo: 'Dirección',
      checkin: x => `desde las ${x}`, checkout: x => `hasta las ${x}`, animali: 'Mascotas', prenota: 'Reserva o pide información', prenotaP: 'Reservas directamente con quien gestiona el alojamiento.',
      disp: 'Ver disponibilidad y precios', vicino: 'Experiencias en la zona', msg: n => `Hola, me gustaría información sobre ${n}.` },
    e: { desc: (t, c, b) => `${t} en ${c}: ${b}.`, breve: 'En resumen', dove: 'Dónde', ritrovo: 'punto de encuentro', durata: 'Duración', eta: 'Edad', organizza: 'Organiza', comprende: 'Incluye',
      date: 'Próximas fechas', dateNota: 'Fechas programadas: la disponibilidad se confirma al reservar.', prenota: 'Reserva o pide información', online: 'Ver fechas y reservar', dormire: 'Dónde alojarse cerca', msg: t => `Hola, me gustaría información sobre: ${t}.` },
    italiano: '(en italiano)',
    piede: { desc: 'Hoteles, apartamentos y experiencias guiadas en los Abruzos (Italia), reservados directamente con anfitriones y guías locales.', tel: 'Teléfono', privacy: 'Privacidad y cookies', esplora: 'Explorar', gestionale: 'Sistema de reservas' },
    cookie: { testo: 'Usamos cookies técnicas necesarias para el sitio. Con tu consentimiento usamos también Google Analytics para estadísticas anónimas de visitas.', privacy: 'Privacidad y cookies', no: 'Rechazar', si: 'Aceptar' },
    buoni: { h1: 'Regala los Abruzos', lead: 'Bonos regalo para una noche en suite, el spa privado o una estancia en nuestros alojamientos. Lo eliges y lo pagas online; llega por email con su número y quien lo recibe lo usa cuando quiera, dentro de su validez.',
      come: 'Cómo funciona', passi: ['<b>Elige el bono</b><br>Entre los que están a la venta aquí abajo, con contenido, validez y condiciones.', '<b>Paga online</b><br>El pago es seguro y el bono es válido al momento.', '<b>Llega por email</b><br>Con su número, para imprimir o reenviar con tu mensaje.', '<b>Se usa en el alojamiento</b><br>Quien lo recibe reserva indicando el número del bono.'],
      di: 'Bonos regalo', tutti: 'Ver y comprar los bonos', regala: 'Regalar', carica: 'Cargando los bonos a la venta…', nessuno: 'Ahora mismo no hay bonos a la venta online para este alojamiento: pregúntanos y lo preparamos nosotros.',
      valore: 'valor', da: 'de', a: 'a', importo: 'Importe a elegir', domande: '¿Preguntas sobre los bonos?', paga: 'El pago y el envío del bono los gestiona el sistema de reservas de los alojamientos (páginas en italiano).', briciola: 'Bonos regalo' },
  },
  fr: {
    locale: 'fr-FR', og: 'fr_FR', menu: 'Menu principal', lingua: 'Langue', casa: 'Accueil',
    nav: { soggiorni: 'Hébergements', esperienze: 'Expériences', localita: 'Destinations', regalo: 'Bons cadeaux' },
    tipi: { hotel: 'Hôtel', affittacamere: 'Chambres d\'hôtes', appartamento: 'Appartements', residence: 'Résidence', agriturismo: 'Agritourisme' },
    da: n => `à partir de ${n} €`, bambini: n => `enfants ${n} €`, prossima: 'Prochaine date',
    wa: 'Écrivez-nous sur WhatsApp', chiama: 'Appelez le', email: 'Écrivez-nous un e-mail', scrivici: 'Écrivez-nous en français, en anglais ou en italien', ogni: 'tous les jours', alle: 'à',
    nota: 'La réservation en ligne et les guides de voyage sont en italien : écrivez-nous en français ou en anglais et nous vous aidons pour tout.',
    home: { titolo: 'Vacances dans les Abruzzes : où dormir et expériences guidées', desc: 'Hôtels et appartements dans les Abruzzes (Italie), randonnées, e-bike, canoë et raquettes avec des guides locaux. Réservation directe, aide sur WhatsApp.',
      h1: 'Découvrez les Abruzzes avec ceux qui y vivent', lead: (s, e) => `Montagnes, villages médiévaux et côte adriatique, à une heure les uns des autres. Nous sommes une centrale de réservation locale : ${s} hébergements et ${e} expériences avec des guides et partenaires du territoire, réservés directement auprès de nous.`,
      msg: 'Bonjour, je voudrais organiser des vacances dans les Abruzzes.', chi: 'Qui voyage ?',
      pubblici: [['Couples', 'Suites avec jacuzzi privé, un spa privatif pour deux, le coucher du soleil à Rocca Calascio et des dégustations de Montepulciano.'], ['Familles', 'Appartements près de la plage, piscines avec espace enfants, canoë dès 2 ans et gorges faciles dans la Majella.'], ['Groupes et entreprises', 'Plusieurs hébergements proches, des activités guidées en plein air et un seul interlocuteur de la première demande au départ.']],
      dove: 'Où aller', dormire: 'Où dormir', tutte: n => `Les ${n} hébergements`, esp: 'Expériences', tutteE: 'Toutes les expériences',
      regalo: 'Offrez les Abruzzes', regaloP: 'Bons cadeaux pour une nuit en suite, le spa privatif ou un séjour, achetés en ligne.', vedi: 'Voir les bons' },
    soggiorni: { titolo: 'Où dormir dans les Abruzzes : hôtels et appartements', desc: n => `${n} hébergements dans les Abruzzes en réservation directe : un resort pour couples avec spa privatif, des suites à la campagne et des appartements au bord de la mer à Pescara et Francavilla.`,
      h1: 'Où dormir dans les Abruzzes', lead: 'D\'un resort pour couples avec spa privatif dans les collines à des appartements à deux pas de la plage. Réservez directement auprès de ceux qui les gèrent.', msg: 'Bonjour, je cherche un hébergement dans les Abruzzes. Dates et nombre de personnes : ' },
    esperienze: { titolo: 'Que faire dans les Abruzzes : randonnée, e-bike, canoë et raquettes', desc: 'Expériences guidées dans les Abruzzes : e-bike dans la Majella, canoë sur le Tirino, raquettes au Gran Sasso, balades à cheval sur la Côte des Trabocchi et spa privatif.',
      h1: 'Que faire dans les Abruzzes', lead: 'Des expériences avec des guides et partenaires locaux, à la montagne, à la campagne et au bord de la mer. Les prix sont affichés avant la réservation.', msg: 'Bonjour, je voudrais réserver une expérience : ' },
    localita: { titolo: 'Où aller dans les Abruzzes : destinations', desc: 'Gran Sasso, Majella, vallée du Tirino, Parc national des Abruzzes, Côte des Trabocchi, Pescara et les collines : que faire et où dormir dans chaque région.',
      h1: 'Où aller dans les Abruzzes', lead: 'Sept régions du Gran Sasso à la mer, chacune avec des expériences à réserver et des hébergements.', titoloL: n => `${n} : que faire et où dormir`,
      cosa: 'Que faire', guide: 'Guides de voyage (en italien)', msg: n => `Bonjour, je voudrais visiter : ${n}.` },
    regalo: { titolo: 'Bons cadeaux dans les Abruzzes : suites, spa privatif et séjours', desc: 'Offrez les Abruzzes : bons pour une nuit en suite, le spa privatif ou un séjour dans les hébergements Halanus. Achat en ligne, le bon arrive par e-mail.', msg: 'Bonjour, j\'ai une question sur les bons cadeaux.' },
    s: { titolo: (n, t, c) => `${n} · ${t} à ${c}, Abruzzes`, desc: (n, t, c, b) => `${n}, ${t.toLowerCase()} à ${c} : ${b}.`, servizi: 'Services', info: 'Informations pratiques', indirizzo: 'Adresse',
      checkin: x => `à partir de ${x}`, checkout: x => `avant ${x}`, animali: 'Animaux', prenota: 'Réserver ou demander des informations', prenotaP: 'Vous réservez directement auprès de ceux qui gèrent l\'hébergement.',
      disp: 'Voir disponibilités et prix', vicino: 'Expériences à proximité', msg: n => `Bonjour, je voudrais des informations sur ${n}.` },
    e: { desc: (t, c, b) => `${t} à ${c} : ${b}.`, breve: 'En bref', dove: 'Où', ritrovo: 'rendez-vous', durata: 'Durée', eta: 'Âge', organizza: 'Organisé par', comprende: 'Inclus',
      date: 'Prochaines dates', dateNota: 'Dates programmées : la disponibilité est confirmée à la réservation.', prenota: 'Réserver ou demander des informations', online: 'Voir les dates et réserver', dormire: 'Où dormir à proximité', msg: t => `Bonjour, je voudrais des informations sur : ${t}.` },
    italiano: '(en italien)',
    piede: { desc: 'Hôtels, appartements et expériences guidées dans les Abruzzes (Italie), réservés directement auprès d\'hôtes et de guides locaux.', tel: 'Téléphone', privacy: 'Confidentialité et cookies', esplora: 'Explorer', gestionale: 'Système de réservation' },
    cookie: { testo: 'Nous utilisons des cookies techniques nécessaires au site. Avec votre accord, nous utilisons aussi Google Analytics pour des statistiques de visite anonymes.', privacy: 'Confidentialité et cookies', no: 'Refuser', si: 'Accepter' },
    buoni: { h1: 'Offrez les Abruzzes', lead: 'Bons cadeaux pour une nuit en suite, le spa privatif ou un séjour dans nos hébergements. Vous le choisissez et le payez en ligne ; il arrive par e-mail avec son numéro et s\'utilise quand on veut, dans sa durée de validité.',
      come: 'Comment ça marche', passi: ['<b>Choisissez le bon</b><br>Parmi ceux en vente ci-dessous, avec contenu, validité et conditions.', '<b>Payez en ligne</b><br>Le paiement est sécurisé et le bon est valable immédiatement.', '<b>Il arrive par e-mail</b><br>Avec son numéro, à imprimer ou à transférer avec votre message.', '<b>Il s\'utilise sur place</b><br>Le bénéficiaire réserve en indiquant le numéro du bon.'],
      di: 'Bons cadeaux', tutti: 'Voir et acheter les bons', regala: 'Offrir', carica: 'Chargement des bons en vente…', nessuno: 'Aucun bon n\'est en vente en ligne pour cet hébergement en ce moment : demandez-nous et nous le préparons.',
      valore: 'valeur', da: 'de', a: 'à', importo: 'Montant au choix', domande: 'Des questions sur les bons ?', paga: 'Le paiement et l\'envoi du bon sont gérés par le système de réservation des hébergements (pages en italien).', briciola: 'Bons cadeaux' },
  },
  de: {
    locale: 'de-DE', og: 'de_DE', menu: 'Hauptmenü', lingua: 'Sprache', casa: 'Startseite',
    nav: { soggiorni: 'Unterkünfte', esperienze: 'Erlebnisse', localita: 'Reiseziele', regalo: 'Gutscheine' },
    tipi: { hotel: 'Hotel', affittacamere: 'Gästezimmer', appartamento: 'Ferienwohnungen', residence: 'Residence', agriturismo: 'Agriturismo' },
    da: n => `ab ${n} €`, bambini: n => `Kinder ${n} €`, prossima: 'Nächster Termin',
    wa: 'Schreiben Sie uns auf WhatsApp', chiama: 'Anrufen:', email: 'E-Mail schreiben', scrivici: 'Schreiben Sie uns auf Deutsch, Englisch oder Italienisch', ogni: 'täglich', alle: 'bis',
    nota: 'Die Online-Buchung und die Reiseführer sind auf Italienisch: Schreiben Sie uns auf Deutsch oder Englisch, wir helfen Ihnen gern bei allem.',
    home: { titolo: 'Urlaub in den Abruzzen: Unterkünfte und geführte Erlebnisse', desc: 'Hotels und Ferienwohnungen in den Abruzzen (Italien) sowie geführte Wanderungen, E-Bike-, Kanu- und Schneeschuhtouren mit lokalen Partnern. Direkt buchen, Hilfe per WhatsApp.',
      h1: 'Die Abruzzen entdecken – mit den Menschen, die hier leben', lead: (s, e) => `Berge, mittelalterliche Dörfer und die Adriaküste, nur eine Stunde voneinander entfernt. Wir sind eine lokale Buchungszentrale: ${s} Unterkünfte und ${e} Erlebnisse mit Guides und Partnern aus der Region, direkt bei uns gebucht.`,
      msg: 'Guten Tag, ich möchte einen Urlaub in den Abruzzen planen.', chi: 'Wer reist?',
      pubblici: [['Paare', 'Suiten mit eigenem Whirlpool, ein privates Spa für zwei, Sonnenuntergang in Rocca Calascio und Montepulciano-Weinproben.'], ['Familien', 'Ferienwohnungen nahe am Strand, Pools mit Kinderbereich, Kanufahren ab 2 Jahren und leichte Schluchten in der Majella.'], ['Gruppen und Firmen', 'Mehrere Unterkünfte nah beieinander, geführte Outdoor-Aktivitäten und ein einziger Ansprechpartner von der ersten Anfrage bis zur Abreise.']],
      dove: 'Reiseziele', dormire: 'Unterkünfte', tutte: n => `Alle ${n} Unterkünfte`, esp: 'Erlebnisse', tutteE: 'Alle Erlebnisse',
      regalo: 'Die Abruzzen verschenken', regaloP: 'Gutscheine für eine Nacht in der Suite, das private Spa oder einen Aufenthalt, online gekauft.', vedi: 'Zu den Gutscheinen' },
    soggiorni: { titolo: 'Unterkünfte in den Abruzzen: Hotels und Ferienwohnungen', desc: n => `${n} Unterkünfte in den Abruzzen zum direkten Buchen: ein Resort für Paare mit privatem Spa, Suiten auf dem Land und Ferienwohnungen am Meer in Pescara und Francavilla.`,
      h1: 'Unterkünfte in den Abruzzen', lead: 'Vom Resort für Paare mit privatem Spa in den Hügeln bis zur Ferienwohnung wenige Schritte vom Strand. Direkt bei den Gastgebern buchen.', msg: 'Guten Tag, ich suche eine Unterkunft in den Abruzzen. Reisedaten und Personenzahl: ' },
    esperienze: { titolo: 'Erlebnisse in den Abruzzen: Wandern, E-Bike, Kanu und Schneeschuh', desc: 'Geführte Erlebnisse in den Abruzzen: E-Bike in der Majella, Kanu auf dem Tirino, Schneeschuhwandern am Gran Sasso, Reiten an der Trabocchi-Küste und ein privates Spa.',
      h1: 'Erlebnisse in den Abruzzen', lead: 'Erlebnisse mit lokalen Guides und Partnern – in den Bergen, auf dem Land und am Meer. Die Preise sehen Sie vor der Buchung.', msg: 'Guten Tag, ich möchte ein Erlebnis buchen: ' },
    localita: { titolo: 'Reiseziele in den Abruzzen', desc: 'Gran Sasso, Majella, Tirino-Tal, Nationalpark Abruzzen, Trabocchi-Küste, Pescara und das Hügelland: Erlebnisse und Unterkünfte in jeder Region.',
      h1: 'Reiseziele in den Abruzzen', lead: 'Sieben Regionen vom Gran Sasso bis ans Meer, jede mit buchbaren Erlebnissen und Unterkünften.', titoloL: n => `${n}: Erlebnisse und Unterkünfte`,
      cosa: 'Erlebnisse', guide: 'Reiseführer (auf Italienisch)', msg: n => `Guten Tag, ich möchte gern hierhin: ${n}.` },
    regalo: { titolo: 'Gutscheine für die Abruzzen: Suiten, privates Spa und Aufenthalte', desc: 'Die Abruzzen verschenken: Gutscheine für eine Nacht in der Suite, das private Spa oder einen Aufenthalt in den Halanus-Unterkünften. Online kaufen, der Gutschein kommt per E-Mail.', msg: 'Guten Tag, ich habe eine Frage zu den Gutscheinen.' },
    s: { titolo: (n, t, c) => `${n} · ${t} in ${c}, Abruzzen`, desc: (n, t, c, b) => `${n}, ${t} in ${c}: ${b}.`, servizi: 'Ausstattung', info: 'Gut zu wissen', indirizzo: 'Adresse',
      checkin: x => `ab ${x} Uhr`, checkout: x => `bis ${x} Uhr`, animali: 'Haustiere', prenota: 'Buchen oder Informationen anfragen', prenotaP: 'Sie buchen direkt bei den Gastgebern der Unterkunft.',
      disp: 'Verfügbarkeit und Preise ansehen', vicino: 'Erlebnisse in der Nähe', msg: n => `Guten Tag, ich hätte gern Informationen zu ${n}.` },
    e: { desc: (t, c, b) => `${t} in ${c}: ${b}.`, breve: 'Auf einen Blick', dove: 'Wo', ritrovo: 'Treffpunkt', durata: 'Dauer', eta: 'Alter', organizza: 'Veranstalter', comprende: 'Inklusive',
      date: 'Nächste Termine', dateNota: 'Geplante Termine: Die Verfügbarkeit wird bei der Buchung bestätigt.', prenota: 'Buchen oder Informationen anfragen', online: 'Termine ansehen und buchen', dormire: 'Unterkünfte in der Nähe', msg: t => `Guten Tag, ich hätte gern Informationen zu: ${t}.` },
    italiano: '(auf Italienisch)',
    piede: { desc: 'Hotels, Ferienwohnungen und geführte Erlebnisse in den Abruzzen (Italien), direkt bei Gastgebern und Guides vor Ort gebucht.', tel: 'Telefon', privacy: 'Datenschutz und Cookies', esplora: 'Entdecken', gestionale: 'Buchungssystem' },
    cookie: { testo: 'Wir verwenden technische Cookies, die die Website benötigt. Mit Ihrer Zustimmung nutzen wir außerdem Google Analytics für anonyme Besuchsstatistiken.', privacy: 'Datenschutz und Cookies', no: 'Ablehnen', si: 'Akzeptieren' },
    buoni: { h1: 'Die Abruzzen verschenken', lead: 'Gutscheine für eine Nacht in der Suite, das private Spa oder einen Aufenthalt in unseren Unterkünften. Online auswählen und bezahlen; der Gutschein kommt mit seiner Nummer per E-Mail und kann innerhalb der Gültigkeit jederzeit eingelöst werden.',
      come: 'So funktioniert es', passi: ['<b>Gutschein wählen</b><br>Aus den unten angebotenen, mit Inhalt, Gültigkeit und Bedingungen.', '<b>Online bezahlen</b><br>Sichere Zahlung, der Gutschein ist sofort gültig.', '<b>Kommt per E-Mail</b><br>Mit seiner Nummer, zum Ausdrucken oder Weiterleiten mit Ihrer Nachricht.', '<b>Einlösen vor Ort</b><br>Die beschenkte Person bucht unter Angabe der Gutscheinnummer.'],
      di: 'Gutscheine', tutti: 'Gutscheine ansehen und kaufen', regala: 'Verschenken', carica: 'Gutscheine werden geladen…', nessuno: 'Für diese Unterkunft sind gerade keine Gutscheine online erhältlich: Fragen Sie uns, wir stellen einen für Sie aus.',
      valore: 'Wert', da: 'von', a: 'bis', importo: 'Betrag nach Wahl', domande: 'Fragen zu den Gutscheinen?', paga: 'Zahlung und Versand des Gutscheins übernimmt das Buchungssystem der Unterkünfte (Seiten auf Italienisch).', briciola: 'Gutscheine' },
  },
};
const GT = {
  en: { nav: 'Travel guides', titolo: 'Abruzzo travel guides: hiking, villages and the sea', desc: 'Practical guides to Abruzzo checked against official sources: canoeing on the Tirino, a romantic weekend, winter snow and snowshoeing, and more.',
    h1: 'Abruzzo travel guides', lead: 'Practical guides written by our editorial team and checked against official sources, to help you plan your trip.', altre: 'More guides (in Italian)',
    inBreve: 'At a glance', indice: 'In this guide', faq: 'Frequently asked questions', fonti: 'Sources', fontiNota: d => `Information checked against these sources on ${d}. Opening hours, prices and openings change: always check before you go.`,
    aggiornata: 'Updated', lettura: n => `${n} min read`, autore: 'ViaggiAbruzzo editorial team', foto: 'Photo', cta: 'Want to plan the trip?', ctaP: 'We help you choose where to stay and book the experiences in this guide.',
    prenota: 'To book with this guide', esperienza: 'Experience', dormire: 'Where to stay', piu: 'More guides', msg: t => `Hello, I read the guide “${t}” and would like some information.` },
  es: { nav: 'Guías', titolo: 'Guías de viaje de los Abruzos: senderismo, pueblos y mar', desc: 'Guías prácticas de los Abruzos contrastadas con fuentes oficiales: canoa en el Tirino, un fin de semana romántico, nieve y raquetas en invierno y mucho más.',
    h1: 'Guías de viaje de los Abruzos', lead: 'Guías prácticas escritas por nuestra redacción y contrastadas con las fuentes oficiales, para organizar tu viaje.', altre: 'Más guías (en italiano)',
    inBreve: 'En resumen', indice: 'En esta guía', faq: 'Preguntas frecuentes', fonti: 'Fuentes', fontiNota: d => `Información comprobada en estas fuentes el ${d}. Horarios, precios y aperturas cambian: compruébalos siempre antes de salir.`,
    aggiornata: 'Actualizada el', lettura: n => `${n} min de lectura`, autore: 'Redacción de ViaggiAbruzzo', foto: 'Foto', cta: '¿Quieres organizar el viaje?', ctaP: 'Te ayudamos a elegir dónde alojarte y a reservar las experiencias de esta guía.',
    prenota: 'Para reservar con esta guía', esperienza: 'Experiencia', dormire: 'Dónde alojarse', piu: 'Más guías', msg: t => `Hola, he leído la guía «${t}» y me gustaría información.` },
  fr: { nav: 'Guides', titolo: 'Guides de voyage des Abruzzes : randonnée, villages et mer', desc: 'Des guides pratiques sur les Abruzzes vérifiés auprès des sources officielles : canoë sur le Tirino, week-end en amoureux, neige et raquettes en hiver, et plus encore.',
    h1: 'Guides de voyage des Abruzzes', lead: 'Des guides pratiques rédigés par notre équipe et vérifiés auprès des sources officielles, pour préparer votre voyage.', altre: 'Autres guides (en italien)',
    inBreve: 'En bref', indice: 'Dans ce guide', faq: 'Questions fréquentes', fonti: 'Sources', fontiNota: d => `Informations vérifiées auprès de ces sources le ${d}. Horaires, prix et ouvertures changent : vérifiez-les toujours avant de partir.`,
    aggiornata: 'Mis à jour le', lettura: n => `${n} min de lecture`, autore: 'Rédaction ViaggiAbruzzo', foto: 'Photo', cta: 'Vous voulez organiser le voyage ?', ctaP: 'Nous vous aidons à choisir où dormir et à réserver les expériences de ce guide.',
    prenota: 'À réserver avec ce guide', esperienza: 'Expérience', dormire: 'Où dormir', piu: 'Autres guides', msg: t => `Bonjour, j'ai lu le guide « ${t} » et je voudrais des informations.` },
  de: { nav: 'Reiseführer', titolo: 'Reiseführer Abruzzen: Wandern, Dörfer und Meer', desc: 'Praktische Reiseführer zu den Abruzzen, geprüft anhand offizieller Quellen: Kanu auf dem Tirino, ein romantisches Wochenende, Schnee und Schneeschuhwandern im Winter und mehr.',
    h1: 'Reiseführer Abruzzen', lead: 'Praktische Reiseführer unserer Redaktion, geprüft anhand offizieller Quellen, für die Planung Ihrer Reise.', altre: 'Weitere Reiseführer (auf Italienisch)',
    inBreve: 'Auf einen Blick', indice: 'In diesem Reiseführer', faq: 'Häufige Fragen', fonti: 'Quellen', fontiNota: d => `Informationen am ${d} anhand dieser Quellen geprüft. Öffnungszeiten, Preise und Öffnungen ändern sich: Prüfen Sie sie immer vor der Abreise.`,
    aggiornata: 'Aktualisiert am', lettura: n => `${n} Min. Lesezeit`, autore: 'Redaktion ViaggiAbruzzo', foto: 'Foto', cta: 'Möchten Sie die Reise planen?', ctaP: 'Wir helfen Ihnen bei der Wahl der Unterkunft und buchen die Erlebnisse aus diesem Reiseführer.',
    prenota: 'Mit diesem Reiseführer buchen', esperienza: 'Erlebnis', dormire: 'Unterkunft', piu: 'Weitere Reiseführer', msg: t => `Guten Tag, ich habe den Reiseführer „${t}“ gelesen und hätte gern Informationen.` },
};
for (const l of LINGUE) DIZ[l].nav.guide = GT[l].nav;
export const DIZIONARIO = DIZ;

// ---------- contenuti tradotti ----------
const TRAD = Object.fromEntries(LINGUE.map(l => { const f = new URL(`./dati/traduzioni/${l}.json`, import.meta.url); return [l, existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {}]; }));
// guide tradotte: dati/traduzioni/guide/<lingua>/<id>.json (titolo, sottotitolo, descrizione, categoria, fotoAlt, inBreve, faq [{d, r}], corpo in markdown)
const TRAD_GUIDE = Object.fromEntries(LINGUE.map(l => { const d = new URL(`./dati/traduzioni/guide/${l}/`, import.meta.url);
  return [l, existsSync(d) ? Object.fromEntries(readdirSync(d).filter(f => f.endsWith('.json')).map(f => [f.slice(0, -5), JSON.parse(readFileSync(new URL(f, d), 'utf8'))])) : {}]; }));
export const guidaTradotta = (l, id) => (TRAD_GUIDE[l] || {})[id] || null;
// hreflang di una guida: solo le lingue in cui esiste
export const altIndiceGuide = () => Object.fromEntries(TUTTE.filter(l => l === 'it' || Object.keys(TRAD_GUIDE[l] || {}).length).map(l => [l, PERCORSI[l].guide]));
export const altGuida = id => Object.fromEntries(TUTTE.filter(l => l === 'it' || guidaTradotta(l, id)).map(l => [l, PERCORSI[l].g(id)]));
const voce = (l, tipo, id) => ((TRAD[l] || {})[tipo] || {})[id] || ((TRAD.en || {})[tipo] || {})[id] || {};
const campo = (l, tipo, id, k, it) => { const v = ((TRAD[l] || {})[tipo] || {})[id]; if (v && v[k] != null && v[k] !== '') return v[k]; const e = ((TRAD.en || {})[tipo] || {})[id]; return e && e[k] != null && e[k] !== '' ? e[k] : it; };
export const traduzioniMancanti = () => {
  const out = [];
  for (const l of LINGUE) for (const t of ['strutture', 'esperienze', 'localita']) if (!TRAD[l][t]) out.push(`${l}: ${t}`);
  return out;
};

// ---------- testata, piede e banner di ogni lingua (usati da pagina() in seo.mjs) ----------
export const CSS_LINGUE = `.lingue{display:flex;gap:4px;flex-wrap:wrap;font-size:13px;margin:0}.lingue a{color:#fff;opacity:.8;text-decoration:none;padding:2px 6px;border-radius:6px}.lingue a:hover{opacity:1;text-decoration:underline}.lingue a[aria-current]{opacity:1;font-weight:700;background:rgba(255,255,255,.15)}`;
export const selettore = (lingua, alts = {}) => `<nav class="lingue" aria-label="${h(lingua === 'it' ? 'Lingua' : DIZ[lingua].lingua)}">${TUTTE.map(l => `<a href="${h(alts[l] || PERCORSI[l].home)}" hreflang="${l}" lang="${l}"${l === lingua ? ' aria-current="true"' : ''} title="${h(NOMI[l])}">${l.toUpperCase()}</a>`).join('')}</nav>`;
export const vociMenu = l => ['soggiorni', 'esperienze', 'localita', ...(Object.keys(TRAD_GUIDE[l] || {}).length ? ['guide'] : []), 'regalo'];
export const navLingua = (lingua, attivo) => { const T = DIZ[lingua], P = PERCORSI[lingua];
  return vociMenu(lingua).map(k => `<a href="${P[k]}"${attivo === k ? ' aria-current="page"' : ''}>${h(T.nav[k])}</a>`).join(''); };
export const bannerLingua = (lingua, BANNER) => { const C = DIZ[lingua].cookie;
  return BANNER.replace('Usiamo cookie tecnici, necessari al sito. Con il tuo consenso usiamo anche Google Analytics per statistiche anonime sulle visite.', C.testo).replace('Privacy e cookie', C.privacy).replace('>Rifiuta<', `>${C.no}<`).replace('>Accetta<', `>${C.si}<`); };

// ---------- pagine ----------
export function costruisciLingue({ U, ld, briciole, pagina, S, E, G, tel, wa, orari, cifre, telFmt, waUrl, EMAIL, OGGI, SITO, ORG }) {
  const pick = (list, ids) => ids.map(id => list.find(x => x.id === id)).filter(Boolean);
  const giorno = (l, s) => maiusc(new Intl.DateTimeFormat(DIZ[l].locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(s + 'T12:00:00Z')));
  const llms = [];

  for (const l of LINGUE) {
    const T = DIZ[l], P = PERCORSI[l];
    const ore = orari ? orari.replace('tutti i giorni', T.ogni).replace(/\s*[–-]\s*/, ` ${T.alle} `) : '';
    const contatti = msg => `<div class="cta">${wa ? `<a class="btn wa" href="${h(waUrl(wa, msg))}" target="_blank" rel="noopener">${h(T.wa)}</a>` : ''}${tel ? `<a class="btn sec" href="tel:+39${cifre(tel)}">${h(T.chiama)} +39 ${h(telFmt(tel))}</a>` : ''}<a class="btn sec" href="mailto:${EMAIL}">${h(T.email)}</a></div><p class="crumbs">${h(T.scrivici)}${ore ? ` · ${h(ore)}` : ''}.</p>`;
    const nota = `<p class="crumbs">${h(T.nota)}</p>`;
    const prezzo = e => e.prezzo > 0 ? `${T.da(e.prezzo)}${e.prezzoBambini > 0 ? ` · ${T.bambini(e.prezzoBambini)}` : ''}` : '';
    const nomeE = e => campo(l, 'esperienze', e.id, 'titolo', e.titolo);
    const breveE = e => campo(l, 'esperienze', e.id, 'breve', e.breve);
    const breveS = s => campo(l, 'strutture', s.id, 'breve', s.breve);
    const loc = x => [campo(l, 'localita', x.id, 'nome', x.nome), campo(l, 'localita', x.id, 'lead', x.lead)];
    const cardS = s => `<article class="card"><div class="meta">${h(T.tipi[s.tipo] || s.tipo)} · ${h(s.comune)}</div><h3><a class="tit" href="${P.s(s.id)}">${h(s.nome)}</a></h3><p>${h(breveS(s))}</p></article>`;
    const cardE = e => { const next = prossimeDate(e, OGGI, 60)[0];
      return `<article class="card"><div class="meta">${h(e.comune)}${prezzo(e) ? ` · ${h(prezzo(e))}` : ''}</div><h3><a class="tit" href="${P.e(e.id)}">${h(nomeE(e))}</a></h3><p>${h(breveE(e))}</p>${next ? `<p><b>${h(T.prossima)}:</b> ${h(giorno(l, next.data))}</p>` : ''}</article>`; };
    const cardL = x => { const [n, d] = loc(x); return `<article class="card"><h3><a class="tit" href="${P.l(x.id)}">${h(n)}</a></h3><p>${h(d)}</p></article>`; };
    const crumbs = voci => `<p class="crumbs">${voci.map(([n, p], i) => i < voci.length - 1 ? `<a href="${p}">${h(n)}</a>` : h(n)).join(' › ')}</p>`;
    const titolo = t => `${t} | ${SITO}`;
    const pag = o => pagina({ lingua: l, css: CSS_SPUNTI + (o.css || ''), ...o });

    // home
    pag({ path: P.home, alts: alternati('home'), titolo: titolo(T.home.titolo), desc: T.home.desc,
      corpo: `<h1>${h(T.home.h1)}</h1><p class="lead">${h(T.home.lead(S.length, E.length))}</p>
${contatti(T.home.msg)}${nota}
<h2>${h(T.home.chi)}</h2><div class="griglia">${T.home.pubblici.map(([t, d]) => `<article class="card"><h3>${h(t)}</h3><p>${h(d)}</p></article>`).join('')}</div>
<h2>${h(T.home.dove)}</h2><div class="griglia">${LOCALITA.map(cardL).join('')}</div>
<h2>${h(T.home.dormire)}</h2><div class="griglia">${pick(S, ['hotel-halanus', 'agriexperience', 'halanus-a-mare', 'residenza-michetti']).map(cardS).join('')}</div><p><a href="${P.soggiorni}">${h(T.home.tutte(S.length))} →</a></p>
<h2>${h(T.home.esp)}</h2><div class="griglia">${E.slice(0, 6).map(cardE).join('')}</div><p><a href="${P.esperienze}">${h(T.home.tutteE)} →</a></p>
<h2>${h(T.home.regalo)}</h2><p>${h(T.home.regaloP)} <a href="${P.regalo}">${h(T.home.vedi)} →</a></p>`,
      schede: [ld({ '@type': 'WebPage', name: `${SITO} · ${NOMI[l]}`, url: U(P.home), inLanguage: l, about: { '@type': 'AdministrativeArea', name: 'Abruzzo' } })] });

    // alloggi
    pag({ path: P.soggiorni, alts: alternati('soggiorni'), attivo: 'soggiorni', titolo: titolo(T.soggiorni.titolo), desc: corto(T.soggiorni.desc(S.length)),
      corpo: `${crumbs([[T.casa, P.home], [T.nav.soggiorni, P.soggiorni]])}<h1>${h(T.soggiorni.h1)}</h1><p class="lead">${h(T.soggiorni.lead)}</p><div class="griglia">${S.map(cardS).join('')}</div>${contatti(T.soggiorni.msg)}`,
      schede: [ld({ '@type': 'ItemList', name: T.soggiorni.h1, itemListElement: S.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: U(P.s(s.id)), name: s.nome })) }), briciole([[T.casa, P.home], [T.nav.soggiorni, P.soggiorni]])] });

    for (const s of S) {
      const tipo = T.tipi[s.tipo] || s.tipo, descr = campo(l, 'strutture', s.id, 'descrizione', s.descrizione);
      const servizi = campo(l, 'strutture', s.id, 'servizi', s.servizi || []), animali = campo(l, 'strutture', s.id, 'animali', s.animali);
      const vicine = E.filter(e => e.zona === s.zona).slice(0, 3);
      const portale = `/#struttura=${encodeURIComponent(s.id)}`;
      pag({ path: P.s(s.id), alts: alternati('s', s.id), attivo: 'soggiorni', titolo: titolo(T.s.titolo(s.nome, tipo, s.comune)), desc: corto(T.s.desc(s.nome, tipo, s.comune, breveS(s))),
        corpo: `${crumbs([[T.casa, P.home], [T.nav.soggiorni, P.soggiorni], [s.nome, P.s(s.id)]])}
<h1>${h(s.nome)}</h1><p class="lead">${h(breveS(s))}</p>
<div class="cta"><a class="btn" href="${portale}" hreflang="it">${h(T.s.disp)}</a></div><p class="crumbs">${h(T.nota)}</p>
<div class="prosa">${paragrafi(descr)}</div>
${servizi.length ? `<h2>${h(T.s.servizi)}</h2><ul class="chips">${servizi.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : ''}
<h2>${h(T.s.info)}</h2><dl class="dati"><dt>${h(T.s.indirizzo)}</dt><dd>${h(s.indirizzo || s.comune)}</dd>${s.checkIn ? `<dt>Check-in</dt><dd>${h(T.s.checkin(s.checkIn))}</dd>` : ''}${s.checkOut ? `<dt>Check-out</dt><dd>${h(T.s.checkout(s.checkOut))}</dd>` : ''}${animali ? `<dt>${h(T.s.animali)}</dt><dd>${h(animali)}</dd>` : ''}</dl>
<h2>${h(T.s.prenota)}</h2><p>${h(T.s.prenotaP)}</p><div class="cta"><a class="btn" href="${portale}" hreflang="it">${h(T.s.disp)}</a></div>${contatti(T.s.msg(s.nome))}
${vicine.length ? `<h2>${h(T.s.vicino)}</h2><div class="griglia">${vicine.map(cardE).join('')}</div>` : ''}`,
        schede: [ld({ '@type': s.tipo === 'hotel' ? 'Hotel' : s.tipo === 'affittacamere' ? 'BedAndBreakfast' : 'LodgingBusiness', '@id': U(P.s(s.id) + '#struttura'), name: s.nome, url: U(P.s(s.id)), description: testo1(descr || breveS(s)),
          address: { '@type': 'PostalAddress', streetAddress: (s.indirizzo || '').split(',')[0], addressLocality: s.comune, addressRegion: 'Abruzzo', addressCountry: 'IT' },
          ...(s.checkIn ? { checkinTime: s.checkIn } : {}), ...(s.checkOut ? { checkoutTime: s.checkOut } : {}),
          amenityFeature: servizi.map(n => ({ '@type': 'LocationFeatureSpecification', name: n, value: true })), ...(tel ? { telephone: '+39' + cifre(tel) } : {}), image: U('/anteprima.jpg') }),
          briciole([[T.casa, P.home], [T.nav.soggiorni, P.soggiorni], [s.nome, P.s(s.id)]])] });
    }

    // esperienze
    pag({ path: P.esperienze, alts: alternati('esperienze'), attivo: 'esperienze', titolo: titolo(T.esperienze.titolo), desc: corto(T.esperienze.desc),
      corpo: `${crumbs([[T.casa, P.home], [T.nav.esperienze, P.esperienze]])}<h1>${h(T.esperienze.h1)}</h1><p class="lead">${h(T.esperienze.lead)}</p><div class="griglia">${E.map(cardE).join('')}</div>${contatti(T.esperienze.msg)}`,
      schede: [ld({ '@type': 'ItemList', name: T.esperienze.h1, itemListElement: E.map((e, i) => ({ '@type': 'ListItem', position: i + 1, url: U(P.e(e.id)), name: nomeE(e) })) }), briciole([[T.casa, P.home], [T.nav.esperienze, P.esperienze]])] });

    for (const e of E) {
      const t = nomeE(e), descr = campo(l, 'esperienze', e.id, 'descrizione', e.descrizione);
      const include = campo(l, 'esperienze', e.id, 'include', Array.isArray(e.include) ? e.include : (e.include ? [e.include] : []));
      const eta = campo(l, 'esperienze', e.id, 'eta', e.eta), ritrovo = campo(l, 'esperienze', e.id, 'ritrovo', e.ritrovo);
      const date = prossimeDate(e, OGGI, 60).slice(0, 8);
      const vicine = S.filter(s => s.zona === e.zona).slice(0, 3);
      const portale = `/#esperienza=${encodeURIComponent(e.id)}`;
      pag({ path: P.e(e.id), alts: alternati('e', e.id), attivo: 'esperienze', titolo: titolo(`${t} · ${e.comune}, ${l === 'en' ? 'Abruzzo' : l === 'es' ? 'Abruzos' : l === 'fr' ? 'Abruzzes' : 'Abruzzen'}`), desc: corto(T.e.desc(t, e.comune, breveE(e))),
        corpo: `${crumbs([[T.casa, P.home], [T.nav.esperienze, P.esperienze], [t, P.e(e.id)]])}
<h1>${h(t)}</h1><p class="lead">${h(breveE(e))}</p>${prezzo(e) ? `<p class="prezzo">${h(prezzo(e))}</p>` : ''}
<div class="cta"><a class="btn" href="${portale}" hreflang="it">${h(T.e.online)}</a></div><p class="crumbs">${h(T.nota)}</p>
<div class="prosa">${paragrafi(descr)}</div>
<h2>${h(T.e.breve)}</h2><dl class="dati"><dt>${h(T.e.dove)}</dt><dd>${h(e.comune)}${ritrovo ? ` · ${h(T.e.ritrovo)}: ${h(ritrovo)}` : ''}</dd>${e.durata ? `<dt>${h(T.e.durata)}</dt><dd>${durata(e.durata)}</dd>` : ''}${eta ? `<dt>${h(T.e.eta)}</dt><dd>${h(eta)}</dd>` : ''}${e.partner ? `<dt>${h(T.e.organizza)}</dt><dd>${h(e.partner)}</dd>` : ''}${include.length ? `<dt>${h(T.e.comprende)}</dt><dd>${h(include.join(', '))}</dd>` : ''}</dl>
${date.length ? `<h2>${h(T.e.date)}</h2><ul class="date">${date.map(d => `<li><b>${h(giorno(l, d.data))}</b>${h(d.orari.join(' · '))}</li>`).join('')}</ul><p class="crumbs">${h(T.e.dateNota)}</p>` : ''}
<h2>${h(T.e.prenota)}</h2><div class="cta"><a class="btn" href="${portale}" hreflang="it">${h(T.e.online)}</a></div>${contatti(T.e.msg(t))}
${vicine.length ? `<h2>${h(T.e.dormire)}</h2><div class="griglia">${vicine.map(cardS).join('')}</div>` : ''}`,
        schede: [ld({ '@type': 'TouristTrip', '@id': U(P.e(e.id) + '#esperienza'), name: t, url: U(P.e(e.id)), description: testo1(descr || breveE(e)), inLanguage: l,
          ...(e.partner ? { provider: { '@type': 'Organization', name: e.partner } } : {}), itinerary: { '@type': 'Place', name: e.comune, address: { '@type': 'PostalAddress', addressLocality: e.comune, addressRegion: 'Abruzzo', addressCountry: 'IT' } },
          ...(e.prezzo > 0 ? { offers: { '@type': 'Offer', price: e.prezzo, priceCurrency: 'EUR', url: U(P.e(e.id)) } } : {}) }),
          briciole([[T.casa, P.home], [T.nav.esperienze, P.esperienze], [t, P.e(e.id)]])] });
    }

    // destinazioni
    pag({ path: P.localita, alts: alternati('localita'), attivo: 'localita', titolo: titolo(T.localita.titolo), desc: corto(T.localita.desc),
      corpo: `${crumbs([[T.casa, P.home], [T.nav.localita, P.localita]])}<h1>${h(T.localita.h1)}</h1><p class="lead">${h(T.localita.lead)}</p><div class="griglia">${LOCALITA.map(cardL).join('')}</div>`,
      schede: [briciole([[T.casa, P.home], [T.nav.localita, P.localita]])] });
    for (const x of LOCALITA) {
      const [n, lead] = loc(x), gs = pick(G, x.guide), es = pick(E, x.esperienze);
      pag({ path: P.l(x.id), alts: alternati('l', x.id), attivo: 'localita', titolo: titolo(T.localita.titoloL(n)), desc: corto(lead),
        og: gs[0] ? { img: U(`/guide/img/${gs[0].id}-social.jpg`), alt: gs[0].fotoAlt } : {},
        corpo: `${crumbs([[T.casa, P.home], [T.nav.localita, P.localita], [n, P.l(x.id)]])}<h1>${h(n)}</h1><p class="lead">${h(lead)}</p>
${es.length ? `<h2>${h(T.localita.cosa)}</h2><div class="griglia">${es.map(cardE).join('')}</div>` : ''}
<h2>${h(T.home.dormire)}</h2><div class="griglia">${pick(S, x.strutture).slice(0, 6).map(cardS).join('')}</div>
${gs.length ? `<h2>${h(GT[l].nav)}</h2><ul>${gs.map(g => { const t = guidaTradotta(l, g.id); return t ? `<li><a href="${P.g(g.id)}">${h(t.titolo)}</a></li>` : `<li><a href="/guide/${g.id}" hreflang="it" lang="it">${h(g.titolo)}</a> ${h(T.italiano)}</li>`; }).join('')}</ul>` : ''}
${contatti(T.localita.msg(n))}`,
        schede: [ld({ '@type': 'TouristDestination', name: n, description: lead, url: U(P.l(x.id)), inLanguage: l, containedInPlace: { '@type': 'AdministrativeArea', name: 'Abruzzo' } }), briciole([[T.casa, P.home], [T.nav.localita, P.localita], [n, P.l(x.id)]])] });
    }

    // buoni regalo
    pag({ path: P.regalo, alts: alternati('regalo'), attivo: 'regalo', css: CSS_BUONI, titolo: titolo(T.regalo.titolo), desc: corto(T.regalo.desc),
      corpo: paginaBuoni(S, l, { contatti: contatti(T.regalo.msg), testi: T.buoni, home: [T.casa, P.home] }),
      schede: [briciole([[T.casa, P.home], [T.buoni.briciola, P.regalo]])] });


    // guide di viaggio tradotte
    const GTr = G.filter(g => guidaTradotta(l, g.id)), Gi = G.filter(g => !guidaTradotta(l, g.id)), K = GT[l];
    if (GTr.length) {
      const data = d => { const [y, m, dd] = String(d).split('-').map(Number); return y ? new Intl.DateTimeFormat(T.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, dd))) : String(d || ''); };
      // i link interni del testo (scritti con i percorsi italiani) portano alle pagine nella stessa lingua
      const linkLingua = t => String(t || '').replace(/\]\(\/(strutture|esperienze|localita|guide)\/([a-z0-9-]+)\)/g, (m, tipo, id) => {
        if (tipo === 'strutture') return `](${P.s(id)})`; if (tipo === 'esperienze') return `](${P.e(id)})`; if (tipo === 'localita') return `](${P.l(id)})`;
        return guidaTradotta(l, id) ? `](${P.g(id)})` : m; });
      const cardGT = g => { const t = guidaTradotta(l, g.id); return `<article class="card foto">${picture({ ...g, fotoAlt: t.fotoAlt || g.fotoAlt }, false, '(max-width:600px) 100vw, 330px')}<div class="in"><div class="meta">${h(t.categoria || '')}</div><h3><a class="tit" href="${P.g(g.id)}">${h(t.titolo)}</a></h3><p>${h(t.descrizione)}</p></div></article>`; };
      const cardGI = g => `<li><a href="/guide/${g.id}" hreflang="it" lang="it">${h(g.titolo)}</a></li>`;
      for (const g of GTr) {
        const t = guidaTradotta(l, g.id), path = P.g(g.id), { html: corpo, toc } = md(linkLingua(t.corpo)), fc = g.fotoCredito || {}, col = g.collegati || {};
        const corto1 = String(t.titolo).split(':')[0];
        const cards = [...(col.esperienze || []).map(id => E.find(e => e.id === id)).filter(Boolean).map(e => `<article class="card"><div class="meta">${h(K.esperienza)} · ${h(e.comune)}</div><h3><a class="tit" href="${P.e(e.id)}">${h(nomeE(e))}</a></h3><p>${h(breveE(e))}</p></article>`),
          ...(col.strutture || []).map(id => S.find(x => x.id === id)).filter(Boolean).map(x => `<article class="card"><div class="meta">${h(K.dormire)} · ${h(x.comune)}</div><h3><a class="tit" href="${P.s(x.id)}">${h(x.nome)}</a></h3><p>${h(breveS(x))}</p></article>`)];
        const altre = GTr.filter(x => x.id !== g.id).slice(0, 3);
        pag({ path, alts: altGuida(g.id), attivo: 'guide', css: CSS_GUIDE, titolo: titolo(t.titolo), desc: corto(t.descrizione),
          og: { tipo: 'article', img: U(`/guide/img/${g.id}-social.jpg`), alt: t.fotoAlt || g.fotoAlt, extra: `<meta property="article:published_time" content="${h(g.aggiornato)}"><meta property="article:modified_time" content="${h(g.aggiornato)}">` },
          corpo: `${crumbs([[T.casa, P.home], [K.nav, P.guide], [corto1, path]])}
<article>
<h1>${h(t.titolo)}</h1>
<p class="lead">${h(t.sottotitolo)}</p>
<p class="metaart">${h(t.categoria || '')} · ${h(K.aggiornata)} <time datetime="${h(g.aggiornato)}">${data(g.aggiornato)}</time> · ${h(K.lettura(g.tempoLettura || 6))} · ${h(K.autore)}</p>
<figure class="hero">${picture({ ...g, fotoAlt: t.fotoAlt || g.fotoAlt }, true)}<figcaption>${h(t.fotoAlt || g.fotoAlt)}${fc.autore ? `. ${h(K.foto)}: <a href="${h(fc.pagina)}" target="_blank" rel="noopener nofollow">${h(fc.autore)}</a> (${h(fc.licenza)})` : ''}</figcaption></figure>
<section class="inbreve" aria-labelledby="in-breve"><h2 id="in-breve">${h(K.inBreve)}</h2><ul>${(t.inBreve || []).map(x => `<li>${h(x)}</li>`).join('')}</ul></section>
<nav class="indice" aria-label="${h(K.indice)}"><b>${h(K.indice)}</b><ol>${toc.map(([id, x]) => `<li><a href="#${id}">${h(x)}</a></li>`).join('')}<li><a href="#faq">${h(K.faq)}</a></li><li><a href="#fonti">${h(K.fonti)}</a></li></ol></nav>
<div class="prosa">
${corpo}
</div>
<section class="box-cta"><h2>${h(K.cta)}</h2><p>${h(K.ctaP)}</p>${contatti(K.msg(corto1))}</section>
${cards.length ? `<h2>${h(K.prenota)}</h2><div class="griglia">${cards.join('')}</div>` : ''}
<h2 id="faq">${h(K.faq)}</h2>
<div class="prosa">${(t.faq || []).map(f => `<details><summary>${h(f.d)}</summary><p>${h(f.r)}</p></details>`).join('')}</div>
<h2 id="fonti">${h(K.fonti)}</h2>
<p class="prosa" style="color:var(--muted);font-size:15px">${h(K.fontiNota(data(g.aggiornato)))}</p>
<ol class="fonti">${(g.fonti || []).map(f => `<li><a href="${h(f.url)}" target="_blank" rel="noopener" lang="it">${h(f.titolo)}</a></li>`).join('')}</ol>
</article>
${altre.length ? `<h2>${h(K.piu)}</h2><div class="griglia">${altre.map(cardGT).join('')}</div>` : ''}`,
          schede: [ld({ '@type': 'Article', '@id': U(path + '#articolo'), headline: t.titolo, alternativeHeadline: t.sottotitolo, description: t.descrizione,
            image: [U(`/guide/img/${g.id}-1600.jpg`), U(`/guide/img/${g.id}-social.jpg`)], datePublished: g.aggiornato, dateModified: g.aggiornato, inLanguage: l,
            author: { '@type': 'Organization', name: K.autore, url: U(P.guide) }, ...(ORG ? { publisher: ORG } : {}), mainEntityOfPage: { '@type': 'WebPage', '@id': U(path) },
            translationOfWork: { '@type': 'Article', '@id': U(`/guide/${g.id}#articolo`) }, citation: (g.fonti || []).map(f => f.url), isAccessibleForFree: true,
            about: (g.luoghi || []).map(x => ({ '@type': 'Place', name: x.nome })), spatialCoverage: { '@type': 'AdministrativeArea', name: 'Abruzzo' } }),
            briciole([[T.casa, P.home], [K.nav, P.guide], [corto1, path]]),
            ld({ '@type': 'FAQPage', mainEntity: (t.faq || []).map(f => ({ '@type': 'Question', name: f.d, acceptedAnswer: { '@type': 'Answer', text: f.r } })) })] });
      }
      pag({ path: P.guide, alts: altIndiceGuide(), attivo: 'guide', css: CSS_GUIDE, titolo: titolo(K.titolo), desc: corto(K.desc),
        og: { img: U(`/guide/img/${GTr[0].id}-social.jpg`), alt: guidaTradotta(l, GTr[0].id).fotoAlt },
        corpo: `${crumbs([[T.casa, P.home], [K.nav, P.guide]])}<h1>${h(K.h1)}</h1><p class="lead">${h(K.lead)}</p>
<div class="griglia">${GTr.map(cardGT).join('')}</div>
${Gi.length ? `<h2>${h(K.altre)}</h2><ul>${Gi.map(cardGI).join('')}</ul>` : ''}${contatti(T.home.msg)}`,
        schede: [ld({ '@type': 'CollectionPage', name: K.h1, url: U(P.guide), inLanguage: l, mainEntity: { '@type': 'ItemList', itemListElement: GTr.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: U(P.g(g.id)), name: guidaTradotta(l, g.id).titolo })) } }), briciole([[T.casa, P.home], [K.nav, P.guide]])] });
    }
    llms.push(`- ${NOMI[l]}: [${T.home.titolo}](${U(P.home)}) · [${T.nav.soggiorni}](${U(P.soggiorni)}) · [${T.nav.esperienze}](${U(P.esperienze)}) · [${T.nav.localita}](${U(P.localita)}) · [${T.nav.regalo}](${U(P.regalo)})`);
  }
  return { llms: `\n## Other languages\n${llms.join('\n')}\n` };
}

// ---------- avviso per chi arriva in italiano con il browser in un'altra lingua ----------
// Una barra in basso con il link alla pagina nella sua lingua; chi la chiude non la rivede (localStorage «va:lingua»).
const INVITO = { en: ['This page is also available in English', 'Go to the English page', 'Close'], es: ['Esta página también está en español', 'Ir a la página en español', 'Cerrar'],
  fr: ['Cette page existe aussi en français', 'Voir la page en français', 'Fermer'], de: ['Diese Seite gibt es auch auf Deutsch', 'Zur deutschen Seite', 'Schließen'] };
export const invitoLingua = (alts = {}) => `<script>(function(){try{if(localStorage.getItem('va:lingua'))return}catch(e){return}
var A=${JSON.stringify(Object.fromEntries(LINGUE.map(l => [l, alts[l] || PERCORSI[l].home])))},T=${JSON.stringify(INVITO)};
var ls=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']).map(function(x){return String(x).slice(0,2).toLowerCase()});
var l=null;for(var i=0;i<ls.length;i++){if(ls[i]==='it')return;if(A[ls[i]]){l=ls[i];break}}if(!l)return;
var d=document.createElement('div');d.setAttribute('lang',l);d.setAttribute('role','region');d.setAttribute('aria-label',T[l][0]);
d.style.cssText='position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:9999;background:#0B3954;color:#fff;border-radius:12px;padding:10px 14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;max-width:calc(100% - 24px);box-shadow:0 6px 24px rgba(0,0,0,.25);font:600 15px system-ui,sans-serif';
d.innerHTML='<span>'+T[l][0]+'</span><a href="'+A[l]+'" style="color:#0B3954;background:#fff;border-radius:999px;padding:6px 14px;text-decoration:none">'+T[l][1]+' →</a><button type="button" aria-label="'+T[l][2]+'" style="background:none;border:0;color:#fff;font-size:20px;cursor:pointer;padding:0 4px">×</button>';
d.querySelector('button').onclick=function(){try{localStorage.setItem('va:lingua','it')}catch(e){}d.remove()};
d.querySelector('a').onclick=function(){try{localStorage.setItem('va:lingua',l)}catch(e){}};
document.body.appendChild(d)})();</script>`;

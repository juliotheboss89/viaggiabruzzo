# viaggiabruzzo.it

Portale ViaggiAbruzzo. La pagina (`sito/index.html`) è il prototipo fatto su claude.ai, copiato così com'è.

## Costruzione e pubblicazione
- `node genera.mjs` → `dist/` (Node 20, nessuna dipendenza).
- GitHub Pages: Settings › Pages › Source: **GitHub Actions**. A ogni modifica su `main` il workflow `.github/workflows/pubblica.yml` pubblica.
- Senza dominio: `https://juliotheboss89.github.io/<repository>/`. Con il dominio: variabile `DOMINIO` = `www.viaggiabruzzo.it` (Settings › Secrets and variables › Actions › Variables), poi Custom domain e DNS (CNAME `www` → `juliotheboss89.github.io`).

## Limiti del prototipo
- Fuori da claude.ai il database del prototipo non c'è: la pagina usa i suoi dati di esempio e salva le preferenze solo nel browser.
- I link «Prenota» aprono già il booking engine di Hotel Matrix (`/prenota?s=<struttura>`).
- Prezzi e disponibilità veri: `GET https://gestionale.hotelmatrix.it/api/vetrina?s=<id struttura>` (aperto, sola lettura) oppure `api/portal` / funzioni `va_*` (vedi `PORTALE-VIAGGIABRUZZO.md` nel repository del gestionale). Il collegamento vero va fatto nel portale.

## Guide di viaggio
- Testi in `dati/guide.json` (stessi campi delle guide del prototipo: corpo in markdown, inBreve, faq, fonti, luoghi, collegati), foto in `sito/guide/img/`.
- `guide.mjs` crea `/guide` e `/guide/<id>` con dati strutturati Article, BreadcrumbList e FAQPage, la sezione guide di `llms.txt` e `llms-full.txt`; le guide compaiono anche nel portale (sezione Guide), con le foto lette da `/guide/img/`.

## Calendario, località, pubblici e lingue
- `spunti.mjs`: `/calendario` (prossime uscite dai `turni` delle esperienze, ricostruito ogni notte dal workflow), `/localita` e 7 pagine località, `/coppie`, `/famiglie`, `/gruppi-e-aziende`, `/idee-regalo`; nelle schede esperienza prezzo «da», prossime date, «Buono a sapersi», guide collegate.
- `lingue.mjs`: il sito in inglese, spagnolo, francese e tedesco (`/en`, `/es`, `/fr`, `/de`): home, alloggi con la scheda di ogni struttura, esperienze con la scheda di ogni esperienza (prezzo, prossime date, punto d'incontro), destinazioni e buoni regalo. Hreflang tra tutte e cinque le lingue, selettore IT · EN · ES · FR · DE su ogni pagina e nel portale, e un avviso per chi arriva in italiano con il browser in un'altra lingua.
- Traduzioni in `dati/traduzioni/<lingua>.json` (strutture: breve, descrizione, servizi, animali; esperienze: titolo, breve, descrizione, include, età, ritrovo; località). Quando si aggiunge o si cambia una struttura o un'esperienza in `dati/`, va aggiornato anche il testo in queste quattro lingue: se manca, la pagina usa l'inglese e poi l'italiano.
- Restano in italiano: il portale interattivo, la prenotazione online, la pagina di acquisto dei buoni (Hotel Matrix) e le guide di viaggio.

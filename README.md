# viaggiabruzzo.it

Portale ViaggiAbruzzo. La pagina (`sito/index.html`) è il prototipo fatto su claude.ai, copiato così com'è.

## Costruzione e pubblicazione
- `node genera.mjs` → `dist/` (Node 20, nessuna dipendenza).
- GitHub Pages: Settings › Pages › Source: **GitHub Actions**. A ogni modifica su `main` il workflow `.github/workflows/pubblica.yml` pubblica.
- Senza dominio: `https://juliotheboss89.github.io/<repository>/`. Con il dominio: variabile `DOMINIO` = `www.viaggiabruzzo.it` (Settings › Secrets and variables › Actions › Variables), poi Custom domain e DNS (CNAME `www` → `juliotheboss89.github.io`).

## Limiti del prototipo
- Fuori da claude.ai il database del prototipo non c'è: la pagina usa i suoi dati di esempio e salva le preferenze solo nel browser.
- I link «Prenota» aprono già il booking engine di Hotel Matrix (`/prenota?s=<struttura>`).
- Prezzi e disponibilità veri: `GET https://hotel-matrix-uhb4.vercel.app/api/vetrina?s=<id struttura>` (aperto, sola lettura) oppure `api/portal` / funzioni `va_*` (vedi `PORTALE-VIAGGIABRUZZO.md` nel repository del gestionale). Il collegamento vero va fatto nel portale.

## Guide di viaggio
- Testi in `dati/guide.json` (stessi campi delle guide del prototipo: corpo in markdown, inBreve, faq, fonti, luoghi, collegati), foto in `sito/guide/img/`.
- `guide.mjs` crea `/guide` e `/guide/<id>` con dati strutturati Article, BreadcrumbList e FAQPage, la sezione guide di `llms.txt` e `llms-full.txt`; le guide compaiono anche nel portale (sezione Guide), con le foto lette da `/guide/img/`.

## Calendario, località, pubblici e inglese
- `spunti.mjs`: `/calendario` (prossime uscite dai `turni` delle esperienze, ricostruito ogni notte dal workflow), `/localita` e 7 pagine località, `/coppie`, `/famiglie`, `/gruppi-e-aziende`, `/idee-regalo`; nelle schede esperienza prezzo «da», prossime date, «Buono a sapersi», guide collegate.
- `en.mjs`: pagine in inglese `/en`, `/en/stays`, `/en/experiences`, `/en/destinations/*`, `/en/gift-voucher`, con hreflang verso le pagine italiane.

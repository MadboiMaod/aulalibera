# AulaLibera

Quanto sono affollate le sale studio di Bologna? AulaLibera raccoglie in un'unica mappa le sale studio del Campus di Bologna, con indirizzi, orari di apertura, avvisi e un livello di affollamento segnalato dagli studenti: **libera**, **moderata** o **affollata**.

> **Stato del progetto.** L'app funziona tutta nel browser: mappa, orari, filtri, check-in e preferiti, con i dati salvati sul dispositivo. La condivisione delle segnalazioni tra studenti è progettata e implementata con i suoi test, ma è **un prototipo non ancora online**: è spenta di default e si prova solo in locale. Vedi [Segnalazioni condivise (prototipo)](#segnalazioni-condivise-prototipo).

![Vista desktop](docs/desktop.png)

<p align="center">
  <img src="docs/mobile-list.png" width="260" alt="Elenco delle sale studio su mobile" />
  &nbsp;&nbsp;
  <img src="docs/mobile-detail.png" width="260" alt="Scheda di una sala studio su mobile" />
</p>

## Perché

Per trovare un posto dove studiare oggi bisogna incrociare la pagina delle sale studio di unibo.it, che non ha mappa né filtri, con Affluences, che mostra i posti liberi solo in poche sale. AulaLibera mette tutto in un'unica app: le 21 sale del Campus di Bologna, aperte o chiuse in questo momento, quanto sono piene e quanto sono lontane.

## Funzionalità

- Mappa OpenStreetMap con tutte le sale. Il colore del pin indica l'affollamento, i pin delle sale chiuse sono sbiaditi
- Ricerca per nome o via e filtri **Aperte ora**, **Fino a tardi** (aperte oggi dopo le 21) e **Preferite**
- **Vicino a me**: distanza e minuti a piedi per ogni sala, ordinamento per distanza. La posizione resta sul dispositivo
- Ordinamento **consigliato** di default: prima le sale aperte e più libere, poi quelle che riaprono prima. In alternativa per nome, distanza o "più libere prima"
- Stato di apertura calcolato sull'ora di Bologna, con avviso "chiude tra 20 min"
- Scheda della sala con orario settimanale (oggi evidenziato), avvisi, indicazioni a piedi e link ad Affluences dove disponibile
- Link condivisibile per ogni sala (`#/sala/<id>`), con il tasto indietro del browser che funziona
- Check-in anonimo durante l'orario di apertura: indichi l'affollamento e puoi aggiornarlo finché resti. Il check-in si chiude da solo quando la sala chiude. Oggi la segnalazione resta sul dispositivo
- Le segnalazioni più vecchie di 3 ore non vengono più mostrate
- Sale preferite salvate sul dispositivo
- Accessibile: navigazione da tastiera, pin della mappa con etichette leggibili dagli screen reader, link per saltare la mappa, contrasti WCAG AA in tema chiaro e scuro
- Layout a due colonne su desktop, mappa + elenco su mobile, tema chiaro e scuro
- Installabile come app (PWA), con la mappa disponibile anche offline

## Dati

Elenco, orari e avvisi delle sale sono tratti dalla pagina "Sale studio Campus di Bologna" del sito unibo.it (dicembre 2026) e si trovano in [`src/data/rooms.ts`](src/data/rooms.ts). Le coordinate sono ricavate dagli indirizzi con OpenStreetMap Nominatim.

AulaLibera è un progetto indipendente e non è affiliato all'Università di Bologna né a ER.GO.

## Segnalazioni condivise (prototipo)

Perché l'affollamento sia utile deve essere condiviso: la segnalazione di uno studente deve arrivare a tutti gli altri. Il codice per farlo c'è già, ma **non è attivo**: senza la variabile `VITE_SHARED_REPORTS=true` l'app non fa nessuna chiamata al server e ogni segnalazione resta sul dispositivo. In fondo all'elenco l'app dice in quale modalità sta funzionando.

**Come è pensato.** Una piccola API (`/api/reports`) da pubblicare come Vercel Function, con i dati su Redis (Upstash).

- **Stato di una sala.** Valgono le segnalazioni delle ultime 3 ore. Di ogni dispositivo conta solo l'ultima, così nessuno può sommare voti toccando più volte. Le segnalazioni sono mediate con un peso che si dimezza ogni 45 minuti: se una sala si riempie, lo stato la segue in fretta. La scheda mostra quante persone hanno segnalato.
- **Privacy.** Nessun account. Ogni dispositivo ha un id casuale e il server ne salva solo un hash con salt; gli indirizzi IP non vengono salvati, solo usati (sotto hash) per il limite di richieste.
- **Abusi.** Si può segnalare solo una sala esistente e aperta in quel momento, secondo l'orario di Bologna. Al massimo una segnalazione ogni 20 secondi per sala e dispositivo e 300 all'ora per rete.
- **Carico.** La lettura passa dalla cache della CDN (30 secondi), così le richieste a Redis non crescono con il numero di utenti.
- **Rete assente.** Se il server non risponde l'app continua con le segnalazioni del dispositivo e lo dice in fondo all'elenco.

**Provarlo in locale.** Il server di sviluppo monta la stessa API con uno store in memoria, quindi non serve nessun account:

```bash
VITE_SHARED_REPORTS=true npm run dev
```

La logica del server e l'aggregazione sono coperte dai test (`server/reports.test.ts`, `src/lib/aggregate.test.ts`).

**Per pubblicarlo** (non ancora fatto):

1. Importare il repository su Vercel: il preset Vite viene riconosciuto da solo e `api/` diventa una Function.
2. Aggiungere Upstash Redis dal Marketplace di Vercel (piano gratuito): `KV_REST_API_URL` e `KV_REST_API_TOKEN` vengono impostate in automatico.
3. Impostare `REPORTS_SALT` con una stringa casuale lunga (`openssl rand -hex 32`) e `VITE_SHARED_REPORTS=true`.

## Qualità

Lighthouse su mobile (4G simulato), build di produzione: Accessibilità 100, SEO 100, Best Practices 96, Performance 82–86. Il limite di performance è la mappa: i tile di OpenStreetMap arrivano dopo l'avvio di Leaflet.

## Stack

- React 19 + TypeScript + Vite
- Leaflet / react-leaflet con tile OpenStreetMap
- Source Serif 4 e Source Sans 3 (self-hosted via Fontsource)
- vite-plugin-pwa (manifest + service worker Workbox)
- Vercel Functions + Upstash Redis per le segnalazioni condivise (prototipo)
- Vitest per i test

## Setup

```bash
npm install
npm run dev
```

Test:

```bash
npm test
```

Build di produzione:

```bash
npm run build
npm run preview
```

## Struttura

```
api/              entry point della Vercel Function (prototipo, non pubblicata)
server/           API delle segnalazioni, store Redis e in memoria (prototipo, con test)
src/
├── components/   mappa, elenco, scheda sala, check-in
├── data/         sale studio con coordinate, orari e avvisi
├── hooks/        stato dell'app, segnalazioni condivise, posizione, URL della sala, orologio
└── lib/          orari, aggregazione delle segnalazioni, distanze, storage, date (con test)
```

Per aggiungere o aggiornare una sala basta modificare [`src/data/rooms.ts`](src/data/rooms.ts).

## Licenza

MIT

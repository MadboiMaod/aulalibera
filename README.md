# AulaLibera

Quanto sono affollate le sale studio di Bologna? AulaLibera raccoglie in un'unica mappa le sale studio del Campus di Bologna, con indirizzi, orari di apertura, avvisi e un livello di affollamento segnalato dagli studenti: **libera**, **moderata** o **affollata**.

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
- Ordinamento per nome, distanza o "più libere prima"
- Stato di apertura calcolato sull'ora di Bologna, con avviso "chiude tra 20 min"
- Scheda della sala con orario settimanale (oggi evidenziato), avvisi, indicazioni a piedi e link ad Affluences dove disponibile
- Link condivisibile per ogni sala (`#/sala/<id>`), con il tasto indietro del browser che funziona
- Check-in anonimo durante l'orario di apertura: indichi l'affollamento e puoi aggiornarlo finché resti. Il check-in si chiude da solo quando la sala chiude
- Le segnalazioni più vecchie di 3 ore non vengono più mostrate
- Sale preferite salvate sul dispositivo
- Accessibile: navigazione da tastiera, pin della mappa con etichette leggibili dagli screen reader, link per saltare la mappa
- Layout a due colonne su desktop, mappa + elenco su mobile, tema chiaro e scuro
- Installabile come app (PWA), con la mappa disponibile anche offline

## Dati

Elenco, orari e avvisi delle sale sono tratti dalla pagina "Sale studio Campus di Bologna" del sito unibo.it (dicembre 2026) e si trovano in [`src/data/rooms.ts`](src/data/rooms.ts). Le coordinate sono ricavate dagli indirizzi con OpenStreetMap Nominatim.

AulaLibera è un progetto indipendente e non è affiliato all'Università di Bologna né a ER.GO.

## Backend

L'app è completa lato client ma non ha ancora un server: check-in, segnalazioni e preferiti sono salvati in `localStorage` e restano sul dispositivo. Il prossimo passo è un backend che condivida le segnalazioni tra tutti gli utenti, così da avere un vero stato crowdsourced.

## Stack

- React 19 + TypeScript + Vite
- Leaflet / react-leaflet con tile OpenStreetMap
- Source Serif 4 e Source Sans 3 (self-hosted via Fontsource)
- vite-plugin-pwa (manifest + service worker Workbox)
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
src/
├── components/   mappa, elenco, scheda sala, check-in
├── data/         sale studio con coordinate, orari e avvisi
├── hooks/        stato dell'app, posizione, URL della sala, orologio
└── lib/          orari di apertura, affollamento, distanze, storage, date (con test)
```

Per aggiungere o aggiornare una sala basta modificare [`src/data/rooms.ts`](src/data/rooms.ts).

## Licenza

MIT

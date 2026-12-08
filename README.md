# AulaLibera

Quanto sono affollate le sale studio di Bologna? AulaLibera raccoglie in un'unica mappa le sale studio del Campus di Bologna, con indirizzi, orari di apertura, avvisi e un livello di affollamento segnalato dagli studenti: **libera**, **moderata** o **affollata**.

![Vista desktop](docs/desktop.png)

<p align="center">
  <img src="docs/mobile-list.png" width="260" alt="Elenco delle sale studio su mobile" />
  &nbsp;&nbsp;
  <img src="docs/mobile-detail.png" width="260" alt="Scheda di una sala studio su mobile" />
</p>

## Funzionalità

- Mappa OpenStreetMap con tutte le sale studio del Campus di Bologna
- Elenco con stato di apertura in tempo reale ("Aperta · chiude alle 22:00") e filtro "Aperte ora"
- Scheda della sala con orario settimanale, avvisi e link ad Affluences dove disponibile
- Check-in anonimo durante l'orario di apertura: indichi l'affollamento e puoi aggiornarlo finché resti
- Le segnalazioni più vecchie di 3 ore non vengono più mostrate
- Layout a due colonne su desktop, mappa + elenco su mobile, tema chiaro e scuro
- Installabile come app (PWA), con la mappa disponibile anche offline

## Dati

Elenco, orari e avvisi delle sale sono tratti dalla pagina "Sale studio Campus di Bologna" del sito unibo.it (dicembre 2026) e si trovano in [`src/data/rooms.ts`](src/data/rooms.ts). Le coordinate sono ricavate dagli indirizzi con OpenStreetMap Nominatim.

AulaLibera è un progetto indipendente e non è affiliato all'Università di Bologna né a ER.GO.

## MVP: tutto client-side

Questa prima versione non ha backend: i check-in sono salvati in `localStorage` e restano sul dispositivo. Il passo successivo è condividere le segnalazioni tra utenti per avere un vero stato crowdsourced.

## Stack

- React 19 + TypeScript + Vite
- Leaflet / react-leaflet con tile OpenStreetMap
- Source Serif 4 e Source Sans 3 (self-hosted via Fontsource)
- vite-plugin-pwa (manifest + service worker Workbox)

## Setup

```bash
npm install
npm run dev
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
├── hooks/        stato dell'app (localStorage) e orologio
└── lib/          orari di apertura, affollamento, storage, date
```

Per aggiungere o aggiornare una sala basta modificare [`src/data/rooms.ts`](src/data/rooms.ts).

## Licenza

MIT

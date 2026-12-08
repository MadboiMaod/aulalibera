# AulaLibera

Quanta gente c'è nelle aule studio di Bologna? AulaLibera è una PWA mobile-first che mostra su mappa le aule studio della città e il loro livello di affollamento: **vuota**, **mezza** o **piena**.

<p align="center">
  <img src="docs/map.png" width="280" alt="Mappa delle aule studio con lo stato di ogni aula" />
  &nbsp;&nbsp;
  <img src="docs/checkin.png" width="280" alt="Scheda dell'aula con il check-in attivo" />
</p>

## Funzionalità

- Mappa OpenStreetMap con un pin colorato per ogni aula
- Scheda aula con stato attuale e ora dell'ultimo aggiornamento
- Check-in anonimo: quando sei in aula dici com'è e puoi aggiornarlo finché resti
- Gli stati più vecchi di 3 ore tornano "nessun dato"
- Dark mode automatica (segue le impostazioni di sistema)
- Installabile come app (PWA), con la mappa disponibile anche offline

## MVP: tutto client-side

Questa prima versione non ha backend: i check-in sono salvati in `localStorage` e restano sul dispositivo. Il passo successivo è condividere le segnalazioni tra utenti per avere un vero stato crowdsourced.

## Stack

- React 19 + TypeScript + Vite
- Leaflet / react-leaflet con tile OpenStreetMap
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
├── components/   RoomMap, RoomSheet, CheckInPanel, StatusBadge
├── data/         elenco delle aule con coordinate
├── hooks/        stato dell'app (localStorage) e orologio
└── lib/          logica di affollamento, storage, formattazione date
```

Per aggiungere un'aula basta una voce in [`src/data/rooms.ts`](src/data/rooms.ts).

## Licenza

MIT

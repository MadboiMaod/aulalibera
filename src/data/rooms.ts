/**
 * Bologna study rooms ("sale studio") listed on unibo.it, December 2026.
 * Coordinates are geocoded from the addresses with OpenStreetMap Nominatim.
 */

/** 0 = Sunday … 6 = Saturday, as in Date#getDay. */
export type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface Slot {
  days: Day[]
  from: string
  /** Closing time; missing when the room stays open until the building closes. */
  to?: string
}

export interface Room {
  id: string
  name: string
  address: string
  position: [lat: number, lng: number]
  hours: Slot[]
  notice?: string
  unavailable?: boolean
  /** Real-time seat availability on Affluences. */
  affluences?: boolean
}

const WEEKDAYS: Day[] = [1, 2, 3, 4, 5]
const EVERY_DAY: Day[] = [0, 1, 2, 3, 4, 5, 6]

export const ROOMS: Room[] = [
  {
    id: 'baricentro',
    name: 'Sala Baricentro',
    address: 'Via Belmeloro 8/2',
    position: [44.49556, 11.35416],
    hours: [{ days: WEEKDAYS, from: '09:00', to: '22:00' }],
  },
  {
    id: 'paleotti',
    name: 'Palazzo Paleotti',
    address: 'Via Zamboni 25',
    position: [44.49638, 11.35126],
    hours: [
      { days: WEEKDAYS, from: '08:00', to: '24:00' },
      { days: [6, 0], from: '08:00', to: '22:00' },
    ],
    notice: 'Sala B con capienza ridotta a 35 posti per lavori di manutenzione.',
    affluences: true,
  },
  {
    id: 'azzo-gardino',
    name: 'Centro Polifunzionale Unione',
    address: 'Via Azzo Gardino 33',
    position: [44.50102, 11.33701],
    hours: [
      { days: WEEKDAYS, from: '09:00', to: '22:00' },
      { days: [6], from: '09:30', to: '19:00' },
      { days: [0], from: '11:00', to: '19:00' },
    ],
  },
  {
    id: 'selmi',
    name: 'Sala studio Via Selmi',
    address: 'Via Selmi 3, primo piano',
    position: [44.49614, 11.35436],
    hours: [{ days: WEEKDAYS, from: '13:00', to: '18:00' }],
  },
  {
    id: 'ranzani',
    name: 'Sala studio Via Ranzani',
    address: 'Via Ranzani 14',
    position: [44.50168, 11.3586],
    hours: [{ days: WEEKDAYS, from: '08:30', to: '19:00' }],
    unavailable: true,
    notice: 'Al momento non disponibile. La riapertura verrà comunicata da UniBo.',
  },
  {
    id: 'irnerio',
    name: 'Sala studio Via Irnerio',
    address: 'Via Irnerio 46',
    position: [44.49927, 11.3539],
    hours: [{ days: WEEKDAYS, from: '08:30', to: '20:00' }],
    affluences: true,
  },
  {
    id: 'berti-pichat',
    name: 'Sala studio Berti Pichat',
    address: 'Viale Berti Pichat 6',
    position: [44.50069, 11.35658],
    hours: [{ days: EVERY_DAY, from: '09:00', to: '24:00' }],
    affluences: true,
  },
  {
    id: 'petroni',
    name: 'Sala studio Via Petroni',
    address: 'Via Petroni 13/b',
    position: [44.49505, 11.35166],
    hours: [{ days: EVERY_DAY, from: '09:00', to: '24:00' }],
    affluences: true,
  },
  {
    id: 'hercolani',
    name: 'Palazzo Hercolani',
    address: 'Strada Maggiore 45, secondo cortile',
    position: [44.49089, 11.35361],
    hours: [{ days: WEEKDAYS, from: '09:00', to: '19:00' }],
  },
  {
    id: 'mediateca',
    name: 'Mediateca Giuseppe Guglielmi',
    address: 'Via Marsala 3',
    position: [44.4975, 11.34389],
    hours: [
      { days: [1, 4, 5], from: '10:00', to: '13:30' },
      { days: [2, 3], from: '10:00', to: '18:30' },
    ],
  },
  {
    id: 'bertalia',
    name: 'Area Bertalia',
    address: 'Via Terracini 28',
    position: [44.51418, 11.3207],
    hours: [{ days: WEEKDAYS, from: '08:00', to: '19:00' }],
    notice: 'Usata come aula di lezione il lunedì, martedì e mercoledì mattina fino a nuova comunicazione.',
  },
  {
    id: 'scuderia',
    name: 'Scuderia ER.GO',
    address: 'Piazza Verdi 2',
    position: [44.49618, 11.35106],
    hours: [{ days: EVERY_DAY, from: '09:00', to: '18:00' }],
  },
  {
    id: 'carducci',
    name: 'Residenza ER.GO Carducci',
    address: 'Via Antonio Gandusio 14',
    position: [44.50455, 11.3547],
    hours: [{ days: EVERY_DAY, from: '09:00', to: '24:00' }],
  },
  {
    id: 'umberto-eco',
    name: 'Residenza ER.GO Umberto Eco',
    address: 'Via San Petronio Vecchio 28-30',
    position: [44.48987, 11.3528],
    hours: [{ days: EVERY_DAY, from: '09:00', to: '24:00' }],
  },
  {
    id: 'navile-gobetti',
    name: 'Navile – Edificio UE3',
    address: 'Via Gobetti 93/2',
    position: [44.52161, 11.33637],
    hours: [{ days: WEEKDAYS, from: '08:30', to: '18:30' }],
  },
  {
    id: 'navile-beverara',
    name: 'Navile – Via Beverara',
    address: 'Via Beverara 123',
    position: [44.52171, 11.33459],
    hours: [{ days: WEEKDAYS, from: '08:30', to: '18:30' }],
  },
  {
    id: 'fornace-galotti',
    name: 'Fornace Galotti',
    address: 'Via Gobetti 92',
    position: [44.5214, 11.336],
    hours: [{ days: WEEKDAYS, from: '09:00', to: '18:00' }],
  },
  {
    id: 'fioravanti',
    name: 'Residenza ER.GO Fioravanti',
    address: 'Via Greta Garbo 15',
    position: [44.51441, 11.33529],
    hours: [{ days: EVERY_DAY, from: '09:00', to: '24:00' }],
    notice: 'Priorità agli studenti assegnatari di posto alloggio.',
  },
  {
    id: 'mensa-ingegneria',
    name: 'Mensa di Ingegneria',
    address: 'Viale Risorgimento 2',
    position: [44.48749, 11.32919],
    // "from 15:00 until the building closes"
    hours: [{ days: WEEKDAYS, from: '15:00' }],
  },
  {
    id: 'clinica-medica',
    name: "Sala 'Clinica Medica'",
    address: 'Via Massarenti 9, Pad. 11, piano 1',
    position: [44.49064, 11.36247],
    hours: [
      { days: WEEKDAYS, from: '08:30', to: '19:00' },
      { days: [6], from: '09:00', to: '19:00' },
    ],
  },
  {
    id: 'pad-4',
    name: 'Sala studio Pad. 4',
    address: 'Via Massarenti 9, Pad. 4, piano rialzato',
    // same address as Pad. 11: nudged so both pins stay clickable
    position: [44.49085, 11.36195],
    hours: [
      { days: WEEKDAYS, from: '08:00', to: '21:00' },
      { days: [6], from: '09:00', to: '18:00' },
    ],
  },
]

export const AFFLUENCES_URL = 'https://affluences.com/sites?categories=1'
export const SPEIS_URL = 'https://www.unibo.it/speis'
export const SOURCE_URL =
  'https://www.unibo.it/it/studiare/vivere-luniversita-e-la-citta/biblioteche-risorse-digitali-e-sale-studio/sale-studio-a-bologna'
/** When hours and notices were last checked against SOURCE_URL. */
export const DATA_UPDATED = '10 dicembre 2026'

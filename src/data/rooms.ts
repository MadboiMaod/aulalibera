export interface Room {
  id: string
  name: string
  address?: string
  position: [lat: number, lng: number]
}

export const ROOMS: Room[] = [
  {
    id: 'salaborsa',
    name: 'Biblioteca Salaborsa',
    address: 'Piazza del Nettuno 3',
    position: [44.4942, 11.3464],
  },
  {
    id: 'bub',
    name: 'Biblioteca Universitaria (BUB)',
    address: 'Via Zamboni 33',
    position: [44.4966, 11.3528],
  },
  {
    id: 'zamboni36',
    name: 'Aula studio Zamboni 36',
    address: 'Via Zamboni 36',
    position: [44.4971, 11.3533],
  },
  {
    id: 'belmeloro',
    name: 'Aula studio Belmeloro',
    address: 'Via Belmeloro',
    position: [44.4953, 11.3548],
  },
  {
    id: 'lame',
    name: 'Aula studio Lame',
    position: [44.5048, 11.3348],
  },
  {
    id: 'ercolani',
    name: 'Biblioteca Ercolani',
    position: [44.4967, 11.3516],
  },
]

export const BOLOGNA_CENTER: [number, number] = [44.4975, 11.3465]

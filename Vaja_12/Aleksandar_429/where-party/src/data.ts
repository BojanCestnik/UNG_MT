
import type { Venue, PartyEvent } from './types';

const locations = [
  {
    id: 1,
    name: 'Klub K4',
    address: 'Kersnikova ulica 4, Ljubljana',
    genre: 'Techno',
    lat: 46.05575,
    lng: 14.50398
  },
  {
    id: 2,
    name: 'Gala Hala',
    address: 'Masarykova cesta 24, Ljubljana',
    genre: 'Alternative',
    lat: 46.05735,
    lng: 14.51679
  },
  {
    id: 5,
    name: 'Orto Bar',
    address: 'Grablovičeva ulica 1, Ljubljana',
    genre: 'Rock',
    lat: 46.05790,
    lng: 14.52146
  },
  {
    id: 11,
    name: 'Cirkus Klub',
    address: 'Trg mladinskih delovnih brigad 7, Ljubljana',
    genre: 'EDM',
    lat: 46.04678,
    lng: 14.49540
  },
  {
    id: 12,
    name: 'Cvetličarna',
    address: 'Kranjčeva ulica 20, Ljubljana',
    genre: 'Pop',
    lat: 46.07008,
    lng: 14.52072
  },
  {
    id: 13,
    name: 'Publika Bar Klub',
    address: 'Vilharjeva cesta 11, Ljubljana',
    genre: 'Techno',
    lat: 46.06114,
    lng: 14.51008
  },
  {
    id: 14,
    name: 'Channel Zero',
    address: 'Metelkova ulica 4, Ljubljana',
    genre: 'Electronic',
    lat: 46.05715,
    lng: 14.51672
  },
  {
    id: 15,
    name: 'Klub Gromka',
    address: 'Masarykova cesta 24, Ljubljana',
    genre: 'Alternative',
    lat: 46.05678,
    lng: 14.51725
  },
  {
    id: 16,
    name: 'Menza pri koritu',
    address: 'Metelkova ulica 8, Ljubljana',
    genre: 'Indie',
    lat: 46.05633,
    lng: 14.51736
  }
];

export const venues: Venue[] = locations.map((venue, i) => ({
  ...venue,
  hours: 'Check event schedule',
  x: 12 + (i % 5) * 18,
  y: 25 + Math.floor(i / 5) * 48,
  crowd: (['Lively', 'Packed', 'Empty'] as const)[i % 3],
  reports: 0,
  updated: null
}));

export const events: PartyEvent[] = [
  {
    venueId: 1,
    title: 'Demo Techno Night',
    time: '22:00',
    dj: 'Demo DJ'
  },
  {
    venueId: 2,
    title: 'Demo Alternative Night',
    time: '23:00',
    dj: 'Demo DJ'
  },
  {
    venueId: 5,
    title: 'Demo Rock Night',
    time: '21:00',
    dj: 'Demo DJ'
  },
  {
    venueId: 11,
    title: 'Demo EDM Festival',
    time: '23:00',
    dj: 'Demo DJ'
  },
  {
    venueId: 12,
    title: 'Demo Pop Night',
    time: '22:30',
    dj: 'Demo DJ'
  },
  {
    venueId: 13,
    title: 'Demo Underground Techno',
    time: '23:30',
    dj: 'Demo DJ'
  },
  {
    venueId: 14,
    title: 'Demo Electronic Sessions',
    time: '22:00',
    dj: 'Demo DJ'
  },
  {
    venueId: 15,
    title: 'Demo Alternative Live',
    time: '21:30',
    dj: 'Demo Artist'
  },
  {
    venueId: 16,
    title: 'Demo Indie Night',
    time: '21:00',
    dj: 'Demo Artist'
  }
];

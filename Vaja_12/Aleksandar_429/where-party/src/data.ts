
import type { Venue, PartyEvent } from './types';

const locations = [
  {
    id: 1,
    name: 'Klub K4',
    address: 'Kersnikova ulica 4, Ljubljana',
    genre: 'Techno',
    hours: 'Check event schedule',
    lat: 46.05575,
    lng: 14.50398
  },
  {
    id: 2,
    name: 'Gala Hala',
    address: 'Masarykova cesta 24, Ljubljana',
    genre: 'Alternative',
    hours: 'Check event schedule',
    lat: 46.05735,
    lng: 14.51679
  },
  {
    id: 5,
    name: 'Orto Bar',
    address: 'Grablovičeva ulica 1, Ljubljana',
    genre: 'Rock',
    hours: 'Check event schedule',
    lat: 46.05790,
    lng: 14.52146
  }
];

export const venues: Venue[] = locations.map((venue, i) => ({
  ...venue,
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
  }
];

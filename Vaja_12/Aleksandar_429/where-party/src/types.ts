
export type Crowd = 'Empty' | 'Lively' | 'Packed';

export type PartyRating = {
  music: number;
  atmosphere: number;
  prices: number;
  location: number;
};

export type Venue = {
  id: number;
  name: string;
  address: string;
  genre: string;
  hours: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
  crowd: Crowd;
  reports: number;
  updated: string | null;
  ratings?: PartyRating[];
};

export type PartyEvent = {
  venueId: number;
  title: string;
  time: string;
  dj: string;
};

export type Filters = {
  search: string;
  genre: string;
  crowd: string;
  sort: boolean;
  favourites: boolean;
};

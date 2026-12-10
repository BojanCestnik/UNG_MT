import type { Coordinates, LiveParking, Parking, ParkingState, ParkingStatus, ParkingView } from './types';

const TWO_HOURS = 2 * 60 * 60 * 1000;

/** Builds deterministic first-run demo values for every car park. */
export function createInitialState(parkings: Parking[]): ParkingState {
  return { parkings: parkings.map((parking, index) => ({ id: parking.id, freeSpaces: Math.round(parking.totalSpaces * ([0.68, 0.22, 0.04, 0.53, 0.82][index % 5])), lastUpdate: index % 7 === 0 ? Date.now() - THREE_HOURS : Date.now() - (index % 12) * 5 * 60_000 })), userParked: {}, ui: { sortMode: 'mostFree', onlyCheap: false, onlyFree: false, region: 'all' } };
}
const THREE_HOURS = 3 * 60 * 60 * 1000;

/** Returns the display status, treating reports older than two hours as outdated. */
export function getStatus(live: LiveParking, totalSpaces: number, now = Date.now()): ParkingStatus {
  if (!live.lastUpdate || now - live.lastUpdate > TWO_HOURS) return 'outdated';
  const ratio = live.freeSpaces / totalSpaces;
  return ratio > 0.3 ? 'free' : ratio >= 0.1 ? 'fillingUp' : 'full';
}

/** Converts saved counts to view objects and attaches distance when available. */
export function joinParkings(base: Parking[], live: LiveParking[], location?: Coordinates): ParkingView[] {
  return base.map((parking) => {
    const saved = live.find((item) => item.id === parking.id);
    return { ...parking, freeSpaces: saved?.freeSpaces ?? 0, lastUpdate: saved?.lastUpdate ?? null, ...(location ? { distance: distanceInKm(location, parking) } : {}) };
  });
}

/** Calculates the great-circle distance between two coordinates in kilometres. */
export function distanceInKm(from: Coordinates, to: Coordinates): number {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const lat = radians(to.lat - from.lat), lng = radians(to.lng - from.lng);
  const a = Math.sin(lat / 2) ** 2 + Math.cos(radians(from.lat)) * Math.cos(radians(to.lat)) * Math.sin(lng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Removes accents and normalizes text for inclusive search. */
export function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('sl');
}

/** Filters and sorts parkings using all active controls. */
export function filterAndSort(parkings: ParkingView[], state: ParkingState, search: string): ParkingView[] {
  const query = normalizeText(search);
  return parkings.filter((parking) => (!query || normalizeText(`${parking.name} ${parking.city} ${parking.address}`).includes(query)) && (state.ui.region === 'all' || parking.region === state.ui.region) && (!state.ui.onlyCheap || parking.pricePerHour < 1) && (!state.ui.onlyFree || parking.freeSpaces > 0))
    .sort((a, b) => {
      if (state.ui.sortMode === 'name') return a.name.localeCompare(b.name, 'sl');
      const primary = state.ui.sortMode === 'nearest' ? (a.distance ?? Infinity) - (b.distance ?? Infinity) : b.freeSpaces - a.freeSpaces;
      return primary || a.name.localeCompare(b.name, 'sl');
    });
}

/** Updates a report after checking the one-active-report rule and available spaces. */
export function reportParking(state: ParkingState, parking: Parking, action: 'park' | 'leave'): ParkingState {
  const live = state.parkings.find((item) => item.id === parking.id) ?? { id: parking.id, freeSpaces: 0, lastUpdate: null };
  const parked = Boolean(state.userParked[parking.id]);
  if ((action === 'park' && (parked || live.freeSpaces <= 0)) || (action === 'leave' && !parked)) return state;
  const change = action === 'park' ? -1 : 1;
  return { ...state, parkings: state.parkings.map((item) => item.id === parking.id ? { ...live, freeSpaces: Math.max(0, Math.min(parking.totalSpaces, live.freeSpaces + change)), lastUpdate: Date.now() } : item), userParked: { ...state.userParked, [parking.id]: action === 'park' } };
}

/** Builds totals and status counts from all car parks, independent of filters. */
export function summarize(parkings: ParkingView[], live: LiveParking[]): { free: number; counts: Record<ParkingStatus, number> } {
  const counts: Record<ParkingStatus, number> = { free: 0, fillingUp: 0, full: 0, outdated: 0 };
  let free = 0;
  for (const parking of parkings) {
    const record = live.find((item) => item.id === parking.id);
    if (!record) continue;
    const status = getStatus(record, parking.totalSpaces);
    counts[status] += 1;
    if (status !== 'outdated') free += record.freeSpaces;
  }
  return { free, counts };
}

/** Formats the last report as a short Slovenian relative time. */
export function formatTimeAgo(timestamp: number | null): string {
  if (!timestamp) return 'brez poročil';
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60_000));
  if (minutes === 0) return 'posodobljeno pravkar';
  if (minutes < 60) return `posodobljeno pred ${minutes} min`;
  return `posodobljeno pred ${Math.floor(minutes / 60)} h`;
}


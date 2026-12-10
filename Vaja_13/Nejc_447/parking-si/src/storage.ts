import type { Parking, ParkingState } from './types';
import { createInitialState } from './parkingLogic';

const STORAGE_KEY = 'parkingState';

/** Loads saved state, validates it against current parking records and fills new records. */
export function loadState(parkings: Parking[]): ParkingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState(parkings);
    const saved: unknown = JSON.parse(raw);
    if (!isParkingState(saved)) return createInitialState(parkings);
    const byId = new Map(saved.parkings.map((item) => [item.id, item]));
    const initial = createInitialState(parkings);
    const live = initial.parkings.map((fallback) => {
      const item = byId.get(fallback.id);
      if (!item) return fallback;
      const parking = parkings.find((candidate) => candidate.id === item.id)!;
      return { id: item.id, freeSpaces: Math.max(0, Math.min(parking.totalSpaces, Math.floor(item.freeSpaces))), lastUpdate: validTimestamp(item.lastUpdate) ? item.lastUpdate : null };
    });
    const validIds = new Set(parkings.map((parking) => parking.id));
    const userParked = Object.fromEntries(Object.entries(saved.userParked).filter(([id, value]) => validIds.has(id) && typeof value === 'boolean'));
    return { parkings: live, userParked, ui: saved.ui };
  } catch {
    return createInitialState(parkings);
  }
}

/** Writes all persistent application data under the single required key. */
export function saveState(state: ParkingState): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* Storage can be unavailable or full. */ }
}

/** Checks a parsed value before it is treated as saved application state. */
function isParkingState(value: unknown): value is ParkingState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<ParkingState>;
  const ui = state.ui;
  return Array.isArray(state.parkings)
    && state.parkings.every((item) => Boolean(item) && typeof item.id === 'string' && Number.isFinite(item.freeSpaces) && item.freeSpaces >= 0 && (typeof item.lastUpdate === 'number' || item.lastUpdate === null))
    && typeof state.userParked === 'object' && state.userParked !== null && !Array.isArray(state.userParked)
    && Boolean(ui)
    && ['mostFree', 'name', 'nearest'].includes(ui!.sortMode)
    && typeof ui!.onlyCheap === 'boolean'
    && typeof ui!.onlyFree === 'boolean'
    && typeof ui!.region === 'string';
}

/** Accepts null or a plausible non-negative timestamp that is not far in the future. */
function validTimestamp(value: number | null): boolean {
  return value === null || (Number.isFinite(value) && value >= 0 && value <= Date.now() + 5 * 60_000);
}
